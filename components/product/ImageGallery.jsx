"use client";

import Image from "next/image";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * ProductGallery
 *
 * @param {{ images: string[]; productName: string }} props
 */
export default function ProductGallery({ images = [], productName = "Product" }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = back
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const safeImages = images.length
    ? images
    : [null]; // at least one slot so the component renders

  const goTo = useCallback(
    (idx) => {
      const next = (idx + safeImages.length) % safeImages.length;
      setDirection(next > activeIdx ? 1 : -1);
      setActiveIdx(next);
    },
    [activeIdx, safeImages.length]
  );

  const handleMouseMove = (e) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  /* Framer Motion slide variants */
  const variants = {
    enter: (dir) => ({
      x: dir * 60,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
    },
    exit: (dir) => ({
      x: dir * -60,
      opacity: 0,
      transition: { duration: 0.2 },
    }),
  };

  const currentImage = safeImages[activeIdx];

  return (
    <div className="flex flex-col gap-4 select-none">
      {/* ── Main image ──────────────────────────────────────────────────── */}
      <div
        className={cn(
          "relative aspect-square rounded-2xl overflow-hidden bg-brand-secondary border border-border",
          zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
        )}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <AnimatePresence custom={direction} mode="popLayout">
          <motion.div
            key={activeIdx}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0"
          >
            {currentImage ? (
              <Image
                src={currentImage}
                alt={`${productName} — image ${activeIdx + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className={cn(
                  "object-cover transition-transform duration-200 ease-out",
                  zoomed && "scale-150"
                )}
                style={
                  zoomed
                    ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                    : {}
                }
                priority={activeIdx === 0}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
                <span className="text-[120px] select-none">🐾</span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Zoom hint */}
        {!zoomed && currentImage && (
          <div className="absolute bottom-3 right-3 bg-white/80 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1 text-[11px] text-gray-500 shadow-card pointer-events-none">
            <ZoomIn size={11} />
            Hover to zoom
          </div>
        )}

        {/* Arrow nav — only if multiple images */}
        {safeImages.length > 1 && (
          <>
            <button
              onClick={() => goTo(activeIdx - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-full shadow-card flex items-center justify-center text-gray-700 hover:text-brand-primary transition-all z-10"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => goTo(activeIdx + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-full shadow-card flex items-center justify-center text-gray-700 hover:text-brand-primary transition-all z-10"
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* Dot indicators */}
        {safeImages.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
            {safeImages.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={cn(
                  "rounded-full transition-all duration-200",
                  i === activeIdx
                    ? "w-5 h-1.5 bg-brand-accent"
                    : "w-1.5 h-1.5 bg-white/60 hover:bg-white"
                )}
                aria-label={`Go to image ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Thumbnail strip ─────────────────────────────────────────────── */}
      {safeImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {safeImages.map((img, i) => (
            <motion.button
              key={i}
              onClick={() => goTo(i)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className={cn(
                "relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all duration-200",
                i === activeIdx
                  ? "border-brand-accent shadow-accent"
                  : "border-transparent hover:border-gray-300"
              )}
              aria-label={`View image ${i + 1}`}
            >
              {img ? (
                <Image
                  src={img}
                  alt={`${productName} thumbnail ${i + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-brand-secondary flex items-center justify-center text-xl">
                  🐾
                </div>
              )}

              {/* Active overlay */}
              {i === activeIdx && (
                <div className="absolute inset-0 bg-brand-accent/10" />
              )}
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
