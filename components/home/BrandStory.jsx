"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, Award, Leaf, Users } from "lucide-react";

const STATS = [
  { icon: Users,  value: "12,000+", label: "Happy dog parents" },
  { icon: Award,  value: "4.9 ★",   label: "Average rating" },
  { icon: Leaf,   value: "100%",    label: "Eco packaging" },
  { icon: Heart,  value: "5 yrs",   label: "Of craftsmanship" },
];

export default function BrandStory() {
  return (
    <section className="section bg-brand-primary text-white relative overflow-hidden">
      {/* Background decoration */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-brand-accent/8 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "radial-gradient(circle,#fff 1px,transparent 1px)", backgroundSize: "28px 28px" }}
        />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="text-xs font-semibold text-brand-accent uppercase tracking-widest block mb-4">
              Our Story
            </span>
            <h2 className="font-heading font-bold text-white mb-5">
              Born from a love of dogs and good design.
            </h2>
            <p className="text-gray-400 leading-relaxed mb-4">
              PAWPURE was founded in Kolkata by two dog owners who were frustrated with pet products
              that looked cheap or broke too quickly. We set out to create accessories that combine
              thoughtful design, premium materials, and a fair price — because your dog deserves the best.
            </p>
            <p className="text-gray-400 leading-relaxed mb-8">
              Every product is tested by our in-house pack of enthusiastic (and demanding) dogs before
              it reaches yours. We&apos;re committed to sustainable packaging and ethical sourcing from
              suppliers who share our values.
            </p>
            <Button asChild className="btn-accent rounded-xl px-6">
              <Link href="/about">Meet the Team</Link>
            </Button>
          </motion.div>

          {/* Stats grid */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 gap-5"
          >
            {STATS.map(({ icon: Icon, value, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="bg-white/5 border border-white/10 rounded-2xl p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-accent/20 flex items-center justify-center mb-3">
                  <Icon size={18} className="text-brand-accent" />
                </div>
                <p className="font-heading font-bold text-2xl text-white mb-1">{value}</p>
                <p className="text-xs text-gray-500">{label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
