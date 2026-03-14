"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import ProductGrid from "@/components/shop/ProductGrid";

export function RelatedProducts({ products = [], category = "" }) {
  if (!products.length) return null;
  return (
    <div className="mt-16 pt-10 border-t border-border">
      <div className="flex items-end justify-between mb-8">
        <div>
          <span className="text-xs font-semibold text-brand-accent uppercase tracking-widest block mb-1">You may also like</span>
          <h2 className="font-heading font-bold text-2xl text-brand-primary capitalize">{category} picks</h2>
        </div>
        <Link href={`/shop?category=${category}`} className="text-sm text-brand-accent hover:underline flex items-center gap-1">
          View all <ChevronRight size={14} />
        </Link>
      </div>
      <ProductGrid products={products} columns={4} />
    </div>
  );
}

export default RelatedProducts;
