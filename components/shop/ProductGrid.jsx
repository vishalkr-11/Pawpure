"use client";

import { motion } from "framer-motion";
import ProductCard from "@/components/shop/ProductCard";
import { cn } from "@/lib/utils";
import { PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

/* ── Skeleton card ─────────────────────────────────────────────────────── */
function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-border shadow-card">
      <div className="aspect-product bg-gray-100 animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-100 rounded animate-pulse w-3/4" />
        <div className="h-3 bg-gray-100 rounded animate-pulse w-1/2" />
        <div className="flex items-center justify-between mt-2">
          <div className="h-5 bg-gray-100 rounded animate-pulse w-16" />
          <div className="w-9 h-9 rounded-xl bg-gray-100 animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/* ── Empty state ───────────────────────────────────────────────────────── */
function EmptyState({ message = "No products found.", showCTA = true }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="col-span-full flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="w-20 h-20 rounded-full bg-brand-secondary flex items-center justify-center mb-5">
        <PackageOpen size={32} className="text-muted-foreground" />
      </div>
      <h3 className="font-heading font-semibold text-lg text-brand-primary mb-2">
        {message}
      </h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">
        Try adjusting your filters or search terms to find what you&apos;re
        looking for.
      </p>
      {showCTA && (
        <Button asChild variant="outline" className="rounded-xl">
          <Link href="/shop">View All Products</Link>
        </Button>
      )}
    </motion.div>
  );
}

/* ── Stagger container variant ─────────────────────────────────────────── */
const gridContainer = {
  hidden: {},
  show:   {
    transition: { staggerChildren: 0.07 },
  },
};

/**
 * ProductGrid
 *
 * @param {{
 *   products: any[];
 *   loading?: boolean;
 *   skeletonCount?: number;
 *   columns?: 2 | 3 | 4;
 *   emptyMessage?: string;
 *   className?: string;
 * }} props
 */
export default function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  columns = 4,
  emptyMessage = "No products found.",
  className,
}) {
  const gridClass = cn(
    "grid gap-5 md:gap-6",
    {
      "grid-cols-1 xs:grid-cols-2 lg:grid-cols-2": columns === 2,
      "grid-cols-1 xs:grid-cols-2 lg:grid-cols-3": columns === 3,
      "grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4": columns === 4,
    },
    className
  );

  /* Loading skeleton */
  if (loading) {
    return (
      <div className={gridClass}>
        {[...Array(skeletonCount)].map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  /* Empty state */
  if (!products.length) {
    return (
      <div className={gridClass}>
        <EmptyState message={emptyMessage} />
      </div>
    );
  }

  return (
    <motion.div
      variants={gridContainer}
      initial="hidden"
      animate="show"
      className={gridClass}
    >
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </motion.div>
  );
}
