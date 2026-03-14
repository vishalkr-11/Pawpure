"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { CheckCircle, Package, Truck, MapPin, ShoppingBag, ArrowRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { formatPrice, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const STATUS_COLORS = {
  pending:    "bg-yellow-50 text-yellow-700 border-yellow-200",
  confirmed:  "bg-blue-50 text-blue-700 border-blue-200",
  processing: "bg-purple-50 text-purple-700 border-purple-200",
  shipped:    "bg-indigo-50 text-indigo-700 border-indigo-200",
  delivered:  "bg-green-50 text-green-700 border-green-200",
};

export default function OrderConfirmationClient({ order }) {
  const {
    orderNumber, status, items, customerInfo, shippingAddress,
    subtotal, shippingCost, tax, total, payment, createdAt, timeline,
  } = order;

  return (
    <div className="bg-brand-secondary min-h-screen py-10">
      <div className="container mx-auto max-w-3xl">
        {/* Success hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-2xl border border-border p-8 mb-6 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
            className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5"
          >
            <CheckCircle size={40} className="text-green-500" fill="currentColor" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <span className="text-3xl mb-3 block">🎉</span>
            <h1 className="font-heading font-bold text-2xl md:text-3xl text-brand-primary mb-2">
              Order Confirmed!
            </h1>
            <p className="text-gray-500 text-sm mb-4">
              Thank you, {customerInfo.name.split(" ")[0]}! Your order has been placed successfully.
            </p>
            <div className="inline-flex items-center gap-2 bg-brand-secondary border border-border rounded-xl px-4 py-2">
              <span className="text-xs text-muted-foreground">Order #</span>
              <span className="font-mono font-bold text-brand-primary">{orderNumber}</span>
              <Badge className={cn("text-[10px] border", STATUS_COLORS[status] ?? "bg-gray-50 text-gray-600 border-gray-200")}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
            </div>
          </motion.div>
        </motion.div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Items */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
            className="bg-white rounded-2xl border border-border p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <Package size={16} className="text-brand-accent" />
              <h3 className="font-heading font-semibold text-brand-primary text-sm">Your Items</h3>
            </div>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item._id} className="flex gap-3 items-center">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-brand-secondary shrink-0 relative">
                    {item.image
                      ? <Image src={item.image} alt={item.name} fill className="object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-xl">🐾</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-brand-primary line-clamp-1">{item.name}</p>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-xs font-bold text-brand-primary shrink-0">{formatPrice(item.subtotal)}</p>
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="space-y-1 text-xs text-gray-600">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className={shippingCost === 0 ? "text-green-600" : ""}>{shippingCost === 0 ? "Free" : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between font-bold text-brand-primary pt-1 text-sm">
                <span>Total Paid</span><span>{formatPrice(total)}</span>
              </div>
            </div>
          </motion.div>

          {/* Delivery info */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="bg-white rounded-2xl border border-border p-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={16} className="text-brand-accent" />
                <h3 className="font-heading font-semibold text-brand-primary text-sm">Delivery Address</h3>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {shippingAddress.fullName}<br />
                {shippingAddress.line1}{shippingAddress.line2 ? `, ${shippingAddress.line2}` : ""}<br />
                {shippingAddress.city}, {shippingAddress.state} – {shippingAddress.pincode}<br />
                📞 {shippingAddress.phone}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
              className="bg-white rounded-2xl border border-border p-5"
            >
              <div className="flex items-center gap-2 mb-3">
                <Truck size={16} className="text-brand-accent" />
                <h3 className="font-heading font-semibold text-brand-primary text-sm">What&apos;s Next?</h3>
              </div>
              <ul className="space-y-2 text-xs text-gray-600">
                <li className="flex gap-2"><span className="text-green-500 font-bold">✓</span> Order confirmed & payment captured</li>
                <li className="flex gap-2"><span className="text-brand-accent font-bold">→</span> We'll start preparing your order within 24 hrs</li>
                <li className="flex gap-2"><span className="text-brand-accent font-bold">→</span> Shipping confirmation with tracking sent to {customerInfo.email}</li>
                <li className="flex gap-2"><span className="text-brand-accent font-bold">→</span> Expected delivery: 3–5 business days</li>
              </ul>
            </motion.div>
          </div>
        </div>

        {/* Timeline */}
        {timeline?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="bg-white rounded-2xl border border-border p-5 mb-6"
          >
            <h3 className="font-heading font-semibold text-brand-primary text-sm mb-4">Order Timeline</h3>
            <div className="space-y-3">
              {[...timeline].reverse().map((event, i) => (
                <div key={i} className="flex gap-3 items-start text-xs">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-accent mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-brand-primary capitalize">{event.status.replace(/_/g, " ")}</p>
                    <p className="text-muted-foreground">{event.message}</p>
                    <p className="text-muted-foreground/60">{formatDate(event.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* CTA row */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Button asChild className="btn-accent rounded-xl gap-2">
            <Link href="/shop">
              <ShoppingBag size={15} /> Continue Shopping
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl gap-2">
            <Link href={`/orders`}>
              View All Orders <ArrowRight size={15} />
            </Link>
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
