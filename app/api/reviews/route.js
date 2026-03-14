import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import { createReviewSchema, reviewQuerySchema } from "@/validators";
import { getSessionFromRequest } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  apiCreated,
  api400,
  api404,
  api409,
  parseQuery,
  paginationMeta,
} from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/reviews
// Public — list approved reviews.
// Query params: productId, sort, page, limit, verified, minRating
// Admin query param `approved=false` shows pending reviews.
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req) => {
  const raw     = parseQuery(req);
  const q       = reviewQuerySchema.parse(raw);
  const session = getSessionFromRequest(req);
  const isAdmin = session && ["admin", "superadmin"].includes(session.role);

  await connectDB();

  const filter = { isSpam: false };

  // Default: public sees only approved reviews
  if (!isAdmin) {
    filter.isApproved = true;
  } else {
    // Admin can filter by approval status
    if (q.approved !== undefined) filter.isApproved = q.approved;
  }

  if (q.productId)  filter.productId = q.productId;
  if (q.verified)   filter.isVerifiedPurchase = true;
  if (q.minRating)  filter.rating = { $gte: q.minRating };

  const skip = (q.page - 1) * q.limit;

  const select = isAdmin
    ? "-ipAddress -userAgent -helpfulVoters -notHelpfulVoters"
    : "-authorEmail -ipAddress -userAgent -helpfulVoters -notHelpfulVoters";

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort(q.sort)
      .skip(skip)
      .limit(q.limit)
      .select(select)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return apiSuccess(
    reviews,
    "Reviews retrieved",
    200,
    paginationMeta({ total, page: q.page, limit: q.limit })
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/reviews
// Public (authenticated or guest) — submit a new review.
// ─────────────────────────────────────────────────────────────────────────────
export const POST = withErrorHandler(async (req) => {
  const body    = await req.json();
  const data    = createReviewSchema.parse(body);
  const session = getSessionFromRequest(req);

  await connectDB();

  // ── 1. Validate product exists ────────────────────────────────────────
  const product = await Product.findById(data.productId)
    .select("_id name isActive status").lean();

  if (!product)          return api404("Product not found");
  if (!product.isActive) return api400("You cannot review an unavailable product");

  // ── 2. Prevent duplicate reviews from the same user ───────────────────
  if (session?.userId) {
    const alreadyReviewed = await Review.hasUserReviewed(session.userId, data.productId);
    if (alreadyReviewed) {
      return api409("You have already reviewed this product");
    }
  } else {
    // For guests, check by email + productId
    const existingByEmail = await Review.findOne({
      productId:   data.productId,
      authorEmail: data.authorEmail,
    }).select("_id").lean();

    if (existingByEmail) {
      return api409("A review from this email already exists for this product");
    }
  }

  // ── 3. Check for verified purchase ───────────────────────────────────
  let isVerifiedPurchase = false;
  let orderId            = null;

  if (session?.userId) {
    const foundOrderId = await Review.findVerifiedOrder(session.userId, data.productId);
    if (foundOrderId) {
      isVerifiedPurchase = true;
      orderId            = foundOrderId;
    }
  }

  // ── 4. Extract request metadata for spam detection ────────────────────
  const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const userAgent = req.headers.get("user-agent") ?? "";

  // ── 5. Create the review ──────────────────────────────────────────────
  const review = await Review.create({
    productId:          data.productId,
    userId:             session?.userId ?? null,
    authorName:         data.authorName,
    authorEmail:        data.authorEmail,
    authorLocation:     data.authorLocation,
    petName:            data.petName,
    petBreed:           data.petBreed,
    rating:             data.rating,
    title:              data.title,
    body:               data.body,
    subRatings:         data.subRatings,
    images:             data.images,
    isVerifiedPurchase,
    orderId,
    // Auto-approve verified purchase reviews; others go to moderation queue
    isApproved:         isVerifiedPurchase,
    approvedAt:         isVerifiedPurchase ? new Date() : null,
    source:             "website",
    ipAddress,
    userAgent,
  });

  const message = isVerifiedPurchase
    ? "Review submitted and published successfully"
    : "Review submitted and is awaiting moderation";

  // Return review without sensitive fields
  const safeReview = await Review.findById(review._id)
    .select("-authorEmail -ipAddress -userAgent -helpfulVoters -notHelpfulVoters")
    .lean();

  return apiCreated(safeReview, message);
});
