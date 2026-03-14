"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const CATEGORIES = [
  { label: "Collars",   slug: "collars",   emoji: "🏷️", bg: "bg-amber-50",   border: "border-amber-100" },
  { label: "Harnesses", slug: "harnesses", emoji: "🦺", bg: "bg-blue-50",    border: "border-blue-100" },
  { label: "Leashes",   slug: "leashes",   emoji: "🪢", bg: "bg-green-50",   border: "border-green-100" },
  { label: "Beds",      slug: "beds",      emoji: "🛏️", bg: "bg-purple-50",  border: "border-purple-100" },
  { label: "Bowls",     slug: "bowls",     emoji: "🍜", bg: "bg-orange-50",  border: "border-orange-100" },
];

export default function CategoryGrid() {
  return (
    <section className="section-sm bg-brand-secondary">
      <div className="container mx-auto">
        <div className="text-center mb-10">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-heading font-bold text-brand-primary"
          >
            Shop by Category
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-gray-500 text-sm mt-2"
          >
            Everything your dog needs, organised for you.
          </motion.p>
        </div>

        <div className="grid grid-cols-2 xs:grid-cols-3 md:grid-cols-5 gap-4">
          {CATEGORIES.map((cat, i) => (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ delay: i * 0.07, duration: 0.4 }}
              whileHover={{ y: -4 }}
            >
              <Link
                href={`/shop?category=${cat.slug}`}
                className={`flex flex-col items-center gap-3 p-5 rounded-2xl border ${cat.bg} ${cat.border} hover:shadow-card-md transition-all duration-200 group`}
              >
                <span className="text-4xl">{cat.emoji}</span>
                <div className="text-center">
                  <p className="font-heading font-semibold text-sm text-brand-primary">
                    {cat.label}
                  </p>
                </div>
                <ArrowRight
                  size={13}
                  className="text-brand-accent opacity-0 group-hover:opacity-100 transition-opacity -mt-1"
                />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
