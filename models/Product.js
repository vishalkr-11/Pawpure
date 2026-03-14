import mongoose, { Schema, models, model } from "mongoose";
import { slugify } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-schemas
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A single product variant (e.g. size S / colour red).
 * Not all products have variants — this array can be empty.
 */
const VariantSchema = new Schema(
  {
    name:        { type: String, required: true, trim: true }, // e.g. "Small / Red"
    sku:         { type: String, trim: true, default: "" },
    price:       { type: Number, required: true, min: 0 },
    comparePrice:{ type: Number, min: 0, default: null },
    stock:       { type: Number, required: true, min: 0, default: 0 },
    image:       { type: String, default: "" },                // variant-specific image URL
    attributes:  { type: Map, of: String, default: {} },       // { size: "S", color: "red" }
  },
  { _id: true }
);
 
/**
 * SEO metadata embedded in each product.
 */
const SeoSchema = new Schema(
  {
    metaTitle:       { type: String, maxlength: 70,  trim: true, default: "" },
    metaDescription: { type: String, maxlength: 160, trim: true, default: "" },
    metaKeywords:    { type: [String], default: [] },
    canonicalUrl:    { type: String, default: "" },
  },
  { _id: false }
);

/**
 * Shipping dimensions — used for calculating shipping rates.
 */
const DimensionsSchema = new Schema(
  {
    weight: { type: Number, default: 0 },   // grams
    length: { type: Number, default: 0 },   // cm
    width:  { type: Number, default: 0 },   // cm
    height: { type: Number, default: 0 },   // cm
  },
  { _id: false }
);

// ─────────────────────────────────────────────────────────────────────────────
// Product schema
// ─────────────────────────────────────────────────────────────────────────────

const ProductSchema = new Schema(
  {
    // ── Core ──────────────────────────────────────────────────────────
    name: {
      type:      String,
      required:  [true, "Product name is required"],
      trim:      true,
      maxlength: [200, "Product name cannot exceed 200 characters"],
    },
    slug: {
      type:     String,
      unique:   true,
      lowercase: true,
      trim:     true,
    },
    sku: {
      type:   String,
      unique: true,
      sparse: true,
      trim:   true,
    },
    description: {
      type:     String,
      required: [true, "Description is required"],
      trim:     true,
    },
    shortDescription: {
      type:      String,
      trim:      true,
      maxlength: [300, "Short description cannot exceed 300 characters"],
      default:   "",
    },

    // ── Pricing ───────────────────────────────────────────────────────
    price: {
      type:     Number,
      required: [true, "Price is required"],
      min:      [0, "Price cannot be negative"],
    },
    comparePrice: {
      type:    Number,
      min:     0,
      default: null,    // null means no strikethrough price shown
    },
    costPrice: {
      type:    Number,
      min:     0,
      select:  false,   // internal — hidden from public API
      default: 0,
    },
    taxRate: {
      type:    Number,
      default: 0,       // percentage, e.g. 18 for 18% GST
    },
    taxIncluded: {
      type:    Boolean,
      default: true,    // is tax already included in `price`?
    },

    // ── Media ─────────────────────────────────────────────────────────
    images: {
      type:     [String],
      default:  [],
      validate: {
        validator: (v) => v.length <= 10,
        message:   "A product can have at most 10 images",
      },
    },
    // The first image in `images` is the primary. This field stores a
    // Cloudinary public_id for each image so we can resize on the fly.
    imagePublicIds: { type: [String], default: [], select: false },

    // ── Taxonomy ──────────────────────────────────────────────────────
    category: {
      type:     String,
      required: [true, "Category is required"],
      trim:     true,
      enum: {
        values:  ["collars", "harnesses", "leashes", "beds", "bowls", "toys", "grooming", "apparel", "accessories", "other"],
        message: "{VALUE} is not a valid category",
      },
    },
    subcategory: { type: String, trim: true, default: "" },
    tags:        { type: [String], default: [] },
    brand:       { type: String, trim: true, default: "PAWPURE" },

    // ── Inventory ─────────────────────────────────────────────────────
    stock: {
      type:    Number,
      required: true,
      min:     [0, "Stock cannot be negative"],
      default: 0,
    },
    lowStockThreshold: { type: Number, default: 5 },   // triggers "low stock" badge
    trackInventory:    { type: Boolean, default: true },
    allowBackorder:    { type: Boolean, default: false },

    // ── Variants (e.g. size/colour matrix) ────────────────────────────
    hasVariants: { type: Boolean, default: false },
    variants:    { type: [VariantSchema], default: [] },

    // ── Attributes (flexible key-value product specs) ─────────────────
    // e.g. { material: "Leather", size: "Medium", color: "Brown" }
    attributes: { type: Map, of: String, default: {} },

    // ── Ratings & Reviews ─────────────────────────────────────────────
    rating:           { type: Number, default: 0,  min: 0, max: 5 },
    reviewCount:      { type: Number, default: 0,  min: 0 },
    ratingBreakdown:  {
      1: { type: Number, default: 0 },
      2: { type: Number, default: 0 },
      3: { type: Number, default: 0 },
      4: { type: Number, default: 0 },
      5: { type: Number, default: 0 },
    },

    // ── Shipping ──────────────────────────────────────────────────────
    dimensions:  { type: DimensionsSchema, default: () => ({}) },
    freeShipping:{ type: Boolean, default: false },
    shippingClass:{ type: String, default: "standard" }, // "standard", "bulky", "fragile"

    // ── Status & visibility ───────────────────────────────────────────
    status: {
      type:    String,
      enum:    ["active", "draft", "archived", "out_of_stock"],
      default: "active",
    },
    isActive:   { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false,},
    isNewArrival: { type: Boolean, default: true },          // auto-set on creation
    isBestSeller: { type: Boolean, default: false },
    publishedAt:  { type: Date, default: null },

    // ── SEO ───────────────────────────────────────────────────────────
    seo: { type: SeoSchema, default: () => ({}) },

    // ── Related products ──────────────────────────────────────────────
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: "Product" }],

    // ── Analytics ─────────────────────────────────────────────────────
    views:     { type: Number, default: 0 },
    purchases: { type: Number, default: 0 },
    wishlistCount: { type: Number, default: 0 },

    // ── Admin notes ───────────────────────────────────────────────────
    notes:     { type: String, default: "", select: false },
    sortOrder: { type: Number, default: 0 },  // manual sort weight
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

