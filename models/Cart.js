import mongoose, { Schema, models, model } from "mongoose";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A single line item in the cart.
 * We snapshot the price at the time of adding so a later price change
 * doesn't silently alter the cart total.
 */
const CartItemSchema = new Schema(
  {
    productId: {
      type:     Schema.Types.ObjectId,
      ref:      "Product",
      required: true,
    },
    variantId: {
      type:    Schema.Types.ObjectId,
      default: null,     // null for simple (non-variant) products
    },
    name:     { type: String, required: true, trim: true },
    slug:     { type: String, required: true, trim: true },
    image:    { type: String, default: "" },
    sku:      { type: String, default: "" },

    // ── Pricing snapshot ──────────────────────────────────────────────
    priceAtAdd:     { type: Number, required: true, min: 0 }, // price when added
    currentPrice:   { type: Number, required: true, min: 0 }, // updated on sync
    comparePrice:   { type: Number, default: null },

    quantity:       { type: Number, required: true, min: 1, default: 1 },

    // ── Variant attributes ────────────────────────────────────────────
    // e.g. { size: "M", color: "Tan" }
    selectedAttributes: { type: Map, of: String, default: {} },

    // ── Availability at add time ──────────────────────────────────────
    stockAtAdd: { type: Number, default: null },

    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

/**
 * Applied coupon/discount embedded in the cart.
 */
const CouponSchema = new Schema(
  {
    code:           { type: String, required: true, uppercase: true, trim: true },
    discountType:   { type: String, enum: ["percentage", "flat"],   required: true },
    discountValue:  { type: Number, required: true, min: 0 },
    maxDiscount:    { type: Number, default: null },  // cap for percentage discounts
    minOrderValue:  { type: Number, default: 0 },
    appliedAt:      { type: Date,   default: Date.now },
  },
  { _id: false }
);

// ─────────────────────────────────────────────────────────────────────────────
// Cart schema
// ─────────────────────────────────────────────────────────────────────────────

const CartSchema = new Schema(
  {
    // ── Owner ─────────────────────────────────────────────────────────
    // Exactly one of userId or sessionId will be set.
    userId: {
      type:    Schema.Types.ObjectId,
      ref:     "User",
      default: null,
      index:   true,
    },
    sessionId: {
      type:    String,     // anonymous / guest cart
      default: null,
      index:   true,
    },

    // ── Items ─────────────────────────────────────────────────────────
    items: { type: [CartItemSchema], default: [] },

    // ── Coupon ────────────────────────────────────────────────────────
    coupon: { type: CouponSchema, default: null },

    // ── Computed totals (cached, recalculated on every mutating op) ───
    subtotal:      { type: Number, default: 0 },   // sum of (currentPrice × qty)
    discount:      { type: Number, default: 0 },   // coupon saving
    shippingCost:  { type: Number, default: 0 },
    tax:           { type: Number, default: 0 },
    total:         { type: Number, default: 0 },   // subtotal - discount + shipping + tax

    // ── Status ────────────────────────────────────────────────────────
    status: {
      type:    String,
      enum:    ["active", "merged", "converted", "abandoned", "expired"],
      default: "active",
      index:   true,
    },

    // ── Shipping address (pre-fill from checkout) ─────────────────────
    shippingAddressId: { type: Schema.Types.ObjectId, default: null },

    // ── Cart expiry (TTL) ─────────────────────────────────────────────
    // MongoDB TTL index removes abandoned carts after 30 days of inactivity.
    lastActivityAt: { type: Date, default: Date.now, index: true },
    expiresAt: {
      type:    Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      index:   { expireAfterSeconds: 0 },    // MongoDB TTL index
    },

    // ── Analytics ─────────────────────────────────────────────────────
    itemCount:   { type: Number, default: 0 },
    source:      { type: String, default: "web" }, // "web" | "mobile" | "api"
    currency:    { type: String, default: "INR" },

    // ── Notes ─────────────────────────────────────────────────────────
    customerNote: { type: String, default: "", maxlength: 500 },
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

CartSchema.virtual("isEmpty").get(function () {
  return this.items.length === 0;
});

CartSchema.virtual("totalQuantity").get(function () {
  return this.items.reduce((sum, item) => sum + item.quantity, 0);
});

CartSchema.virtual("hasEligibleFreeShipping").get(function () {
  return this.subtotal >= 999;
});

// ─────────────────────────────────────────────────────────────────────────────
// Instance methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Recalculate and cache all totals.
 * Call this after any mutation and before saving.
 *
 * @param {{ shippingCost?: number, taxRate?: number }} opts
 */
CartSchema.methods.recalculateTotals = function ({ shippingCost = 0, taxRate = 0 } = {}) {
  const subtotal = this.items.reduce(
    (sum, item) => sum + item.currentPrice * item.quantity,
    0
  );

  let discount = 0;
  if (this.coupon) {
    if (subtotal >= this.coupon.minOrderValue) {
      if (this.coupon.discountType === "percentage") {
        const raw = (subtotal * this.coupon.discountValue) / 100;
        discount = this.coupon.maxDiscount
          ? Math.min(raw, this.coupon.maxDiscount)
          : raw;
      } else {
        discount = this.coupon.discountValue;
      }
    }
  }

  const discounted  = Math.max(subtotal - discount, 0);
  const shipping    = discounted >= 999 ? 0 : shippingCost;
  const tax         = Math.round(discounted * taxRate * 100) / 100;
  const total       = Math.round((discounted + shipping + tax) * 100) / 100;

  this.subtotal     = Math.round(subtotal * 100) / 100;
  this.discount     = Math.round(discount * 100) / 100;
  this.shippingCost = shipping;
  this.tax          = tax;
  this.total        = total;
  this.itemCount    = this.items.reduce((n, i) => n + i.quantity, 0);
};

/**
 * Add a product to the cart or increment quantity if already present.
 * @param {{ productId, variantId?, name, slug, image, sku, price, comparePrice, quantity, selectedAttributes? }} item
 */
CartSchema.methods.addItem = function (item) {
  const match = this.items.find(
    (i) =>
      i.productId.toString() === item.productId.toString() &&
      ((!i.variantId && !item.variantId) ||
        i.variantId?.toString() === item.variantId?.toString())
  );

  if (match) {
    match.quantity += item.quantity ?? 1;
    match.currentPrice = item.price;  // refresh price on re-add
  } else {
    this.items.push({
      productId:          item.productId,
      variantId:          item.variantId ?? null,
      name:               item.name,
      slug:               item.slug,
      image:              item.image ?? "",
      sku:                item.sku  ?? "",
      priceAtAdd:         item.price,
      currentPrice:       item.price,
      comparePrice:       item.comparePrice ?? null,
      quantity:           item.quantity ?? 1,
      selectedAttributes: item.selectedAttributes ?? {},
      stockAtAdd:         item.stock ?? null,
    });
  }

  this.lastActivityAt = new Date();
};

/**
 * Remove a line item by product ID (and optional variant ID).
 * @param {string} productId
 * @param {string|null} variantId
 */
CartSchema.methods.removeItem = function (productId, variantId = null) {
  this.items = this.items.filter((i) => {
    const pidMatch = i.productId.toString() === productId.toString();
    const vidMatch = variantId
      ? i.variantId?.toString() === variantId.toString()
      : !i.variantId;
    return !(pidMatch && vidMatch);
  });
  this.lastActivityAt = new Date();
};

/**
 * Update quantity. If qty <= 0, the item is removed.
 * @param {string} productId
 * @param {number} quantity
 * @param {string|null} variantId
 */
CartSchema.methods.updateQuantity = function (productId, quantity, variantId = null) {
  if (quantity <= 0) {
    this.removeItem(productId, variantId);
    return;
  }
  const item = this.items.find((i) => {
    const pidMatch = i.productId.toString() === productId.toString();
    const vidMatch = variantId
      ? i.variantId?.toString() === variantId.toString()
      : !i.variantId;
    return pidMatch && vidMatch;
  });
  if (item) {
    item.quantity = quantity;
    this.lastActivityAt = new Date();
  }
};

/**
 * Apply a validated coupon to the cart.
 * @param {{ code, discountType, discountValue, maxDiscount, minOrderValue }} coupon
 */
CartSchema.methods.applyCoupon = function (coupon) {
  this.coupon = {
    code:          coupon.code.toUpperCase(),
    discountType:  coupon.discountType,
    discountValue: coupon.discountValue,
    maxDiscount:   coupon.maxDiscount   ?? null,
    minOrderValue: coupon.minOrderValue ?? 0,
  };
};

/** Remove the current coupon. */
CartSchema.methods.removeCoupon = function () {
  this.coupon = null;
};

/** Clear all items and reset totals. */
CartSchema.methods.clear = function () {
  this.items        = [];
  this.coupon       = null;
  this.subtotal     = 0;
  this.discount     = 0;
  this.shippingCost = 0;
  this.tax          = 0;
  this.total        = 0;
  this.itemCount    = 0;
  this.lastActivityAt = new Date();
};

// ─────────────────────────────────────────────────────────────────────────────
// Static methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retrieve an active cart for a user, creating one if absent.
 * @param {string} userId
 * @returns {Promise<Cart>}
 */
CartSchema.statics.findOrCreateForUser = async function (userId) {
  let cart = await this.findOne({ userId, status: "active" });
  if (!cart) {
    cart = await this.create({ userId, status: "active" });
  }
  return cart;
};

/**
 * Merge a guest (session) cart into a user cart after login.
 * @param {string} sessionId
 * @param {string} userId
 */
CartSchema.statics.mergeGuestCart = async function (sessionId, userId) {
  const [guestCart, userCart] = await Promise.all([
    this.findOne({ sessionId, status: "active" }),
    this.findOne({ userId,    status: "active" }),
  ]);

  if (!guestCart) return userCart;

  if (!userCart) {
    // Simply reassign the guest cart to the user
    guestCart.userId    = userId;
    guestCart.sessionId = null;
    guestCart.status    = "active";
    guestCart.recalculateTotals();
    return guestCart.save();
  }

  // Merge guest items into user cart
  for (const guestItem of guestCart.items) {
    userCart.addItem({
      productId:          guestItem.productId,
      variantId:          guestItem.variantId,
      name:               guestItem.name,
      slug:               guestItem.slug,
      image:              guestItem.image,
      sku:                guestItem.sku,
      price:              guestItem.currentPrice,
      comparePrice:       guestItem.comparePrice,
      quantity:           guestItem.quantity,
      selectedAttributes: guestItem.selectedAttributes,
    });
  }

  guestCart.status = "merged";
  await guestCart.save();

  userCart.recalculateTotals();
  return userCart.save();
};

// ─────────────────────────────────────────────────────────────────────────────
// Pre-save hook — refresh totals automatically
// ─────────────────────────────────────────────────────────────────────────────

CartSchema.pre("save", function (next) {
  if (this.isModified("items") || this.isModified("coupon")) {
    this.recalculateTotals({ shippingCost: 99 });
  }
  next();
});

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────

CartSchema.index({ userId: 1,    status: 1 });
CartSchema.index({ sessionId: 1, status: 1 });
CartSchema.index({ status: 1 });
CartSchema.index({ lastActivityAt: 1 });
CartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

const Cart = models.Cart ?? model("Cart", CartSchema);
export default Cart;
