"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ThumbsUp, CheckCircle, Loader2, PenLine } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input }  from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatDate, timeAgo } from "@/lib/utils";
import { createReviewSchema } from "@/validators";
import axiosInstance from "@/lib/axios";

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map((n) => (
        <button
          key={n} type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(n)}
          className="p-0.5"
        >
          <Star size={22} className={cn(
            "transition-colors",
            n <= (hovered || value) ? "text-brand-accent fill-brand-accent" : "text-gray-200 fill-gray-200"
          )} />
        </button>
      ))}
    </div>
  );
}

function RatingBar({ star, count, total }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-4 text-right text-gray-600">{star}</span>
      <Star size={10} className="text-brand-accent fill-brand-accent shrink-0" />
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-full bg-brand-accent rounded-full"
        />
      </div>
      <span className="w-7 text-gray-500">{pct}%</span>
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="py-5 border-b border-border last:border-0"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand-secondary flex items-center justify-center text-xs font-bold text-brand-primary shrink-0">
            {review.authorName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-primary leading-tight">{review.authorName}</p>
            <p className="text-xs text-muted-foreground">
              {review.authorLocation && <>{review.authorLocation} · </>}
              {timeAgo(review.createdAt)}
            </p>
          </div>
        </div>
        {review.isVerifiedPurchase && (
          <span className="flex items-center gap-1 text-[11px] text-green-600 font-semibold bg-green-50 border border-green-100 rounded-full px-2 py-0.5 shrink-0">
            <CheckCircle size={10} fill="currentColor" /> Verified
          </span>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={12} className={cn(i < review.rating ? "text-brand-accent fill-brand-accent" : "text-gray-200 fill-gray-200")} />
            ))}
          </div>
          {review.title && <p className="text-sm font-semibold text-brand-primary">{review.title}</p>}
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">{review.body}</p>
        {review.petName && (
          <p className="text-xs text-muted-foreground mt-2">🐾 {review.petName}{review.petBreed ? ` (${review.petBreed})` : ""}</p>
        )}
      </div>
    </motion.div>
  );
}

export default function ReviewSection({ productId, reviews: initial = [], total, rating, reviewCount, ratingBreakdown = {} }) {
  const [reviews, setReviews]       = useState(initial);
  const [showForm, setShowForm]     = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState("");

  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm({
    resolver: zodResolver(createReviewSchema.omit({ images: true })),
    defaultValues: { productId, rating: 0 },
  });

  const ratingVal = watch("rating");

  const onSubmit = async (data) => {
    setSubmitting(true); setError("");
    try {
      const res = await axiosInstance.post("/reviews", { ...data, productId });
      setReviews((prev) => [res.data.data, ...prev]);
      setSubmitted(true);
      reset();
      setShowForm(false);
    } catch (e) {
      setError(e.message ?? "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="reviews" className="scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Rating summary */}
        <div className="lg:col-span-1">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-5">Customer Reviews</h2>
          <div className="flex items-end gap-3 mb-4">
            <span className="font-heading font-bold text-5xl text-brand-primary">{rating || 0}</span>
            <div className="mb-1">
              <div className="flex mb-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={cn(i < Math.round(rating) ? "text-brand-accent fill-brand-accent" : "text-gray-200 fill-gray-200")} />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{reviewCount} reviews</p>
            </div>
          </div>

          <div className="space-y-1.5 mb-6">
            {[5,4,3,2,1].map((star) => (
              <RatingBar key={star} star={star} count={ratingBreakdown[star] ?? 0} total={reviewCount} />
            ))}
          </div>

          {submitted ? (
            <div className="bg-green-50 border border-green-100 rounded-xl p-4 text-center">
              <CheckCircle size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm font-semibold text-green-700">Review submitted!</p>
              <p className="text-xs text-green-600 mt-1">It will appear after moderation.</p>
            </div>
          ) : (
            <Button
              onClick={() => setShowForm((v) => !v)}
              variant={showForm ? "secondary" : "default"}
              className={cn("w-full rounded-xl gap-2", !showForm && "btn-accent")}
            >
              <PenLine size={15} />
              {showForm ? "Cancel" : "Write a Review"}
            </Button>
          )}
        </div>

        {/* Review list + form */}
        <div className="lg:col-span-2">
          {/* Submit form */}
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <form onSubmit={handleSubmit(onSubmit)} className="bg-brand-secondary rounded-2xl p-5 mb-6 space-y-4">
                  <h3 className="font-heading font-semibold text-brand-primary">Share your experience</h3>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-2 block">Your Rating *</label>
                    <StarPicker value={ratingVal} onChange={(v) => setValue("rating", v)} />
                    {errors.rating && <p className="form-error">{errors.rating.message}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Input {...register("authorName")} placeholder="Your name *" className="rounded-lg" />
                      {errors.authorName && <p className="form-error">{errors.authorName.message}</p>}
                    </div>
                    <div>
                      <Input {...register("authorEmail")} type="email" placeholder="Email (private) *" className="rounded-lg" />
                      {errors.authorEmail && <p className="form-error">{errors.authorEmail.message}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input {...register("title")} placeholder="Review title" className="rounded-lg" />
                    <Input {...register("petName")} placeholder="Dog's name 🐾" className="rounded-lg" />
                    <Input {...register("petBreed")} placeholder="Breed (optional)" className="rounded-lg" />
                  </div>
                  <div>
                    <Textarea {...register("body")} placeholder="Tell us about your experience (min. 10 characters) *" rows={4} className="rounded-lg resize-none" />
                    {errors.body && <p className="form-error">{errors.body.message}</p>}
                  </div>
                  {error && <p className="text-destructive text-sm">{error}</p>}
                  <Button type="submit" disabled={submitting} className="btn-accent rounded-xl gap-2 w-full sm:w-auto">
                    {submitting && <Loader2 size={14} className="animate-spin" />}
                    Submit Review
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Review list */}
          {reviews.length > 0 ? (
            <div>
              {reviews.map((r) => <ReviewCard key={r._id} review={r} />)}
            </div>
          ) : (
            <div className="py-10 text-center text-muted-foreground text-sm">
              No reviews yet. Be the first to review this product!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
