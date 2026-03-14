"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Heart, Star, Eye, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatPrice, discountPercent } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";

/**
 * ProductCard
 *
 * @param {{ product: import('@/models/Product').ProductDoc }} props
 */
export default function ProductCard({ product }) {
  const [wished, setWished]   = useState(false);
  const [added, setAdded]     = useState(false);
  const [hovered, setHovered] = useState(false);

  const addItem       = useCartStore((s) => s.addItem);
  const openCartDrawer = useUIStore((s)  => s.openCartDrawer);

  const {
  _id, name, slug, price, comparePrice,
  images = [], rating = 0, reviewCount = 0,
  stock = 0, isFeatured, isNewArrival,
} = product;

  const primaryImage  = images[0] || null;
  const secondaryImage = images[1] || null;
  const discount       = discountPercent(comparePrice, price);
  const isOutOfStock   = stock === 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addItem({ _id, name, slug, price, image: primaryImage }, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    // Optionally open drawer
    // openCartDrawer();
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWished((v) => !v);
  };

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group relative bg-white rounded-2xl overflow-hidden border border-border shadow-card hover:shadow-card-lg transition-shadow duration-300"
    >
      {/* ── Image container ───────────────────────────────────────────── */}
      <Link href={`/shop/${slug}`} className="block relative aspect-product overflow-hidden bg-brand-secondary">
        {/* Primary image */}
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-all duration-500",
              secondaryImage && hovered ? "opacity-0" : "opacity-100",
              !isOutOfStock && "group-hover:scale-105"
            )}
            priority={isFeatured}
          />
        ) : (
          /* Placeholder */
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
            <span className="text-6xl select-none">🐾</span>
          </div>
        )}

        {/* Secondary / hover image */}
        {secondaryImage && (
          <Image
            src={secondaryImage}
            alt={`${name} — alternate view`}
            fill
            sizes="(max-width: 640px) 100vw, 25vw"
            className={cn(
              "object-cover absolute inset-0 transition-opacity duration-500",
              hovered ? "opacity-100" : "opacity-0"
            )}
          />
        )}

        {/* Out of stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-xs font-semibold text-gray-500 bg-white px-3 py-1 rounded-full border border-border">
              Out of Stock
            </span>
          </div>
        )}

        {/* ── Badges (top-left) ──────────────────────────────────────── */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {discount > 0 && (
            <Badge className="bg-brand-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
              -{discount}%
            </Badge>
          )}
          {isFeatured && (
            <Badge variant="secondary" className="text-[10px] font-semibold px-2 py-0.5 rounded-md border-0 bg-brand-primary text-white">
              Featured
            </Badge>
          )}
          {stock > 0 && stock <= 5 && (
            <Badge variant="destructive" className="text-[10px] font-semibold px-2 py-0.5 rounded-md">
              Only {stock} left
            </Badge>
          )}
        </div>

        {/* ── Wishlist button (top-right) ─────────────────────────────── */}
        <motion.button
          onClick={handleWishlist}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className={cn(
            "absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-card",
            wished
              ? "bg-red-500 text-white"
              : "bg-white/90 text-gray-500 hover:text-red-500"
          )}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={14} fill={wished ? "currentColor" : "none"} />
        </motion.button>

        {/* ── Quick view overlay (center) ─────────────────────────────── */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="absolute inset-x-0 bottom-0 pb-4 flex justify-center z-10"
            >
              <Link
                href={`/shop/${slug}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1.5 bg-white/95 text-brand-primary text-xs font-semibold px-4 py-2 rounded-full shadow-card-md hover:bg-white transition-colors"
              >
                <Eye size={13} /> Quick View
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </Link>

      {/* ── Card body ─────────────────────────────────────────────────── */}
      <div className="p-4">
        {/* Name */}
        <Link href={`/shop/${slug}`}>
          <h3 className="font-heading font-semibold text-brand-primary text-sm leading-snug mb-1 line-clamp-2 hover:text-brand-accent transition-colors">
            {name}
          </h3>
        </Link>

        {/* Rating */}
        {reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={11}
                  className={cn(
                    i < Math.round(rating)
                      ? "text-brand-accent fill-brand-accent"
                      : "text-gray-200 fill-gray-200"
                  )}
                />
              ))}
            </div>
            <span className="text-[11px] text-muted-foreground">
              ({reviewCount})
            </span>
          </div>
        )}

        {/* Price row + Add to cart */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-bold text-brand-primary text-base">
              {formatPrice(price)}
            </span>
            {comparePrice && comparePrice > price && (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(comparePrice)}
              </span>
            )}
          </div>

          <motion.button
            onClick={handleAddToCart}
            disabled={isOutOfStock || added}
            whileHover={!isOutOfStock && !added ? { scale: 1.07 } : {}}
            whileTap={!isOutOfStock && !added ? { scale: 0.93 } : {}}
            className={cn(
              "w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 shrink-0",
              added
                ? "bg-green-500 text-white"
                : isOutOfStock
                ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                : "bg-brand-primary text-white hover:bg-brand-accent"
            )}
            aria-label="Add to cart"
          >
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Check size={15} />
                </motion.span>
              ) : (
                <motion.span
                  key="bag"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <ShoppingBag size={15} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
