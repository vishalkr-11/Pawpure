import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { updateOrderStatusSchema } from "@/validators";
import { getSessionFromRequest, requireAdmin } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  api400,
  api403,
  api404,
} from "@/lib/apiHelpers";
import mongoose from "mongoose";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/orders/[id]
// Admin: any order. Customer: only their own order.
// [id] can be the MongoDB _id OR the human-readable orderNumber.
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req, { params }) => {
  const { id }  = params;
  const session = getSessionFromRequest(req);

  if (!session) return api403("Authentication required");

  await connectDB();

  const isObjectId = mongoose.Types.ObjectId.isValid(id);
  const filter     = isObjectId ? { _id: id } : { orderNumber: id.toUpperCase() };

  const order = await Order.findOne(filter)
    .populate("items.productId", "name slug images status")
    .select("-adminNote")
    .lean();

  if (!order) return api404("Order not found");

  const isAdmin = ["admin", "superadmin"].includes(session.role);

  // Customers can only view their own orders
  if (!isAdmin && order.userId?.toString() !== session.userId) {
    // Also allow guest access via matching email
    const email = new URL(req.url).searchParams.get("email")?.toLowerCase();
    if (!email || order.customerInfo?.email?.toLowerCase() !== email) {
      return api403("You do not have permission to view this order");
    }
  }

  return apiSuccess(order, "Order retrieved");
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/orders/[id]
// Admin only — update order status and optionally add shipping info.
// ─────────────────────────────────────────────────────────────────────────────
export const PATCH = withErrorHandler(async (req, { params }) => {
  requireAdmin(req);

  const { id } = params;
  if (!mongoose.Types.ObjectId.isValid(id)) return api400("Invalid order ID");

  const body = await req.json();
  const data = updateOrderStatusSchema.parse(body);

  await connectDB();

  const order = await Order.findById(id);
  if (!order) return api404("Order not found");

  // Validate status transition
  const terminalStatuses = ["delivered", "refunded", "cancelled"];
  if (terminalStatuses.includes(order.status) && !["refunded", "partially_refunded"].includes(data.status)) {
    return api400(`Cannot transition from "${order.status}" to "${data.status}"`);
  }

  // Build timeline message
  const defaultMessages = {
    confirmed:          "Your order has been confirmed.",
    processing:         "We're preparing your order for shipment.",
    shipped:            `Your order has been shipped${data.carrier ? ` via ${data.carrier}` : ""}.`,
    out_for_delivery:   "Your order is out for delivery today!",
    delivered:          "Your order has been delivered. Enjoy!",
    cancelled:          "Your order has been cancelled.",
    return_requested:   "Your return request has been received.",
    returned:           "We've received your returned items.",
    refunded:           "Your refund has been processed.",
    partially_refunded: "A partial refund has been issued.",
    failed:             "There was an issue with your order.",
  };

  const message = data.message ?? defaultMessages[data.status] ?? `Status updated to ${data.status}`;

  // Attach shipping details when transitioning to "shipped"
  if (data.status === "shipped") {
    if (!data.trackingNumber) {
      return api400("trackingNumber is required when marking an order as shipped");
    }
    order.markAsShipped({
      carrier:           data.carrier,
      trackingNumber:    data.trackingNumber,
      trackingUrl:       data.trackingUrl,
      estimatedDelivery: data.estimatedDelivery,
    });
  } else {
    order.addTimelineEvent(data.status, message, { actor: data.actor });
  }

  await order.save();

  return apiSuccess(
    {
      _id:      order._id,
      status:   order.status,
      timeline: order.timeline,
    },
    "Order status updated"
  );
});
