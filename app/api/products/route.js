import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { productQuerySchema, createProductSchema } from "@/validators";
import { requireAdmin, getSessionFromRequest } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  apiCreated,
  parseQuery,
  paginationMeta,
} from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/products
// Public — list products with search, filters, sort, and pagination.
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req) => {
  const raw = parseQuery(req);
  const q   = productQuerySchema.parse(raw);

  await connectDB();

  // ── Build the Mongoose filter object ────────────────────────────────
  const filter = {};

  // Visibility: public users only see active, non-archived products
  const session  = getSessionFromRequest(req);
  const isAdmin  = session && ["admin", "superadmin"].includes(session.role);

  if (!isAdmin) {
    filter.isActive = true;
    filter.status   = { $ne: "archived" };
  } else if (q.status) {
    filter.status = q.status;
  }

  // Full-text search via MongoDB $text index
  if (q.search) {
    filter.$text = { $search: q.search };
  }

  if (q.category) filter.category = q.category;
  if (q.featured) filter.isFeatured = true;

  // Price range
  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.price = {};
    if (q.minPrice !== undefined) filter.price.$gte = q.minPrice;
    if (q.maxPrice !== undefined) filter.price.$lte = q.maxPrice;
  }

  // Min rating
  if (q.rating !== undefined) {
    filter.rating = { $gte: q.rating };
  }

  // In-stock filter
  if (q.inStock) {
    filter.stock = { $gt: 0 };
  }

  // ── Sort ─────────────────────────────────────────────────────────────
  const sortDir  = q.order === "asc" ? 1 : -1;
  const sortMap  = {
    price:     { price:     sortDir },
    rating:    { rating:    sortDir },
    createdAt: { createdAt: sortDir },
    name:      { name:      sortDir },
    purchases: { purchases: sortDir },
  };
  // When full-text searching, also factor in relevance score
  const sort = q.search
    ? { score: { $meta: "textScore" }, ...sortMap[q.sortBy] }
    : sortMap[q.sortBy];

  // ── Execute query with pagination ────────────────────────────────────
  const skip  = (q.page - 1) * q.limit;
  const select = isAdmin
    ? "-costPrice -notes -imagePublicIds"
    : "-costPrice -notes -imagePublicIds -adminNote";

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(q.limit)
      .select(select)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return apiSuccess(
    products,
    "Products retrieved",
    200,
    paginationMeta({ total, page: q.page, limit: q.limit })
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/products
// Admin only — create a new product.
// ─────────────────────────────────────────────────────────────────────────────
export const POST = withErrorHandler(async (req) => {
  requireAdmin(req);

  const body = await req.json();
  const data = createProductSchema.parse(body);

  await connectDB();

  const product = await Product.create(data);

  return apiCreated(product, "Product created successfully");
});
