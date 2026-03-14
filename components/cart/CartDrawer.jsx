"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { cn, formatPrice, calculateCartTotals } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";

/* ── Overlay backdrop ──────────────────────────────────────────────────── */
const Backdrop = ({ onClick }) => (
  <motion.div
    key="backdrop"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.25 }}
    className="fixed inset-0 bg-black/40 z-[1040] backdrop-blur-sm"
    onClick={onClick}
    aria-hidden="true"
  />
);

/* ── Cart line item ────────────────────────────────────────────────────── */
function CartItem({ item, onRemove, onUpdateQty }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.22 }}
      className="flex gap-4 py-4"
    >
      {/* Image */}
      <Link href={`/shop/${item.slug}`} className="shrink-0">
        <div className="w-20 h-20 rounded-xl overflow-hidden bg-brand-secondary border border-border">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.name}
              width={80}
              height={80}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">
              🐾
            </div>
          )}
        </div>
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link href={`/shop/${item.slug}`}>
          <p className="text-sm font-semibold text-brand-primary line-clamp-2 leading-snug hover:text-brand-accent transition-colors mb-1">
            {item.name}
          </p>
        </Link>
        <p className="text-sm font-bold text-brand-primary mb-2">
          {formatPrice(item.price)}
        </p>

        {/* Qty controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border overflow-hidden h-7">
            <button
              onClick={() => onUpdateQty(item._id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-brand-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus size={12} />
            </button>
            <span className="w-8 text-center text-xs font-semibold text-brand-primary">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQty(item._id, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-brand-secondary transition-colors"
              aria-label="Increase quantity"
            >
              <Plus size={12} />
            </button>
          </div>

          <span className="text-xs text-muted-foreground">
            = {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>

      {/* Remove */}
      <motion.button
        onClick={() => onRemove(item._id)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="self-start mt-1 text-gray-400 hover:text-destructive transition-colors p-1 rounded-md hover:bg-destructive/10"
        aria-label={`Remove ${item.name}`}
      >
        <Trash2 size={15} />
      </motion.button>
    </motion.div>
  );
}

/* ── Empty cart ────────────────────────────────────────────────────────── */
function EmptyCart({ onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center h-full py-16 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-full bg-brand-secondary flex items-center justify-center mb-4">
        <ShoppingBag size={32} className="text-muted-foreground" />
      </div>
      <h3 className="font-heading font-semibold text-brand-primary mb-2">
        Your cart is empty
      </h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-xs">
        Looks like you haven&apos;t added anything yet. Let&apos;s fix that!
      </p>
      <Button
        asChild
        className="btn-accent rounded-xl gap-2"
        onClick={onClose}
      >
        <Link href="/shop">
          Browse Products
          <ArrowRight size={15} />
        </Link>
      </Button>
    </motion.div>
  );
}

/* ── Main CartDrawer ───────────────────────────────────────────────────── */
export default function CartDrawer() {
  const items       = useCartStore((s) => s.items);
  const removeItem  = useCartStore((s) => s.removeItem);
  const updateQty   = useCartStore((s) => s.updateQuantity);
  const clearCart   = useCartStore((s) => s.clearCart);

  const isOpen        = useUIStore((s) => s.cartDrawerOpen);
  const closeCartDrawer = useUIStore((s) => s.closeCartDrawer);

  const { subtotal, shipping, total } = calculateCartTotals(items);
  const itemCount = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <Backdrop onClick={closeCartDrawer} />

          {/* ── Drawer panel ───────────────────────────────────────────── */}
          <motion.div
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-[1050] flex flex-col shadow-2xl"
            aria-label="Shopping cart"
            role="dialog"
            aria-modal="true"
          >
            {/* ── Header ─────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-brand-primary" />
                <h2 className="font-heading font-bold text-brand-primary text-lg">
                  My Cart
                </h2>
                {itemCount > 0 && (
                  <Badge className="bg-brand-accent text-white text-xs font-bold h-5 px-2 rounded-full">
                    {itemCount}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-xs text-muted-foreground hover:text-destructive transition-colors"
                  >
                    Clear all
                  </button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={closeCartDrawer}
                  className="h-8 w-8 rounded-full"
                  aria-label="Close cart"
                >
                  <X size={18} />
                </Button>
              </div>
            </div>

            {/* ── Body ───────────────────────────────────────────────── */}
            {items.length === 0 ? (
              <EmptyCart onClose={closeCartDrawer} />
            ) : (
              <>
                {/* Item list */}
                <ScrollArea className="flex-1 px-5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <div key={item._id}>
                        <CartItem
                          item={item}
                          onRemove={removeItem}
                          onUpdateQty={updateQty}
                        />
                        <Separator />
                      </div>
                    ))}
                  </AnimatePresence>

                  {/* Free shipping progress */}
                  {subtotal < 999 && (
                    <motion.div
                      layout
                      className="py-4"
                    >
                      <div className="bg-orange-50 border border-orange-100 rounded-xl p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Tag size={13} className="text-brand-accent" />
                          <p className="text-xs font-semibold text-gray-700">
                            Add{" "}
                            <span className="text-brand-accent">
                              {formatPrice(999 - subtotal)}
                            </span>{" "}
                            more for free shipping!
                          </p>
                        </div>
                        <div className="h-1.5 bg-orange-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min((subtotal / 999) * 100, 100)}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="h-full bg-brand-accent rounded-full"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                  {subtotal >= 999 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-4"
                    >
                      <div className="bg-green-50 border border-green-100 rounded-xl p-3 text-center text-xs font-semibold text-green-700">
                        🎉 You&apos;ve unlocked free shipping!
                      </div>
                    </motion.div>
                  )}
                </ScrollArea>

                {/* ── Footer ───────────────────────────────────────────── */}
                <div className="border-t border-border p-5 space-y-4">
                  {/* Totals */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                        {shipping === 0 ? "Free" : formatPrice(shipping)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-brand-primary text-base">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>

                  {/* Buttons */}
                  <Button
                    asChild
                    className="btn-accent w-full h-12 text-base font-semibold rounded-xl gap-2"
                    onClick={closeCartDrawer}
                  >
                    <Link href="/checkout">
                      Proceed to Checkout
                      <ArrowRight size={16} />
                    </Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    className="w-full h-10 text-sm rounded-xl"
                    onClick={closeCartDrawer}
                  >
                    <Link href="/cart">View Full Cart</Link>
                  </Button>

                  <p className="text-center text-[11px] text-muted-foreground">
                    Secure checkout · SSL encrypted · Easy returns
                  </p>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
