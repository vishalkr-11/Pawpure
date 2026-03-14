import mongoose, { Schema, models, model } from "mongoose";
import { generateOrderNumber } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Snapshot of a single product at time of purchase.
 * Never references the live Product document —
 * the product can be edited/deleted without breaking order history.
 */
const OrderItemSchema = new Schema(
  {
    productId:  { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId:  { type: Schema.Types.ObjectId, default: null },
    name:       { type: String, required: true, trim: true },
    slug:       { type: String, required: true, trim: true },
    sku:        { type: String, default: "" },
    image:      { type: String, default: "" },
    category:   { type: String, default: "" },

    // Price snapshot — immutable after order creation
    price:        { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, default: null },
    quantity:     { type: Number, required: true, min: 1 },
    subtotal:     { type: Number, required: true, min: 0 }, // price × quantity

    // Variant info snapshot
    selectedAttributes: { type: Map, of: String, default: {} },

    // Fulfillment per item
    isRefunded:     { type: Boolean, default: false },
    refundedAt:     { type: Date,    default: null },
    refundAmount:   { type: Number,  default: 0 },
  },
  { _id: true }
);

/**
 * Shipping / billing address snapshot.
 */
const AddressSnapshotSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone:    { type: String, required: true, trim: true },
    email:    { type: String, trim: true, default: "" },
    line1:    { type: String, required: true, trim: true },
    line2:    { type: String, default: "" },
    city:     { type: String, required: true, trim: true },
    state:    { type: String, required: true, trim: true },
    pincode:  { type: String, required: true, trim: true },
    country:  { type: String, default: "India" },
  },
  { _id: false }
);

/**
 * A status change event in the order timeline.
 * Builds the visible "Track Your Order" log.
 */
const TimelineEventSchema = new Schema(
  {
    status:    { type: String, required: true },
    message:   { type: String, required: true, trim: true },
    timestamp: { type: Date,   default: Date.now },
    actor:     { type: String, default: "system" }, // "system" | "admin" | "webhook"
    metadata:  { type: Map, of: String, default: {} },
  },
  { _id: true }
);

/**
 * Coupon/discount that was applied at checkout.
 */
const AppliedCouponSchema = new Schema(
  {
    code:          { type: String, required: true, uppercase: true },
    discountType:  { type: String, enum: ["percentage", "flat"] },
    discountValue: { type: Number },
    savedAmount:   { type: Number, required: true },
  },
  { _id: false }
);

/**
 * Stripe payment record.
 */
const PaymentSchema = new Schema(
  {
    provider:         { type: String, default: "stripe" },
    stripePaymentIntentId: { type: String, default: "" },
    stripeChargeId:   { type: String, default: "" },
    stripeCustomerId: { type: String, default: "" },
    last4:            { type: String, default: "" },   // last 4 of card
    brand:            { type: String, default: "" },   // "visa", "mastercard"
    method:           { type: String, default: "card" }, // "card"|"upi"|"netbanking"
    status:           {
      type:    String,
      enum:    ["pending", "authorized", "captured", "failed", "refunded", "partially_refunded"],
      default: "pending",
    },
    paidAt:           { type: Date, default: null },
    amount:           { type: Number, default: 0 },
    currency:         { type: String, default: "inr" },
    receiptUrl:       { type: String, default: "" },
  },
  { _id: false }
);

/**
 * Shipping/logistics record.
 */
const ShippingInfoSchema = new Schema(
  {
    carrier:        { type: String, default: "" },       // "Delhivery", "BlueDart"
    trackingNumber: { type: String, default: "" },
    trackingUrl:    { type: String, default: "" },
    estimatedDelivery: { type: Date, default: null },
    shippedAt:      { type: Date, default: null },
    deliveredAt:    { type: Date, default: null },
    method:         { type: String, default: "standard" }, // "standard"|"express"
    cost:           { type: Number, default: 0 },
  },
  { _id: false }
);

// ─────────────────────────────────────────────────────────────────────────────
// Order schema
// ─────────────────────────────────────────────────────────────────────────────

const ORDER_STATUSES = [
  "pending",       // placed, awaiting payment confirmation
  "confirmed",     // payment captured
  "processing",    // being packed
  "shipped",       // dispatched with tracking
  "out_for_delivery",
  "delivered",     // confirmed received
  "cancelled",     // cancelled before shipment
  "return_requested",
  "returned",      // physical return received
  "refunded",      // full refund issued
  "partially_refunded",
  "failed",        // payment failed
];

