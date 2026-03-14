import connectDB from "@/lib/db";
import Product from "@/models/Product";
import stripe from "@/lib/stripe";
import { withErrorHandler, apiCreated, api400 } from "@/lib/apiHelpers";
import { z } from "zod";

const schema = z.object({
  items: z.array(
    z.object({
      productId: z.string().regex(/^[a-f\d]{24}$/i),
      quantity:  z.coerce.number().int().min(1),
    })
  ).min(1),
  currency: z.string().default("inr"),
});

// POST /api/stripe/create-payment-intent
export const POST = withErrorHandler(async (req) => {
  const body = await req.json();
  const { items, currency } = schema.parse(body);

  await connectDB();

  // Fetch products to compute server-side total (never trust client prices)
  const productIds = items.map((i) => i.productId);
  const products   = await Product.find({ _id: { $in: productIds }, isActive: true })
    .select("price stock allowBackorder").lean();

  if (products.length !== items.length) {
    return api400("One or more products are unavailable");
  }

  const productMap = Object.fromEntries(products.map((p) => [p._id.toString(), p]));

  let subtotal = 0;
  for (const item of items) {
    const product = productMap[item.productId];
    if (!product) return api400(`Product ${item.productId} not found`);
    if (!product.allowBackorder && product.stock < item.quantity) {
      return api400("Insufficient stock");
    }
    subtotal += product.price * item.quantity;
  }

  const shippingCost = subtotal >= 999 ? 0 : 99;
  const total        = subtotal + shippingCost;
  const amountPaise  = Math.round(total * 100); // Stripe uses smallest currency unit

  // Minimum charge in INR is ₹50 (5000 paise)
  if (amountPaise < 5000) {
    return api400("Order total must be at least ₹50");
  }

  const intent = await stripe.paymentIntents.create({
    amount:   amountPaise,
    currency: currency.toLowerCase(),
    automatic_payment_methods: { enabled: true },
    metadata: {
      productIds: productIds.join(","),
      subtotal:   subtotal.toString(),
      shipping:   shippingCost.toString(),
    },
  });

  return apiCreated(
    {
      clientSecret: intent.client_secret,
      intentId:     intent.id,
      amount:       total,
      currency:     currency,
    },
    "Payment intent created"
  );
});
