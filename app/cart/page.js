"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag, Trash2, Plus, Minus, ArrowRight,
  ArrowLeft, Tag, X, Loader2,
} from "lucide-react";
import { useState } from "react";
import { Button }    from "@/components/ui/button";
import { Input }     from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge }     from "@/components/ui/badge";
import { cn, formatPrice, calculateCartTotals } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import axiosInstance    from "@/lib/axios";

export default function CartPage() {
  const items       = useCartStore((s) => s.items);
  const removeItem  = useCartStore((s) => s.removeItem);
  const updateQty   = useCartStore((s) => s.updateQuantity);
  const clearCart   = useCartStore((s) => s.clearCart);

  const [couponInput, setCouponInput]   = useState("");
  const [couponApplied, setCouponApplied] = useState(null);
  const [couponError, setCouponError]   = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const { subtotal, shipping, discount, total } = calculateCartTotals(items);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true); setCouponError("");
    try {
      await axiosInstance.post("/cart", { action: "apply_coupon", code: couponInput.toUpperCase() });
      setCouponApplied(couponInput.toUpperCase());
    } catch (e) {
      setCouponError(e.message ?? "Invalid coupon code");
    } finally {
      setCouponLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto py-20 text-center">
        <div className="w-24 h-24 rounded-full bg-brand-secondary flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={40} className="text-muted-foreground" />
        </div>
        <h1 className="font-heading font-bold text-2xl text-brand-primary mb-3">Your cart is empty</h1>
        <p className="text-gray-500 text-sm mb-8 max-w-xs mx-auto">
          Looks like you haven't added anything yet. Let's fix that!
        </p>
        <Button asChild className="btn-accent rounded-xl gap-2">
          <Link href="/shop">
            <ArrowLeft size={16} />
            Browse Products
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-brand-secondary min-h-screen">
      <div className="container mx-auto py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-brand-primary">
            Shopping Cart
            <Badge className="ml-3 bg-brand-accent text-white">
              {items.reduce((n, i) => n + i.quantity, 0)} items
            </Badge>
          </h1>
          <button onClick={clearCart} className="text-xs text-muted-foreground hover:text-destructive transition-colors">
            Clear all
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Item list */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.22 }}
                  className="bg-white rounded-2xl border border-border p-4 md:p-5 flex gap-4"
                >
                  {/* Image */}
                  <Link href={`/shop/${item.slug}`} className="shrink-0">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-brand-secondary border border-border">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} width={96} height={96} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl">🐾</div>
                      )}
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link href={`/shop/${item.slug}`}>
                      <h3 className="font-semibold text-brand-primary text-sm md:text-base line-clamp-2 hover:text-brand-accent transition-colors mb-1">
                        {item.name}
                      </h3>
                    </Link>
                    <p className="font-bold text-brand-primary mb-3">{formatPrice(item.price)}</p>

                    <div className="flex items-center justify-between flex-wrap gap-3">
                      {/* Qty controls */}
                      <div className="flex items-center border border-border rounded-lg overflow-hidden h-8">
                        <button onClick={() => updateQty(item._id, item.quantity - 1)} disabled={item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-brand-secondary disabled:opacity-30 transition-colors">
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-brand-primary">{item.quantity}</span>
                        <button onClick={() => updateQty(item._id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-brand-secondary transition-colors">
                          <Plus size={12} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-brand-primary">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                        <button onClick={() => removeItem(item._id)}
                          className="text-gray-400 hover:text-destructive transition-colors p-1">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <Button asChild variant="ghost" className="gap-2 text-sm">
              <Link href="/shop">
                <ArrowLeft size={15} />
                Continue Shopping
              </Link>
            </Button>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-border p-6 sticky top-24">
              <h2 className="font-heading font-bold text-brand-primary text-lg mb-5">Order Summary</h2>

              {/* Coupon */}
              <div className="mb-5">
                <label className="text-xs font-semibold text-muted-foreground mb-2 block">Coupon Code</label>
                {couponApplied ? (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-lg px-3 py-2">
                    <Tag size={13} className="text-green-600" />
                    <span className="text-sm text-green-700 font-semibold flex-1">{couponApplied} applied!</span>
                    <button onClick={() => { setCouponApplied(null); setCouponInput(""); }}>
                      <X size={13} className="text-green-600" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      value={couponInput}
                      onChange={(e) => { setCouponInput(e.target.value); setCouponError(""); }}
                      placeholder="Enter code"
                      className="h-9 rounded-lg text-sm uppercase"
                    />
                    <Button onClick={handleApplyCoupon} disabled={couponLoading} variant="outline" size="sm" className="rounded-lg shrink-0">
                      {couponLoading ? <Loader2 size={13} className="animate-spin" /> : "Apply"}
                    </Button>
                  </div>
                )}
                {couponError && <p className="text-destructive text-xs mt-1">{couponError}</p>}
              </div>

              <Separator className="mb-4" />

              {/* Totals */}
              <div className="space-y-2.5 text-sm mb-5">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>
                    {shipping === 0 ? "Free 🎉" : formatPrice(shipping)}
                  </span>
                </div>
                {couponApplied && discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({couponApplied})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-brand-primary text-base pt-1">
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>

              {subtotal < 999 && (
                <div className="bg-orange-50 rounded-lg p-3 mb-5">
                  <p className="text-xs text-gray-700">
                    Add <span className="font-bold text-brand-accent">{formatPrice(999 - subtotal)}</span> more for free shipping!
                  </p>
                  <div className="h-1.5 bg-orange-100 rounded-full mt-2 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((subtotal / 999) * 100, 100)}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full bg-brand-accent rounded-full"
                    />
                  </div>
                </div>
              )}

              <Button asChild className="btn-accent w-full h-12 rounded-xl font-semibold text-base gap-2">
                <Link href="/checkout">
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </Link>
              </Button>

              <p className="text-center text-[11px] text-muted-foreground mt-4">
                Secure checkout · SSL encrypted · Easy returns
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