ProductSchema.virtual("isOnSale").get(function () {
  return !!(this.comparePrice && this.comparePrice > this.price);
});

ProductSchema.virtual("discountPercent").get(function () {
  if (!this.comparePrice || this.comparePrice <= this.price) return 0;
  return Math.round(((this.comparePrice - this.price) / this.comparePrice) * 100);
});

ProductSchema.virtual("isLowStock").get(function () {
  return this.stock > 0 && this.stock <= this.lowStockThreshold;
});

ProductSchema.virtual("isOutOfStock").get(function () {
  return this.stock === 0 && !this.allowBackorder;
});

ProductSchema.virtual("primaryImage").get(function () {
  return this.images?.[0] ?? null;
});

ProductSchema.virtual("reviews", {
  ref:          "Review",
  localField:   "_id",
  foreignField: "productId",
  justOne:      false,
});

// ─────────────────────────────────────────────────────────────────────────────
// Pre-save hooks
// ─────────────────────────────────────────────────────────────────────────────

ProductSchema.pre("save", async function (next) {
  // Auto-generate slug from name if not provided
  if (this.isNewArrival || this.isModified("name")) {
    if (!this.slug) {
      let baseSlug = slugify(this.name);
      let slug = baseSlug;
      let count = 1;

      // Ensure slug uniqueness
      while (await mongoose.models.Product?.findOne({ slug, _id: { $ne: this._id } })) {
        slug = `${baseSlug}-${count++}`;
      }
      this.slug = slug;
    }
  }

  // Auto-generate SKU if missing
  if (this.isNewArrival && !this.sku) {
    const prefix = this.category.slice(0, 3).toUpperCase();
    const suffix = Date.now().toString(36).toUpperCase().slice(-5);
    this.sku = `PP-${prefix}-${suffix}`;
  }

  // Mark as "new" for 30 days after creation
  if (this.isNew) {  // this.isNew here is Mongoose's built-in (doc is new) — keep as-is
  this.isNewArrival = this.isNewArrival ?? true;
  this.publishedAt = this.publishedAt ?? new Date();
}

  // Sync top-level stock with variants if variants are enabled
  if (this.hasVariants && this.variants.length > 0) {
    this.stock = this.variants.reduce((sum, v) => sum + v.stock, 0);
  }

  // Sync status with stock
  if (this.stock === 0 && !this.allowBackorder) {
    this.status = "out_of_stock";
  } else if (this.status === "out_of_stock" && this.stock > 0) {
    this.status = "active";
  }

  next();
});

// ─────────────────────────────────────────────────────────────────────────────
// Static methods
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Recalculate the rating average and breakdown from all reviews.
 * Called after a review is created or deleted.
 * @param {string} productId
 */
ProductSchema.statics.recalculateRating = async function (productId) {
  const Review = mongoose.model("Review");

  const result = await Review.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId), isApproved: true } },
    {
      $group: {
        _id:         "$productId",
        avgRating:   { $avg: "$rating" },
        count:       { $sum: 1 },
        rating1:     { $sum: { $cond: [{ $eq: ["$rating", 1] }, 1, 0] } },
        rating2:     { $sum: { $cond: [{ $eq: ["$rating", 2] }, 1, 0] } },
        rating3:     { $sum: { $cond: [{ $eq: ["$rating", 3] }, 1, 0] } },
        rating4:     { $sum: { $cond: [{ $eq: ["$rating", 4] }, 1, 0] } },
        rating5:     { $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] } },
      },
    },
  ]);

  if (result.length > 0) {
    const { avgRating, count, rating1, rating2, rating3, rating4, rating5 } = result[0];
    await this.findByIdAndUpdate(productId, {
      rating:          Math.round(avgRating * 10) / 10,
      reviewCount:     count,
      ratingBreakdown: { 1: rating1, 2: rating2, 3: rating3, 4: rating4, 5: rating5 },
    });
  } else {
    await this.findByIdAndUpdate(productId, {
      rating: 0, reviewCount: 0,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
  }
};

/**
 * Find active products by category with pagination.
 * @param {{ category?: string, page?: number, limit?: number, sort?: object }} opts
 */
ProductSchema.statics.findActive = function ({
  category,
  page  = 1,
  limit = 12,
  sort  = { createdAt: -1 },
} = {}) {
  const query = { isActive: true, status: { $ne: "archived" } };
  if (category) query.category = category;

  return this.find(query)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)
    .select("-costPrice -notes -imagePublicIds");
};

// ─────────────────────────────────────────────────────────────────────────────
// Indexes
// ─────────────────────────────────────────────────────────────────────────────

ProductSchema.index({ category: 1, isActive: 1 });
ProductSchema.index({ isFeatured: 1, isActive: 1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ rating: -1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ tags: 1 });
ProductSchema.index({ purchases: -1 });
ProductSchema.index(
  { name: "text", description: "text", tags: "text", shortDescription: "text" },
  { weights: { name: 10, tags: 5, shortDescription: 3, description: 1 }, name: "product_text_search" }
);

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

const Product = models.Product ?? model("Product", ProductSchema);
export default Product;
