"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Heart,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const FOOTER_LINKS = {
  Shop: [
    { label: "All Products",     href: "/shop" },
    { label: "Collars & Leashes",href: "/shop?category=collars" },
    { label: "Harnesses",        href: "/shop?category=harnesses" },
    { label: "Beds & Cushions",  href: "/shop?category=beds" },
    { label: "Bowls & Feeders",  href: "/shop?category=bowls" },
  ],
  Company: [
    { label: "About Us",  href: "/about" },
    { label: "Contact",   href: "/contact" },
    { label: "Blog",      href: "/blog" },
    { label: "Careers",   href: "/careers" },
    { label: "Press Kit", href: "/press" },
  ],
  Support: [
    { label: "FAQ",             href: "/faq" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Return Policy",   href: "/return-policy" },
    { label: "Privacy Policy",  href: "/privacy-policy" },
    { label: "Track Order",     href: "/track" },
  ],
};

const SOCIALS = [
  { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
  { Icon: Facebook,  href: "https://facebook.com",  label: "Facebook" },
  { Icon: Twitter,   href: "https://twitter.com",   label: "Twitter" },
  { Icon: Youtube,   href: "https://youtube.com",   label: "YouTube" },
];

const PAYMENT_ICONS = ["Visa", "Mastercard", "UPI", "Paytm", "RazorPay"];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <footer className="bg-brand-primary text-white">
      {/* ── Top strip ─────────────────────────────────────────────────── */}
      <div className="border-b border-white/10">
        <div className="container mx-auto py-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Brand tagline */}
          <div>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-2">
              PAW<span className="text-brand-accent">PURE</span>
            </h2>
            <p className="text-gray-400 text-sm max-w-sm leading-relaxed">
              Premium accessories crafted for the dogs who deserve nothing but
              the best. Because happy paws make happy homes.
            </p>
            {/* Socials */}
            <div className="flex items-center gap-3 mt-5">
              {SOCIALS.map(({ Icon, href, label }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  whileHover={{ scale: 1.15, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-brand-accent flex items-center justify-center transition-colors duration-200"
                >
                  <Icon size={16} />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Mini newsletter */}
          <div>
            <p className="text-sm font-semibold mb-1 text-gray-200">
              Join 12,000+ dog parents
            </p>
            <p className="text-xs text-gray-400 mb-3">
              Get exclusive deals, care tips &amp; new arrivals in your inbox.
            </p>
            {submitted ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-brand-accent text-sm font-medium flex items-center gap-2"
              >
                <Heart size={14} fill="currentColor" />
                Thanks! You&apos;re on the list.
              </motion.p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500 focus:border-brand-accent focus:ring-brand-accent/20 h-10"
                />
                <Button
                  type="submit"
                  className="bg-brand-accent hover:bg-brand-accent/90 text-white h-10 px-4 shrink-0"
                  aria-label="Subscribe"
                >
                  <ArrowRight size={16} />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ── Link columns ──────────────────────────────────────────────── */}
      <div className="container mx-auto py-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {/* Contact info */}
        <div>
          <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider mb-4">
            Get in Touch
          </h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 shrink-0 text-brand-accent" />
              <span>12 Park Street, Kolkata, WB 700016</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={14} className="shrink-0 text-brand-accent" />
              <a href="tel:+919876543210" className="hover:text-white transition-colors">
                +91 98765 43210
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={14} className="shrink-0 text-brand-accent" />
              <a href="mailto:hello@pawpure.com" className="hover:text-white transition-colors">
                hello@pawpure.com
              </a>
            </li>
          </ul>
        </div>

        {/* Link groups */}
        {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
          <div key={heading}>
            <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wider mb-4">
              {heading}
            </h3>
            <ul className="space-y-2.5">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-gray-400 hover:text-white hover:translate-x-0.5 transition-all duration-150 inline-block"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <Separator className="bg-white/10" />

      {/* ── Bottom bar ────────────────────────────────────────────────── */}
      <div className="container mx-auto py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} PAWPURE. All rights reserved. Made with{" "}
          <Heart size={10} className="inline text-brand-accent fill-current" /> in
          India.
        </p>

        {/* Payment icons (text badges as placeholders) */}
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {PAYMENT_ICONS.map((name) => (
            <span
              key={name}
              className="text-[10px] font-semibold text-gray-500 border border-white/10 rounded px-2 py-0.5 bg-white/5"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