const OrderSchema = new Schema(
  {
    // ── Identity ──────────────────────────────────────────────────────
    orderNumber: {
      type:     String,
      unique:   true,
      index:    true,
      trim:     true,
    },

    // ── Customer ──────────────────────────────────────────────────────
    userId: {
      type:    Schema.Types.ObjectId,
      ref:     "User",
      default: null,
      index:   true,
    },
    // Guest order info (used when userId is null)
    guestEmail: { type: String, lowercase: true, trim: true, default: "" },

    // ── Customer info snapshot ─────────────────────────────────────────
    customerInfo: {
      name:  { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, required: true, trim: true },
    },

    // ── Items ─────────────────────────────────────────────────────────
    items: {
      type:     [OrderItemSchema],
      required: true,
      validate: {
        validator: (v) => v.length > 0,
        message:   "An order must have at least one item",
      },
    },

    // ── Addresses ─────────────────────────────────────────────────────
    shippingAddress: { type: AddressSnapshotSchema, required: true },
    billingAddress:  { type: AddressSnapshotSchema, default: null },
    billingSameAsShipping: { type: Boolean, default: true },

    // ── Pricing ───────────────────────────────────────────────────────
    subtotal:     { type: Number, required: true, min: 0 }, // before discounts
    shippingCost: { type: Number, required: true, min: 0, default: 0 },
    tax:          { type: Number, default: 0 },
    discount:     { type: Number, default: 0 },             // coupon savings
    total:        { type: Number, required: true, min: 0 }, // final charged amount
    currency:     { type: String, default: "INR" },

    // ── Coupon ────────────────────────────────────────────────────────
    coupon: { type: AppliedCouponSchema, default: null },

    // ── Payment ───────────────────────────────────────────────────────
    payment: { type: PaymentSchema, default: () => ({}) },

    // ── Shipping logistics ────────────────────────────────────────────
    shippingInfo: { type: ShippingInfoSchema, default: () => ({}) },

    // ── Status ────────────────────────────────────────────────────────
    status: {
      type:    String,
      enum:    ORDER_STATUSES,
      default: "pending",
      index:   true,
    },
    isPaid:      { type: Boolean, default: false, index: true },
    isFulfilled: { type: Boolean, default: false },
    isRefunded:  { type: Boolean, default: false },

    // ── Timeline (status history) ─────────────────────────────────────
    timeline: { type: [TimelineEventSchema], default: [] },

    // ── Notes ─────────────────────────────────────────────────────────
    customerNote: { type: String, default: "", maxlength: 500 },
    adminNote:    { type: String, default: "", maxlength: 1000, select: false },

    // ── Analytics ─────────────────────────────────────────────────────
    source:      { type: String, default: "web" },      // "web"|"mobile"|"api"
    referralCode:{ type: String, default: "" },
    utmSource:   { type: String, default: "" },
    utmMedium:   { type: String, default: "" },
    utmCampaign: { type: String, default: "" },

    // ── Invoice ───────────────────────────────────────────────────────
    invoiceUrl:    { type: String, default: "" },
    invoiceNumber: { type: String, default: "" },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON:  { virtuals: true },
    toObject:{ virtuals: true },
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Virtuals
// ─────────────────────────────────────────────────────────────────────────────

OrderSchema.virtual("totalItems").get(function () {
  return this.items.reduce((n, i) => n + i.quantity, 0);
});

OrderSchema.virtual("isCancellable").get(function () {
  return ["pending", "confirmed"].includes(this.status);
});

OrderSchema.virtual("isTrackable").get(function () {
  return ["shipped", "out_for_delivery", "delivered"].includes(this.status) &&
    !!this.shippingInfo?.trackingNumber;
});

OrderSchema.virtual("formattedTotal").get(function () {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(this.total);
});

// ─────────────────────────────────────────────────────────────────────────────
// Instance methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Append a status transition to the timeline and update the order status.
 * @param {string} newStatus
 * @param {string} message
 * @param {{ actor?: string, metadata?: object }} opts
 */
OrderSchema.methods.addTimelineEvent = function (newStatus, message, { actor = "system", metadata = {} } = {}) {
  this.status = newStatus;
  this.timeline.push({ status: newStatus, message, actor, metadata: new Map(Object.entries(metadata)) });

  // Sync convenience flags
  if (newStatus === "confirmed" || newStatus === "processing") {
    this.isPaid = true;
  }
  if (newStatus === "delivered") {
    this.isFulfilled       = true;
    this.shippingInfo.deliveredAt = new Date();
  }
  if (newStatus === "refunded") {
    this.isRefunded = true;
  }
};

/**
 * Mark the order as paid after a successful Stripe capture.
 * @param {{ intentId, chargeId, last4, brand, method, receiptUrl }} stripeData
 */
OrderSchema.methods.markAsPaid = function (stripeData) {
  this.isPaid = true;
  this.payment.status                   = "captured";
  this.payment.stripePaymentIntentId    = stripeData.intentId  ?? this.payment.stripePaymentIntentId;
  this.payment.stripeChargeId           = stripeData.chargeId  ?? "";
  this.payment.last4                    = stripeData.last4     ?? "";
  this.payment.brand                    = stripeData.brand     ?? "";
  this.payment.method                   = stripeData.method    ?? "card";
  this.payment.receiptUrl               = stripeData.receiptUrl ?? "";
  this.payment.paidAt                   = new Date();

  this.addTimelineEvent("confirmed", "Payment confirmed. Your order is being prepared.", {
    actor: "webhook",
    metadata: { stripeChargeId: stripeData.chargeId ?? "" },
  });
};

/**
 * Attach shipping tracking details.
 * @param {{ carrier, trackingNumber, trackingUrl, estimatedDelivery, shippingCost }} data
 */
OrderSchema.methods.markAsShipped = function (data) {
  this.shippingInfo.carrier          = data.carrier ?? "";
  this.shippingInfo.trackingNumber   = data.trackingNumber ?? "";
  this.shippingInfo.trackingUrl      = data.trackingUrl ?? "";
  this.shippingInfo.estimatedDelivery = data.estimatedDelivery ?? null;
  this.shippingInfo.shippedAt        = new Date();
  if (data.shippingCost !== undefined) {
    this.shippingCost = data.shippingCost;
  }

  this.addTimelineEvent(
    "shipped",
    `Your order has been shipped via ${data.carrier ?? "our courier partner"}.`,
    { actor: "admin", metadata: { trackingNumber: data.trackingNumber ?? "" } }
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Pre-save hook — auto-generate order number on creation
// ─────────────────────────────────────────────────────────────────────────────

OrderSchema.pre("save", function (next) {
  if (this.isNew) {
    if (!this.orderNumber) {
      this.orderNumber = generateOrderNumber();
    }
    // Seed initial timeline event
    if (this.timeline.length === 0) {
      this.timeline.push({
        status:    "pending",
        message:   "Order placed. Awaiting payment confirmation.",
        timestamp: new Date(),
        actor:     "system",
      });
    }
  }
  next();
});

// ─────────────────────────────────────────────────────────────────────────────
// Static methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Compute revenue + order stats for the admin dashboard.
 * @param {{ startDate?: Date, endDate?: Date }} opts
 */
OrderSchema.statics.getDashboardStats = async function ({ startDate, endDate } = {}) {
  const match = { isPaid: true };
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = startDate;
    if (endDate)   match.createdAt.$lte = endDate;
  }

  const [stats] = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id:          null,
        totalRevenue: { $sum: "$total" },
        totalOrders:  { $sum: 1 },
        avgOrderValue:{ $avg: "$total" },
        totalItems:   { $sum: { $sum: "$items.quantity" } },
      },
    },
  ]);

  return stats ?? { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0, totalItems: 0 };
};

/**
 * Retrieve orders for a given user, most recent first.
 * @param {string} userId
 * @param {{ page?: number, limit?: number }} opts
 */
OrderSchema.statics.findForUser = function (userId, { page = 1, limit = 10 } = {}) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .select("-adminNote -payment.stripeCustomerId");
};

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────

OrderSchema.index({ orderNumber: 1 },             { unique: true });
OrderSchema.index({ userId: 1,    createdAt: -1 });
OrderSchema.index({ status: 1,    createdAt: -1 });
OrderSchema.index({ isPaid: 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ "customerInfo.email": 1 });
OrderSchema.index({ "payment.stripePaymentIntentId": 1 }, { sparse: true });
OrderSchema.index({ guestEmail: 1 },              { sparse: true });

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

const Order = models.Order ?? model("Order", OrderSchema);
export default Order;
