"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  ChevronDown,
  Heart,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";

const NAV_LINKS = [
  { label: "Shop",  href: "/shop" },
  { label: "About", href: "/about" },
  {
    label: "Help",
    href: "#",
    children: [
      { label: "FAQ",             href: "/faq" },
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Return Policy",   href: "/return-policy" },
      { label: "Contact Us",      href: "/contact" },
    ],
  },
];

const ANNOUNCEMENT = "🐾 Free shipping on orders above ₹999 — Use code PAWPURE10 for 10% off";

export default function Navbar() {
  const pathname              = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const dropdownRef = useRef(null);

  const totalItems    = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const openCartDrawer = useUIStore((s) => s.openCartDrawer);

  /* ── Scroll shadow ─────────────────────────────────────────────────── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ── Close mobile on route change ──────────────────────────────────── */
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  /* ── Close dropdown on outside click ───────────────────────────────── */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── Lock body scroll when mobile menu open ─────────────────────────── */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <>
      {/* ── Announcement Bar ────────────────────────────────────────────── */}
      <AnimatePresence>
        {announcementVisible && (
          <motion.div
            initial={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-brand-primary text-white text-xs sm:text-sm text-center py-2 px-10 relative"
          >
            <span>{ANNOUNCEMENT}</span>
            <button
              onClick={() => setAnnouncementVisible(false)}
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Close announcement"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Navbar ─────────────────────────────────────────────────── */}
      <header
        className={cn(
          "sticky top-0 z-[1030] w-full bg-white transition-all duration-300",
          scrolled && "shadow-card-md border-b border-border"
        )}
      >
        <div className="container mx-auto">
          <div className="flex items-center justify-between h-16 md:h-18">

            {/* ── Logo ──────────────────────────────────────────────────── */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2"
              >
                {/* Text logo — replace with <Image> if you have an SVG */}
                <span className="font-heading font-bold text-2xl tracking-tight text-brand-primary">
                  PAW<span className="text-brand-accent">PURE</span>
                </span>
                <span className="hidden sm:block text-lg">🐾</span>
              </motion.div>
            </Link>

            {/* ── Desktop Nav ───────────────────────────────────────────── */}
            <nav
              ref={dropdownRef}
              className="hidden md:flex items-center gap-1"
            >
              {NAV_LINKS.map((link) =>
                link.children ? (
                  /* Dropdown */
                  <div key={link.label} className="relative">
                    <button
                      onClick={() =>
                        setOpenDropdown(
                          openDropdown === link.label ? null : link.label
                        )
                      }
                      className={cn(
                        "flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200",
                        "text-gray-700 hover:text-brand-primary hover:bg-brand-light"
                      )}
                    >
                      {link.label}
                      <motion.span
                        animate={{ rotate: openDropdown === link.label ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown size={14} />
                      </motion.span>
                    </button>

                    <AnimatePresence>
                      {openDropdown === link.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.97 }}
                          transition={{ duration: 0.18 }}
                          className="absolute top-full left-0 mt-1 w-48 bg-white rounded-xl shadow-card-xl border border-border overflow-hidden z-50"
                        >
                          {link.children.map((child) => (
                            <Link
                              key={child.label}
                              href={child.href}
                              className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-brand-light hover:text-brand-primary transition-colors"
                            >
                              {child.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  /* Regular link */
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      "px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200",
                      pathname === link.href
                        ? "text-brand-primary bg-brand-light font-semibold"
                        : "text-gray-700 hover:text-brand-primary hover:bg-brand-light"
                    )}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>

            {/* ── Actions ───────────────────────────────────────────────── */}
            <div className="flex items-center gap-1">
              {/* Search — desktop */}
              <Link href="/shop">
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden md:flex text-gray-600 hover:text-brand-primary"
                  aria-label="Search products"
                >
                  <Search size={20} />
                </Button>
              </Link>

              {/* Wishlist — desktop */}
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:flex text-gray-600 hover:text-brand-primary"
                aria-label="Wishlist"
              >
                <Heart size={20} />
              </Button>

              {/* Cart */}
              <motion.button
                onClick={openCartDrawer}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-2 rounded-md text-gray-600 hover:text-brand-primary hover:bg-brand-light transition-colors"
                aria-label={`Cart, ${totalItems} items`}
              >
                <ShoppingBag size={22} />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-brand-accent text-white text-[10px] font-bold rounded-full px-1"
                    >
                      {totalItems > 99 ? "99+" : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile menu toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-gray-700"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {mobileOpen ? (
                    <motion.span
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <X size={22} />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="open"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Menu size={22} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu ───────────────────────────────────────────────── */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="md:hidden overflow-hidden border-t border-border bg-white"
            >
              <nav className="container mx-auto py-4 flex flex-col gap-1">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    {link.children ? (
                      <>
                        <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-2">
                          {link.label}
                        </p>
                        {link.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className="block px-5 py-2.5 text-sm text-gray-700 hover:text-brand-primary hover:bg-brand-light rounded-md transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </>
                    ) : (
                      <Link
                        href={link.href}
                        className={cn(
                          "block px-3 py-3 text-base font-medium rounded-md transition-colors",
                          pathname === link.href
                            ? "text-brand-primary bg-brand-light"
                            : "text-gray-800 hover:text-brand-primary hover:bg-brand-light"
                        )}
                      >
                        {link.label}
                      </Link>
                    )}
                  </motion.div>
                ))}

                <div className="border-t border-border mt-3 pt-3 flex items-center gap-2 px-3 text-sm text-muted-foreground">
                  <Phone size={14} />
                  <span>+91 98765 43210</span>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
