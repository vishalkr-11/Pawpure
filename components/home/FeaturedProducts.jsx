"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button }    from "@/components/ui/button";
import ProductGrid   from "@/components/shop/ProductGrid";

export default function FeaturedProducts({
  products   = [],
  heading    = "Best Sellers",
  subheading = "The products your dog's friends are already wearing.",
  viewAllHref = "/shop",
}) {
  return (
    <section className="section bg-white">
      <div className="container mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <motion.span
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-xs font-semibold text-brand-accent uppercase tracking-widest block mb-2"
            >
              Curated for You
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="font-heading font-bold text-brand-primary"
            >
              {heading}
            </motion.h2>
            {subheading && (
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-gray-500 text-sm mt-1"
              >
                {subheading}
              </motion.p>
            )}
          </div>
          <Button asChild variant="ghost" className="gap-1 group shrink-0 self-start sm:self-auto">
            <Link href={viewAllHref}>
              View all
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        <ProductGrid products={products} columns={4} />
      </div>
    </section>
  );
}
