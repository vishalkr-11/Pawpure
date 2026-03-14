"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag, Heart, Share2, Star, Truck, RotateCcw,
  ShieldCheck, Minus, Plus, Check, ChevronDown, ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge }  from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn, formatPrice, discountPercent } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useUIStore }  from "@/store/uiStore";

export default function ProductInfo({ product }) {
  const [qty, setQty]         = useState(1);
  const [wished, setWished]   = useState(false);
  const [added, setAdded]     = useState(false);
  const [expanded, setExpanded] = useState(null);

  const addItem        = useCartStore((s) => s.addItem);
  const openCartDrawer = useUIStore((s)   => s.openCartDrawer);

  const {
    _id, name, price, comparePrice, description, shortDescription,
    rating, reviewCount, stock, category, attributes, isFeatured,
    isNew, isBestSeller, freeShipping,
  } = product;

  const discount     = discountPercent(comparePrice, price);
  const isOutOfStock = stock === 0;
  const isLowStock   = stock > 0 && stock <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem({ _id, name, slug: product.slug, price, image: product.images?.[0] }, qty);
    setAdded(true);
    setTimeout(() => { setAdded(false); openCartDrawer(); }, 600);
  };

  const attributeEntries = attributes ? Object.entries(attributes) : [];

  const ACCORDIONS = [
    {
      id: "desc",
      title: "Product Description",
      content: description,
    },
    {
      id: "shipping",
      title: "Shipping & Delivery",
      content: "Free shipping on orders above ₹999. Standard delivery 3–5 business days. Express delivery available at checkout. Ships from Kolkata within 24–48 hours.",
    },
    {
      id: "returns",
      title: "Returns & Warranty",
      content: "30-day hassle-free returns on all products. Item must be unused and in original packaging. Full refund processed within 5–7 business days. 6-month warranty against manufacturing defects.",
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        {isFeatured   && <Badge className="bg-brand-primary text-white text-[10px] px-2">Featured</Badge>}
        {isNew        && <Badge className="bg-blue-600 text-white text-[10px] px-2">New</Badge>}
        {isBestSeller && <Badge className="bg-green-600 text-white text-[10px] px-2">Best Seller</Badge>}
        {isLowStock   && <Badge variant="destructive" className="text-[10px] px-2">Only {stock} left</Badge>}
        {isOutOfStock && <Badge variant="secondary" className="text-[10px] px-2 text-gray-500">Out of Stock</Badge>}
      </div>

      {/* Name */}
      <h1 className="font-heading font-bold text-brand-primary text-2xl md:text-3xl leading-tight mb-3">
        {name}
      </h1>

      {/* Rating */}
      {reviewCount > 0 && (
        <div className="flex items-center gap-2 mb-4">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={14} className={cn(i < Math.round(rating) ? "text-brand-accent fill-brand-accent" : "text-gray-200 fill-gray-200")} />
            ))}
          </div>
          <span className="text-sm font-semibold text-brand-primary">{rating}</span>
          <a href="#reviews" className="text-sm text-muted-foreground hover:text-brand-primary transition-colors">
            ({reviewCount} reviews)
          </a>
        </div>
      )}

      {/* Short description */}
      {shortDescription && (
        <p className="text-gray-600 text-sm leading-relaxed mb-5">{shortDescription}</p>
      )}

      <Separator className="mb-5" />

      {/* Price */}
      <div className="flex items-end gap-3 mb-6">
        <span className="font-heading font-bold text-3xl text-brand-primary">
          {formatPrice(price)}
        </span>
        {comparePrice && comparePrice > price && (
          <>
            <span className="text-lg text-muted-foreground line-through mb-0.5">
              {formatPrice(comparePrice)}
            </span>
            <Badge className="bg-brand-accent text-white font-bold mb-0.5">
              {discount}% OFF
            </Badge>
          </>
        )}
      </div>

      {/* Attributes */}
      {attributeEntries.length > 0 && (
        <div className="bg-brand-secondary rounded-xl p-4 mb-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {attributeEntries.map(([key, value]) => (
              <div key={key} className="flex items-start gap-2 text-sm">
                <span className="text-muted-foreground capitalize whitespace-nowrap">{key}:</span>
                <span className="font-medium text-brand-primary">{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quantity + Add to cart */}
      <div className="flex flex-col xs:flex-row gap-3 mb-5">
        {/* Qty */}
        <div className="flex items-center border border-border rounded-xl overflow-hidden h-12 w-fit">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="w-11 h-full flex items-center justify-center text-gray-500 hover:bg-brand-secondary disabled:opacity-30 transition-colors"
          >
            <Minus size={15} />
          </button>
          <span className="w-10 text-center font-semibold text-brand-primary">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(stock, q + 1))}
            disabled={qty >= stock}
            className="w-11 h-full flex items-center justify-center text-gray-500 hover:bg-brand-secondary disabled:opacity-30 transition-colors"
          >
            <Plus size={15} />
          </button>
        </div>

        {/* Add to cart */}
        <motion.button
          onClick={handleAddToCart}
          disabled={isOutOfStock || added}
          whileTap={!isOutOfStock ? { scale: 0.97 } : {}}
          className={cn(
            "flex-1 h-12 rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-all duration-200",
            added
              ? "bg-green-500 text-white"
              : isOutOfStock
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "btn-accent"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span key="check" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="flex items-center gap-2">
                <Check size={18} /> Added to Cart!
              </motion.span>
            ) : (
              <motion.span key="add" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="flex items-center gap-2">
                <ShoppingBag size={18} />
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Wishlist */}
        <motion.button
          onClick={() => setWished((v) => !v)}
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          className={cn(
            "w-12 h-12 rounded-xl border flex items-center justify-center transition-colors",
            wished ? "bg-red-50 border-red-200 text-red-500" : "border-border text-gray-400 hover:text-red-400"
          )}
        >
          <Heart size={18} fill={wished ? "currentColor" : "none"} />
        </motion.button>
      </div>

      {/* Trust icons */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mb-6">
        <span className="flex items-center gap-1.5"><Truck size={13} className="text-brand-accent" />
          {freeShipping ? "Free shipping" : "Free over ₹999"}
        </span>
        <span className="flex items-center gap-1.5"><RotateCcw size={13} className="text-brand-accent" />30-day returns</span>
        <span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-brand-accent" />Secure payment</span>
      </div>

      <Separator className="mb-4" />

      {/* Accordions */}
      <div className="space-y-2">
        {ACCORDIONS.map((acc) => (
          <div key={acc.id} className="border border-border rounded-xl overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === acc.id ? null : acc.id)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-brand-primary hover:bg-brand-secondary transition-colors"
            >
              {acc.title}
              {expanded === acc.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            <AnimatePresence initial={false}>
              {expanded === acc.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">{acc.content}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
