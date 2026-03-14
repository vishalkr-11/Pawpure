import connectDB from "@/lib/db";
import Review from "@/models/Review";
import { getSessionFromRequest, requireAdmin } from "@/lib/session";
import {
  withErrorHandler,
  apiSuccess,
  api400,
  api403,
  api404,
} from "@/lib/apiHelpers";
import mongoose from "mongoose";
import { z } from "zod";

const patchSchema = z.discriminatedUnion("action", [
  // Moderation — admin only
  z.object({ action: z.literal("approve") }),
  z.object({ action: z.literal("reject") }),
  z.object({ action: z.literal("flag"), reason: z.string().trim().max(200).optional().default("") }),

  // Admin reply
  z.object({
    action: z.literal("reply"),
    body:   z.string().trim().min(1).max(1000),
  }),

  // Helpfulness voting — any user
  z.object({
    action: z.literal("vote"),
    vote:   z.enum(["helpful", "not_helpful"]),
  }),
]);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/reviews/[id]
// ─────────────────────────────────────────────────────────────────────────────
export const GET = withErrorHandler(async (req, { params }) => {
  const { id } = params;
  if (!mongoose.Types.ObjectId.isValid(id)) return api400("Invalid review ID");

  await connectDB();

  const session = getSessionFromRequest(req);
  const isAdmin = session && ["admin", "superadmin"].includes(session.role);

  const select = isAdmin
    ? "-ipAddress -userAgent"
    : "-authorEmail -ipAddress -userAgent -helpfulVoters -notHelpfulVoters";

  const review = await Review.findById(id).select(select).lean();
  if (!review)            return api404("Review not found");
  if (!review.isApproved && !isAdmin) return api404("Review not found");

  return apiSuccess(review, "Review retrieved");
});

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /api/reviews/[id]
// Supports: approve, reject, flag, reply (admin) + vote (any authenticated user)
// ─────────────────────────────────────────────────────────────────────────────
export const PATCH = withErrorHandler(async (req, { params }) => {
  const { id }  = params;
  if (!mongoose.Types.ObjectId.isValid(id)) return api400("Invalid review ID");

  const session = getSessionFromRequest(req);
  const body    = await req.json();
  const data    = patchSchema.parse(body);

  await connectDB();

  const review = await Review.findById(id);
  if (!review) return api404("Review not found");

  const isAdmin = session && ["admin", "superadmin"].includes(session.role);

  // ── APPROVE ────────────────────────────────────────────────────────
  if (data.action === "approve") {
    if (!isAdmin) return api403("Admin access required");
    await review.approve(session.userId);
    return apiSuccess({ _id: review._id, isApproved: true }, "Review approved");
  }

  // ── REJECT ─────────────────────────────────────────────────────────
  if (data.action === "reject") {
    if (!isAdmin) return api403("Admin access required");
    await review.reject();
    return apiSuccess({ _id: review._id, isApproved: false }, "Review rejected");
  }

  // ── FLAG ───────────────────────────────────────────────────────────
  if (data.action === "flag") {
    if (!isAdmin) return api403("Admin access required");
    review.isFlagged  = true;
    review.flagReason = data.reason;
    await review.save();
    return apiSuccess({ _id: review._id, isFlagged: true }, "Review flagged");
  }

  // ── REPLY ──────────────────────────────────────────────────────────
  if (data.action === "reply") {
    if (!isAdmin) return api403("Admin access required");
    review.replies.push({
      authorId:   session.userId,
      authorName: "PAWPURE Team",
      body:       data.body,
      isOfficial: true,
    });
    await review.save();
    return apiSuccess(review.replies, "Reply added");
  }

  // ── VOTE ───────────────────────────────────────────────────────────
  if (data.action === "vote") {
    if (!session) return api403("You must be logged in to vote");

    review.vote(session.userId, data.vote);
    await review.save();

    return apiSuccess(
      { helpfulVotes: review.helpfulVotes, notHelpfulVotes: review.notHelpfulVotes },
      "Vote recorded"
    );
  }

  return api400("Unknown action");
});

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/reviews/[id]
// Admin or the original author can delete.
// ─────────────────────────────────────────────────────────────────────────────
export const DELETE = withErrorHandler(async (req, { params }) => {
  const { id }  = params;
  if (!mongoose.Types.ObjectId.isValid(id)) return api400("Invalid review ID");

  const session = getSessionFromRequest(req);
  if (!session) return api403("Authentication required");

  await connectDB();

  const review = await Review.findById(id).select("userId productId");
  if (!review) return api404("Review not found");

  const isAdmin  = ["admin", "superadmin"].includes(session.role);
  const isAuthor = review.userId?.toString() === session.userId;

  if (!isAdmin && !isAuthor) return api403("You cannot delete this review");

  await Review.findByIdAndDelete(id);
  // Post-delete hook fires automatically to recalculate product rating

  return apiSuccess({ _id: id }, "Review deleted");
});
