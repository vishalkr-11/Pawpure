import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Review from "@/models/Review";
import { updateProductSchema } from "@/validators";
import { requireAdmin } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  api400,
  api404,
} from "@/lib/apiHelpers";
import mongoose from "mongoose";

// ─────────────────────────────────────────────────────────────────────────────
// Helper: find product by ObjectId OR slug
// ─────────────────────────────────────────────────────────────────────────────
async function findProduct(idOrSlug, { includeReviews = false } = {}) {
  await connectDB();

  const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
  const filter     = isObjectId ? { _id: idOrSlug } : { slug: idOrSlug };

  let query = Product.findOne(filter).select("-costPrice -notes -imagePublicIds");

  const product = await query.lean();
  if (!product) return null;

  if (includeReviews) {
    const { reviews, total } = await Review.getApprovedForProduct(product._id, {
      page: 1, limit: 10, sort: "-helpfulVotes",
    });
    return { ...product, reviews, reviewTotal: total };
  }

  return product;
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products/[id]
// Public — fetch a single product by _id or slug.
// Optionally includes first page of approved reviews.
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req, { params }) => {
  const { id } = params;
  const { searchParams } = new URL(req.url);
  const withReviews = searchParams.get("reviews") === "true";

  const product = await findProduct(id, { includeReviews: withReviews });
  if (!product) return api404("Product not found");

  // Increment view counter (fire-and-forget — don't block the response)
  Product.findByIdAndUpdate(product._id, { $inc: { views: 1 } }).exec();

  return apiSuccess(product, "Product retrieved");
});

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/products/[id]
// Admin only — full or partial update.
// ─────────────────────────────────────────────────────────────────────────────
export const PUT = withErrorHandler(async (req, { params }) => {
  requireAdmin(req);

  const { id } = params;
  if (!mongoose.Types.ObjectId.isValid(id)) return api400("Invalid product ID");

  const body = await req.json();
  const data = updateProductSchema.parse(body);

  await connectDB();

  const product = await Product.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).select("-costPrice -notes");

  if (!product) return api404("Product not found");

  return apiSuccess(product, "Product updated");
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/products/[id]
// Admin only — soft-delete by setting status to "archived".
// ─────────────────────────────────────────────────────────────────────────────
export const DELETE = withErrorHandler(async (req, { params }) => {
  requireAdmin(req);

  const { id } = params;
  if (!mongoose.Types.ObjectId.isValid(id)) return api400("Invalid product ID");

  await connectDB();

  const product = await Product.findByIdAndUpdate(
    id,
    { $set: { status: "archived", isActive: false } },
    { new: true }
  ).select("_id name status");

  if (!product) return api404("Product not found");

  return apiSuccess({ _id: product._id, name: product.name }, "Product archived");
});
