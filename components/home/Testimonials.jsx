"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Rohit Sharma",
    location: "Mumbai",
    pet: "Bruno (Golden Retriever)",
    avatar: "RS",
    avatarBg: "bg-yellow-200",
    rating: 5,
    title: "Best collar my dog has ever worn!",
    body:
      "Bruno absolutely loves his new leather collar from PAWPURE. The quality is incredible — it's been 6 months and it still looks brand new. Worth every rupee!",
    product: "Premium Leather Collar",
    verified: true,
  },
  {
    id: 2,
    name: "Priya Nair",
    location: "Bengaluru",
    pet: "Coco (Beagle)",
    avatar: "PN",
    avatarBg: "bg-pink-200",
    rating: 5,
    title: "The harness fits perfectly",
    body:
      "I was worried about sizing but the guide was spot on. Coco doesn't pull at all now and the padded chest piece means no rubbing. Extremely fast delivery too!",
    product: "Adventure Harness",
    verified: true,
  },
  {
    id: 3,
    name: "Arjun Mehta",
    location: "Delhi",
    pet: "Max (Labrador)",
    avatar: "AM",
    avatarBg: "bg-blue-200",
    rating: 5,
    title: "Orthopedic bed — game changer",
    body:
      "Max is 8 years old and was struggling to get comfortable at night. This bed has made such a difference. He sleeps through the night now. The cover washes beautifully.",
    product: "Orthopedic Memory Foam Bed",
    verified: true,
  },
  {
    id: 4,
    name: "Sneha Pillai",
    location: "Chennai",
    pet: "Latte (Shih Tzu)",
    avatar: "SP",
    avatarBg: "bg-purple-200",
    rating: 5,
    title: "So cute and practical!",
    body:
      "The ceramic bowl set is adorable and Latte loves mealtime now. The non-slip base is a lifesaver — she used to push her bowl all over the kitchen. Highly recommend.",
    product: "Ceramic Bowl Set",
    verified: true,
  },
  {
    id: 5,
    name: "Karan Desai",
    location: "Ahmedabad",
    pet: "Rocky (German Shepherd)",
    avatar: "KD",
    avatarBg: "bg-green-200",
    rating: 5,
    title: "Rope leash is incredibly strong",
    body:
      "Rocky is a powerful dog and has snapped two cheap leashes. The braided rope leash from PAWPURE feels like it could hold a truck. Comfort handle is a nice bonus.",
    product: "Braided Rope Leash",
    verified: true,
  },
  {
    id: 6,
    name: "Ananya Bose",
    location: "Kolkata",
    pet: "Biscuit (Poodle)",
    avatar: "AB",
    avatarBg: "bg-orange-200",
    rating: 5,
    title: "Packaging was gorgeous",
    body:
      "Ordered as a gift for my friend's new puppy. The packaging alone made it feel premium. The collar is perfectly sized and looks stunning. Will definitely order again.",
    product: "Premium Leather Collar",
    verified: true,
  },
];

/* ── Star row ──────────────────────────────────────────────────────────── */
function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={13}
          className={cn(
            i < rating
              ? "text-brand-accent fill-brand-accent"
              : "text-gray-200 fill-gray-200"
          )}
        />
      ))}
    </div>
  );
}

/* ── Single testimonial card ──────────────────────────────────────────── */
function TestimonialCard({ t, index }) {
  const ref     = useRef(null);
  const inView  = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white rounded-2xl border border-border shadow-card p-6 flex flex-col gap-4 h-full"
    >
      {/* Quote icon */}
      <Quote size={20} className="text-brand-accent/40 shrink-0" fill="currentColor" />

      {/* Rating */}
      <Stars rating={t.rating} />

      {/* Content */}
      <div className="flex-1">
        <h4 className="font-heading font-semibold text-brand-primary text-sm mb-2">
          {t.title}
        </h4>
        <p className="text-gray-600 text-sm leading-relaxed">
          &ldquo;{t.body}&rdquo;
        </p>
      </div>

      {/* Product tag */}
      <div className="text-[11px] text-brand-accent font-semibold bg-brand-accent/8 rounded-full px-3 py-1 self-start">
        {t.product}
      </div>

      {/* Author */}
      <div className="flex items-center gap-3 border-t border-border pt-4">
        <div
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-gray-700 border-2 border-white shadow-sm shrink-0",
            t.avatarBg
          )}
        >
          {t.avatar}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-primary leading-tight">
            {t.name}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {t.pet} · {t.location}
          </p>
        </div>
        {t.verified && (
          <span className="ml-auto text-[10px] font-semibold text-green-600 bg-green-50 border border-green-100 rounded-full px-2 py-0.5 shrink-0">
            ✓ Verified
          </span>
        )}
      </div>
    </motion.div>
  );
}

/* ── Section ───────────────────────────────────────────────────────────── */
export default function Testimonials() {
  const [page, setPage] = useState(0);
  const perPage = 3;
  const totalPages = Math.ceil(TESTIMONIALS.length / perPage);
  const visible = TESTIMONIALS.slice(page * perPage, page * perPage + perPage);

  return (
    <section className="section bg-brand-secondary">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="inline-block text-xs font-semibold text-brand-accent uppercase tracking-widest mb-3"
          >
            Happy Paw Parents
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="font-heading font-bold text-brand-primary"
          >
            Real Dogs. Real Reviews.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-500 mt-3 max-w-md mx-auto text-sm"
          >
            Over 2,300 verified reviews from dog parents across India.
          </motion.p>

          {/* Aggregate rating */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-2 mt-4"
          >
            <Stars rating={5} />
            <span className="text-sm font-bold text-brand-primary">4.9 / 5</span>
            <span className="text-sm text-muted-foreground">· 2,341 reviews</span>
          </motion.div>
        </div>

        {/* Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {visible.map((t, i) => (
              <TestimonialCard key={t.id} t={t} index={i} />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-3 mt-10">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="rounded-full h-9 w-9"
            aria-label="Previous reviews"
          >
            <ChevronLeft size={16} />
          </Button>

          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-200",
                i === page ? "bg-brand-accent w-5" : "bg-gray-300 hover:bg-gray-400"
              )}
              aria-label={`Page ${i + 1}`}
            />
          ))}

          <Button
            variant="outline"
            size="icon"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="rounded-full h-9 w-9"
            aria-label="Next reviews"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </section>
  );
}
