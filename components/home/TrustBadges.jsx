"use client";

import { motion } from "framer-motion";
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Award,
  CreditCard,
  Leaf,
  Package,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BADGES = [
  {
    icon: Truck,
    title: "Free Shipping",
    subtitle: "On orders above ₹999",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    subtitle: "30-day hassle-free returns",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    subtitle: "SSL encrypted checkout",
    color: "text-brand-accent",
    bg: "bg-orange-50",
  },
  {
    icon: Award,
    title: "Premium Quality",
    subtitle: "Vet-approved materials",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    subtitle: "Always here to help",
    color: "text-pink-600",
    bg: "bg-pink-50",
  },
  {
    icon: Leaf,
    title: "Eco Friendly",
    subtitle: "Sustainable packaging",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
];

/* Compact horizontal version for the top of shop/product pages */
const BADGES_COMPACT = [
  { icon: Truck,       text: "Free shipping on ₹999+" },
  { icon: RotateCcw,   text: "30-day returns" },
  { icon: ShieldCheck, text: "Secure checkout" },
  { icon: CreditCard,  text: "EMI available" },
];

/* ── Badge card ────────────────────────────────────────────────────────── */
function BadgeCard({ badge, index }) {
  const { icon: Icon, title, subtitle, color, bg } = badge;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="flex flex-col items-center text-center gap-3 p-5 bg-white rounded-2xl border border-border shadow-card hover:shadow-card-md transition-shadow duration-200"
    >
      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center", bg)}>
        <Icon size={20} className={color} strokeWidth={1.8} />
      </div>
      <div>
        <p className="font-heading font-semibold text-brand-primary text-sm leading-tight mb-0.5">
          {title}
        </p>
        <p className="text-xs text-muted-foreground leading-snug">{subtitle}</p>
      </div>
    </motion.div>
  );
}

/**
 * TrustBadges
 *
 * @param {{ variant?: "grid" | "strip" | "compact" }} props
 *
 * - "grid"    → 3×2 card grid (homepage section)
 * - "strip"   → horizontal scroll strip (page headers)
 * - "compact" → minimal 4-item inline bar
 */
export default function TrustBadges({ variant = "grid" }) {
  /* ── Compact inline bar ─────────────────────────────────────────────── */
  if (variant === "compact") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        {BADGES_COMPACT.map(({ icon: Icon, text }, i) => (
          <motion.div
            key={text}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Icon size={13} className="text-brand-accent shrink-0" />
            <span>{text}</span>
          </motion.div>
        ))}
      </div>
    );
  }

  /* ── Horizontal scrollable strip ───────────────────────────────────── */
  if (variant === "strip") {
    return (
      <div className="bg-brand-secondary border-y border-border py-4 overflow-hidden">
        <div className="container mx-auto">
          <div className="flex items-center gap-8 overflow-x-auto scrollbar-hide">
            {BADGES.map(({ icon: Icon, title, color, bg }, i) => (
              <div
                key={title}
                className="flex items-center gap-2.5 shrink-0"
              >
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", bg)}>
                  <Icon size={15} className={color} />
                </div>
                <span className="text-xs font-semibold text-brand-primary whitespace-nowrap">
                  {title}
                </span>
                {i < BADGES.length - 1 && (
                  <div className="w-px h-5 bg-border ml-4 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ── Full grid (default) ────────────────────────────────────────────── */
  return (
    <section className="section-sm bg-brand-secondary">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="font-heading font-bold text-brand-primary"
          >
            Why Choose PAWPURE?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-gray-500 mt-2 text-sm"
          >
            Every purchase comes backed by our promise to you and your pup.
          </motion.p>
        </div>

        {/* Badge cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {BADGES.map((badge, i) => (
            <BadgeCard key={badge.title} badge={badge} index={i} />
          ))}
        </div>

        {/* Bottom strip */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground"
        >
          <div className="flex items-center gap-1.5">
            <Package size={13} className="text-brand-accent" />
            <span>Ships from Kolkata in 24–48 hours</span>
          </div>
          <div className="w-px h-4 bg-border hidden sm:block" />
          <div className="flex items-center gap-1.5">
            <CreditCard size={13} className="text-brand-accent" />
            <span>All major cards · UPI · COD available</span>
          </div>
          <div className="w-px h-4 bg-border hidden sm:block" />
          <div className="flex items-center gap-1.5">
            <Leaf size={13} className="text-brand-accent" />
            <span>Plastic-free packaging</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
