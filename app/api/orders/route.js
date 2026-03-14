import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import Cart from "@/models/Cart";
import User from "@/models/User";
import { createOrderSchema, orderQuerySchema } from "@/validators";
import { getSessionFromRequest, requireAdmin } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  apiCreated,
  api400,
  api404,
  parseQuery,
  paginationMeta,
} from "@/lib/apiHelpers";
import stripe from "@/lib/stripe";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/orders
// Admin: returns all orders with filters.
// Customer: returns their own orders (from session).
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req) => {
  const session = getSessionFromRequest(req);
  const raw     = parseQuery(req);
  const q       = orderQuerySchema.parse(raw);

  await connectDB();

  const isAdmin = session && ["admin", "superadmin"].includes(session.role);
  const filter  = {};

  if (!isAdmin) {
    // Customers can only see their own orders
    if (!session) {
      return apiSuccess([], "No orders found");
    }
    filter.userId = session.userId;
  } else {
    // Admin filters
    if (q.status) filter.status = q.status;
    if (q.userId) filter.userId = q.userId;
    if (q.email)  filter["customerInfo.email"] = q.email.toLowerCase();
    if (q.from || q.to) {
      filter.createdAt = {};
      if (q.from) filter.createdAt.$gte = q.from;
      if (q.to)   filter.createdAt.$lte = q.to;
    }
  }

  const sortDir = q.order === "asc" ? 1 : -1;
  const sort    = { [q.sortBy]: sortDir };
  const skip    = (q.page - 1) * q.limit;

  // Admin gets full details; customers get a lighter projection
  const select = isAdmin
    ? "-adminNote"
    : "orderNumber status total items customerInfo shippingInfo.trackingNumber shippingInfo.trackingUrl shippingInfo.estimatedDelivery createdAt payment.last4 payment.brand";

  const [orders, total] = await Promise.all([
    Order.find(filter).sort(sort).skip(skip).limit(q.limit).select(select).lean(),
    Order.countDocuments(filter),
  ]);

  return apiSuccess(
    orders,
    "Orders retrieved",
    200,
    paginationMeta({ total, page: q.page, limit: q.limit })
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/orders
// Create a new order after a successful Stripe payment.
// ─────────────────────────────────────────────────────────────────────────────
export const POST = withErrorHandler(async (req) => {
  const body = await req.json();
  const data = createOrderSchema.parse(body);

  await connectDB();

  // ── 1. Verify Stripe payment intent ──────────────────────────────────
  const intent = await stripe.paymentIntents.retrieve(data.stripePaymentIntentId);

  if (!intent) return api400("Payment intent not found");
  if (!["succeeded", "processing"].includes(intent.status)) {
    return api400(`Payment not confirmed. Status: ${intent.status}`);
  }

  // ── 2. Prevent duplicate order from same payment intent ───────────────
  const duplicate = await Order.findOne({
    "payment.stripePaymentIntentId": data.stripePaymentIntentId,
  }).select("_id orderNumber").lean();

  if (duplicate) {
    return apiSuccess(duplicate, "Order already exists");
  }

  // ── 3. Resolve products and build order items ─────────────────────────
  const productIds = data.items.map((i) => i.productId);
  const products   = await Product.find({ _id: { $in: productIds } })
    .select("name slug sku price comparePrice images category stock allowBackorder status isActive")
    .lean();

  const productMap = Object.fromEntries(products.map((p) => [p._id.toString(), p]));

  const orderItems = [];
  let   subtotal   = 0;

  for (const item of data.items) {
    const product = productMap[item.productId];

    if (!product)              return api400(`Product ${item.productId} not found`);
    if (!product.isActive)     return api400(`"${product.name}" is no longer available`);

    // Stock validation
    if (!product.allowBackorder && product.stock < item.quantity) {
      return api400(
        `Insufficient stock for "${product.name}". Available: ${product.stock}`
      );
    }

    const lineSubtotal = product.price * item.quantity;
    subtotal += lineSubtotal;

    orderItems.push({
      productId:    product._id,
      variantId:    item.variantId ?? null,
      name:         product.name,
      slug:         product.slug,
      sku:          product.sku ?? "",
      image:        product.images?.[0] ?? "",
      category:     product.category,
      price:        product.price,
      comparePrice: product.comparePrice ?? null,
      quantity:     item.quantity,
      subtotal:     lineSubtotal,
    });
  }

  // ── 4. Calculate totals ───────────────────────────────────────────────
  const shippingCost = subtotal >= 999 ? 0 : 99;
  const total        = subtotal + shippingCost;

  // Cross-check against the Stripe amount (paise → rupees)
  const paidAmount = intent.amount / 100;
  if (Math.abs(paidAmount - total) > 1) {
    // Allow ₹1 rounding tolerance
    console.warn(`[Order] Amount mismatch: expected ₹${total}, paid ₹${paidAmount}`);
  }

  // ── 5. Build payment snapshot from intent ────────────────────────────
  let last4  = "";
  let brand  = "";
  let method = "card";
  let receiptUrl = "";

  if (intent.latest_charge) {
    try {
      const charge = await stripe.charges.retrieve(intent.latest_charge);
      last4      = charge.payment_method_details?.card?.last4  ?? "";
      brand      = charge.payment_method_details?.card?.brand  ?? "";
      method     = charge.payment_method_details?.type         ?? "card";
      receiptUrl = charge.receipt_url                          ?? "";
    } catch (e) {
      console.warn("[Order] Could not retrieve charge details:", e.message);
    }
  }

  // ── 6. Create the order ───────────────────────────────────────────────
  const session = getSessionFromRequest(req);

  const order = new Order({
    userId:               session?.userId ?? null,
    guestEmail:           session ? "" : data.customerInfo.email,
    customerInfo:         data.customerInfo,
    items:                orderItems,
    shippingAddress:      data.shippingAddress,
    billingAddress:       data.billingSameAsShipping
                            ? data.shippingAddress
                            : (data.billingAddress ?? data.shippingAddress),
    billingSameAsShipping: data.billingSameAsShipping,
    subtotal,
    shippingCost,
    tax:      0,
    discount: 0,
    total,
    customerNote: data.customerNote,
    source:       data.source,
    payment: {
      provider:               "stripe",
      stripePaymentIntentId:  data.stripePaymentIntentId,
      last4,
      brand,
      method,
      status:  "captured",
      paidAt:  new Date(),
      amount:  total,
      currency:"inr",
      receiptUrl,
    },
    status:  "confirmed",
    isPaid:  true,
  });

  // Seed confirmed timeline event (pre-save will handle "pending" event for new docs,
  // but we overwrite since payment is already confirmed)
  order.timeline = [
    {
      status:    "confirmed",
      message:   "Payment confirmed. Your order is being prepared.",
      timestamp: new Date(),
      actor:     "system",
    },
  ];

  await order.save();

  // ── 7. Decrement stock ────────────────────────────────────────────────
  const stockOps = orderItems.map((item) =>
    Product.findByIdAndUpdate(item.productId, {
      $inc: { stock: -item.quantity, purchases: item.quantity },
    })
  );
  await Promise.all(stockOps);

  // ── 8. Update user stats (if logged in) ──────────────────────────────
  if (session?.userId) {
    await User.findByIdAndUpdate(session.userId, {
      $inc: { totalOrders: 1, totalSpent: total },
    });
  }

  // ── 9. Clear the server-side cart (fire-and-forget) ───────────────────
  if (session?.userId) {
    Cart.findOneAndUpdate(
      { userId: session.userId, status: "active" },
      { $set: { status: "converted", items: [] } }
    ).exec();
  }

  return apiCreated(
    {
      _id:         order._id,
      orderNumber: order.orderNumber,
      total:       order.total,
      status:      order.status,
      createdAt:   order.createdAt,
    },
    "Order placed successfully"
  );
});
