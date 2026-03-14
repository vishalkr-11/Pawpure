import mongoose, { Schema, models, model } from "mongoose";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

/**
 * An admin reply to a customer review.
 */
const ReplySchema = new Schema(
  {
    authorId:   { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true, trim: true },
    body:       { type: String, required: true, trim: true, maxlength: 1000 },
    isOfficial: { type: Boolean, default: true }, // true = PAWPURE reply
    createdAt:  { type: Date, default: Date.now },
    updatedAt:  { type: Date, default: Date.now },
  },
  { _id: true }
);

/**
 * A photo attached to a review.
 */
const ReviewImageSchema = new Schema(
  {
    url:      { type: String, required: true },
    publicId: { type: String, default: "" },   // Cloudinary public_id
    caption:  { type: String, default: "" },
  },
  { _id: true }
);

// ─────────────────────────────────────────────────────────────────────────────
// Review schema
// ─────────────────────────────────────────────────────────────────────────────

const ReviewSchema = new Schema(
  {
    // ── Product ───────────────────────────────────────────────────────
    productId: {
      type:     Schema.Types.ObjectId,
      ref:      "Product",
      required: [true, "Product ID is required"],
      index:    true,
    },

    // ── Author ────────────────────────────────────────────────────────
    userId: {
      type:    Schema.Types.ObjectId,
      ref:     "User",
      default: null,
      index:   true,
    },
    // Stored separately so the review is still readable if the user is deleted
    authorName:   { type: String, required: true, trim: true },
    authorEmail:  {
      type:     String,
      required: true,
      lowercase: true,
      trim:     true,
      select:   false,     // never expose emails in the public API
      match:    [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"],
    },
    authorAvatar: { type: String, default: "" },
    authorLocation: { type: String, default: "", trim: true }, // e.g. "Mumbai"

    // ── Pet info (optional — adds authenticity) ────────────────────────
    petName:  { type: String, default: "", trim: true },       // "Bruno"
    petBreed: { type: String, default: "", trim: true },       // "Golden Retriever"

    // ── Review content ────────────────────────────────────────────────
    rating: {
      type:     Number,
      required: [true, "Rating is required"],
      min:      [1, "Rating must be at least 1"],
      max:      [5, "Rating cannot exceed 5"],
    },
    title: {
      type:      String,
      trim:      true,
      maxlength: [150, "Title cannot exceed 150 characters"],
      default:   "",
    },
    body: {
      type:      String,
      required:  [true, "Review body is required"],
      trim:      true,
      minlength: [10,  "Review must be at least 10 characters"],
      maxlength: [3000, "Review cannot exceed 3000 characters"],
    },

    // ── Granular sub-ratings (optional) ──────────────────────────────
    // Allow reviewers to score specific aspects of the product.
    subRatings: {
      quality:    { type: Number, min: 1, max: 5, default: null },
      value:      { type: Number, min: 1, max: 5, default: null },
      design:     { type: Number, min: 1, max: 5, default: null },
      durability: { type: Number, min: 1, max: 5, default: null },
    },

    // ── Images ────────────────────────────────────────────────────────
    images: {
      type:     [ReviewImageSchema],
      default:  [],
      validate: {
        validator: (v) => v.length <= 5,
        message:   "A review can have at most 5 images",
      },
    },

    // ── Verified purchase ─────────────────────────────────────────────
    // Set to true by the API when a matching completed order is found.
    isVerifiedPurchase: { type: Boolean, default: false },
    orderId: {
      type:    Schema.Types.ObjectId,
      ref:     "Order",
      default: null,
    },

    // ── Moderation ────────────────────────────────────────────────────
    isApproved: {
      type:    Boolean,
      default: false,   // must be manually approved or auto-approved
    },
    approvedAt: { type: Date, default: null },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    isSpam:     { type: Boolean, default: false },
    isFlagged:  { type: Boolean, default: false },
    flagReason: { type: String, default: "" },
    isEdited:   { type: Boolean, default: false },
    editedAt:   { type: Date, default: null },

    // ── Helpfulness votes ─────────────────────────────────────────────
    helpfulVotes:    { type: Number, default: 0 },
    notHelpfulVotes: { type: Number, default: 0 },
    // Track who voted so we prevent duplicate votes
    helpfulVoters:    { type: [Schema.Types.ObjectId], default: [], select: false },
    notHelpfulVoters: { type: [Schema.Types.ObjectId], default: [], select: false },

    // ── Admin reply ───────────────────────────────────────────────────
    replies: { type: [ReplySchema], default: [] },

    // ── Source ────────────────────────────────────────────────────────
    source: {
      type:    String,
      enum:    ["website", "email_campaign", "import", "api"],
      default: "website",
    },

    // ── Device / context ─────────────────────────────────────────────
    userAgent: { type: String, default: "", select: false },
    ipAddress: { type: String, default: "", select: false },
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

ReviewSchema.virtual("helpfulPercent").get(function () {
  const total = this.helpfulVotes + this.notHelpfulVotes;
  if (total === 0) return null;
  return Math.round((this.helpfulVotes / total) * 100);
});

ReviewSchema.virtual("hasImages").get(function () {
  return this.images.length > 0;
});

// ─────────────────────────────────────────────────────────────────────────────
// Instance methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Approve a review and trigger product rating recalculation.
 * @param {string} adminUserId
 */
ReviewSchema.methods.approve = async function (adminUserId) {
  if (this.isApproved) return this;

  this.isApproved  = true;
  this.approvedAt  = new Date();
  this.approvedBy  = adminUserId;
  await this.save();

  // Update aggregated product rating
  const Product = mongoose.model("Product");
  await Product.recalculateRating(this.productId);

  return this;
};

/**
 * Reject / unapprove a review and recalculate product rating.
 */
ReviewSchema.methods.reject = async function () {
  this.isApproved = false;
  this.approvedAt = null;
  await this.save();

  const Product = mongoose.model("Product");
  await Product.recalculateRating(this.productId);

  return this;
};

/**
 * Toggle helpful vote. Returns updated counts.
 * @param {string} userId
 * @param {"helpful"|"not_helpful"} vote
 */
ReviewSchema.methods.vote = function (userId, vote) {
  const uid = userId.toString();

  if (vote === "helpful") {
    const alreadyVoted = this.helpfulVoters.map((v) => v.toString()).includes(uid);
    if (alreadyVoted) {
      this.helpfulVoters  = this.helpfulVoters.filter((v) => v.toString() !== uid);
      this.helpfulVotes   = Math.max(0, this.helpfulVotes - 1);
    } else {
      // Remove from not-helpful if previously voted that way
      const prevNotHelpful = this.notHelpfulVoters.map((v) => v.toString()).includes(uid);
      if (prevNotHelpful) {
        this.notHelpfulVoters  = this.notHelpfulVoters.filter((v) => v.toString() !== uid);
        this.notHelpfulVotes   = Math.max(0, this.notHelpfulVotes - 1);
      }
      this.helpfulVoters.push(userId);
      this.helpfulVotes += 1;
    }
  } else {
    const alreadyVoted = this.notHelpfulVoters.map((v) => v.toString()).includes(uid);
    if (alreadyVoted) {
      this.notHelpfulVoters  = this.notHelpfulVoters.filter((v) => v.toString() !== uid);
      this.notHelpfulVotes   = Math.max(0, this.notHelpfulVotes - 1);
    } else {
      const prevHelpful = this.helpfulVoters.map((v) => v.toString()).includes(uid);
      if (prevHelpful) {
        this.helpfulVoters = this.helpfulVoters.filter((v) => v.toString() !== uid);
        this.helpfulVotes  = Math.max(0, this.helpfulVotes - 1);
      }
      this.notHelpfulVoters.push(userId);
      this.notHelpfulVotes += 1;
    }
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Post hooks — keep Product rating in sync
// ─────────────────────────────────────────────────────────────────────────────

ReviewSchema.post("save", async function (doc) {
  // Only recalculate if the review is approved (or was just toggled)
  if (doc.isApproved) {
    const Product = mongoose.model("Product");
    await Product.recalculateRating(doc.productId);
  }
});

ReviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    const Product = mongoose.model("Product");
    await Product.recalculateRating(doc.productId);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Static methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Check if a user has already reviewed a specific product.
 * @param {string} userId
 * @param {string} productId
 * @returns {Promise<boolean>}
 */
ReviewSchema.statics.hasUserReviewed = async function (userId, productId) {
  const count = await this.countDocuments({ userId, productId });
  return count > 0;
};

/**
 * Get paginated approved reviews for a product, with sort options.
 * @param {string} productId
 * @param {{ page?, limit?, sort? }} opts
 * @returns {Promise<{ reviews: Review[], total: number }>}
 */
ReviewSchema.statics.getApprovedForProduct = async function (productId, {
  page  = 1,
  limit = 10,
  sort  = "-createdAt",   // "-createdAt" | "-helpfulVotes" | "rating" | "-rating"
} = {}) {
  const query  = { productId, isApproved: true, isSpam: false };
  const [reviews, total] = await Promise.all([
    this.find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .select("-authorEmail -ipAddress -userAgent -helpfulVoters -notHelpfulVoters"),
    this.countDocuments(query),
  ]);

  return { reviews, total, page, limit, totalPages: Math.ceil(total / limit) };
};

/**
 * Check whether a user's order contains a specific product,
 * used to auto-set isVerifiedPurchase.
 * @param {string} userId
 * @param {string} productId
 * @returns {Promise<string|null>} orderId if found, null otherwise
 */
ReviewSchema.statics.findVerifiedOrder = async function (userId, productId) {
  const Order = mongoose.model("Order");
  const order = await Order.findOne({
    userId,
    isPaid: true,
    "items.productId": new mongoose.Types.ObjectId(productId),
  }).select("_id");

  return order?._id?.toString() ?? null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────
ReviewSchema.index({ productId: 1, isApproved: 1, createdAt: -1 });
ReviewSchema.index({ userId: 1, productId: 1 }, { unique: true, sparse: true });
ReviewSchema.index({ isApproved: 1 });
ReviewSchema.index({ isVerifiedPurchase: 1 });
ReviewSchema.index({ createdAt: -1 });
ReviewSchema.index({ rating: -1 });
ReviewSchema.index({ helpfulVotes: -1 });
ReviewSchema.index({ isFlagged: 1 });
// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

const Review = models.Review ?? model("Review", ReviewSchema);
export default Review;
