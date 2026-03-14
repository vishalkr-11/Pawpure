"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingBag, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ── Animation variants ────────────────────────────────────────────────── */
const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const fadeIn = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.7 } },
};

const floatA = {
  initial: { y: 0 },
  animate: {
    y: [-8, 8, -8],
    transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
  },
};

const floatB = {
  initial: { y: 0 },
  animate: {
    y: [6, -6, 6],
    transition: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 },
  },
};

/* ── Social proof data ─────────────────────────────────────────────────── */
const AVATARS = [
  { bg: "bg-orange-200", initials: "RP" },
  { bg: "bg-blue-200",   initials: "SK" },
  { bg: "bg-green-200",  initials: "AT" },
  { bg: "bg-purple-200", initials: "NM" },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-brand-secondary min-h-[90vh] flex items-center">
      {/* ── Decorative background shapes ───────────────────────────────── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      >
        {/* Large warm blob */}
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-brand-accent/8 blur-3xl" />
        {/* Small accent circle */}
        <div className="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-brand-accent/5 blur-2xl" />
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: "radial-gradient(circle, #111827 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="container mx-auto relative z-10 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* ── Left: Copy ──────────────────────────────────────────────── */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-xl"
          >
            {/* Badge pill */}
            <motion.div variants={fadeUp}>
              <Badge
                variant="secondary"
                className="mb-5 px-4 py-1.5 text-xs font-semibold tracking-wide border border-brand-accent/30 bg-brand-accent/10 text-brand-accent rounded-full"
              >
                🐾 Premium Dog Accessories
              </Badge>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={fadeUp}
              className="font-heading font-bold text-brand-primary leading-[1.12] mb-6"
            >
              Gear Your Dog
              <br />
              <span className="relative inline-block">
                Deserves
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.7, duration: 0.6, ease: "easeOut" }}
                  style={{ originX: 0 }}
                  className="absolute -bottom-1 left-0 w-full h-1 bg-brand-accent rounded-full"
                />
              </span>
              <span className="text-brand-accent">.</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              variants={fadeUp}
              className="text-gray-600 text-lg leading-relaxed mb-8 max-w-md"
            >
              Thoughtfully designed collars, harnesses, beds &amp; more — built
              for comfort, style, and the adventures you share with your pup.
            </motion.p>

            {/* CTA row */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col xs:flex-row items-start xs:items-center gap-3 mb-10"
            >
              <Button
                asChild
                size="lg"
                className="btn-accent h-12 px-7 text-base font-semibold gap-2 rounded-xl"
              >
                <Link href="/shop">
                  <ShoppingBag size={18} />
                  Shop Collection
                </Link>
              </Button>

              <Button
                asChild
                variant="ghost"
                size="lg"
                className="h-12 px-5 text-base font-medium text-brand-primary hover:bg-brand-light gap-1 group"
              >
                <Link href="/about">
                  Our Story
                  <ArrowRight
                    size={16}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </Button>
            </motion.div>

            {/* Social proof */}
            <motion.div variants={fadeUp} className="flex items-center gap-4">
              {/* Avatar stack */}
              <div className="flex -space-x-2">
                {AVATARS.map(({ bg, initials }) => (
                  <div
                    key={initials}
                    className={`w-8 h-8 rounded-full ${bg} border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-700`}
                  >
                    {initials}
                  </div>
                ))}
              </div>
              {/* Stars + count */}
              <div>
                <div className="flex items-center gap-1 mb-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={12}
                      className="text-brand-accent fill-brand-accent"
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  <span className="font-semibold text-gray-700">4.9/5</span> from 2,300+ happy pup parents
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right: Visuals ──────────────────────────────────────────── */}
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="show"
            className="relative flex items-center justify-center lg:justify-end"
          >
            {/* Main hero image placeholder */}
            <div className="relative w-full max-w-md aspect-square">
              {/* Main image container */}
              <motion.div
                variants={floatA}
                initial="initial"
                animate="animate"
                className="relative w-full h-full rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100 shadow-card-xl"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-9xl select-none">🐕</span>
                </div>
                {/* Overlay accent strip */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-accent" />
              </motion.div>

              {/* Floating product card — top left */}
              <motion.div
                variants={floatB}
                initial="initial"
                animate="animate"
                className="absolute -left-8 top-8 bg-white rounded-2xl shadow-card-xl p-4 w-44 border border-border"
              >
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center mb-2 text-xl">
                  🦮
                </div>
                <p className="text-xs font-semibold text-brand-primary mb-0.5 line-clamp-1">
                  Adventure Harness
                </p>
                <p className="text-sm font-bold text-brand-accent">₹1,299</p>
                <div className="flex items-center gap-1 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={10} className="text-brand-accent fill-brand-accent" />
                  ))}
                  <span className="text-[10px] text-gray-500 ml-0.5">(128)</span>
                </div>
              </motion.div>

              {/* Floating badge — bottom right */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.9, duration: 0.4 }}
                className="absolute -right-4 bottom-10 bg-brand-accent text-white rounded-2xl shadow-accent px-4 py-3"
              >
                <p className="text-xs font-bold">Free Shipping</p>
                <p className="text-[10px] opacity-80">on orders ₹999+</p>
              </motion.div>

              {/* Floating tag — top right */}
              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.1, duration: 0.4 }}
                className="absolute -right-3 top-16 bg-white rounded-xl shadow-card-md p-2.5 border border-border"
              >
                <span className="text-2xl">⭐</span>
                <p className="text-[10px] font-semibold text-center text-gray-700 mt-0.5">
                  Top Rated
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom wave SVG ──────────────────────────────────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
          preserveAspectRatio="none"
        >
          <path
            d="M0 56L60 49C120 42 240 28 360 21C480 14 600 14 720 17.5C840 21 960 28 1080 31.5C1200 35 1320 35 1380 35L1440 35V56H1380C1320 56 1200 56 1080 56C960 56 840 56 720 56C600 56 480 56 360 56C240 56 120 56 60 56H0Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}
