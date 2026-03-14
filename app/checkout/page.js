"use client";

import { useState, useEffect } from "react";
import { useRouter }  from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useForm }    from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronLeft, ShieldCheck,
  Loader2, CheckCircle, MapPin, CreditCard,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Button }    from "@/components/ui/button";
import { Input }     from "@/components/ui/input";
import { Label }     from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn, formatPrice, calculateCartTotals } from "@/lib/utils";
import { useCartStore }  from "@/store/cartStore";
import axiosInstance     from "@/lib/axios";
import { z } from "zod";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

const checkoutInfoSchema = z.object({
  fullName: z.string().trim().min(2),
  email:    z.string().email(),
  phone:    z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  line1:    z.string().trim().min(5),
  line2:    z.string().optional().default(""),
  city:     z.string().trim().min(2),
  state:    z.string().trim().min(2),
  pincode:  z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
});

const STEPS = [
  { id: "info",    label: "Shipping",  icon: MapPin },
  { id: "payment", label: "Payment",   icon: CreditCard },
];

// ── Order summary sidebar ──────────────────────────────────────────────────
function OrderSummary({ items }) {
  const { subtotal, shipping, total } = calculateCartTotals(items);
  return (
    <div className="bg-white rounded-2xl border border-border p-5">
      <h3 className="font-heading font-semibold text-brand-primary mb-4">Order Summary</h3>
      <div className="space-y-3 mb-4 max-h-56 overflow-y-auto scrollbar-hide">
        {items.map((item) => (
          <div key={item._id} className="flex gap-3 items-center">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-brand-secondary shrink-0 relative">
              {item.image
                ? <Image src={item.image} alt={item.name} fill className="object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-xl">🐾</div>}
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-accent text-white text-[9px] font-bold flex items-center justify-center">
                {item.quantity}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-brand-primary line-clamp-1">{item.name}</p>
              <p className="text-xs text-muted-foreground">{formatPrice(item.price)}</p>
            </div>
            <p className="text-xs font-bold text-brand-primary shrink-0">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
      </div>
      <Separator className="mb-3" />
      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span className={shipping === 0 ? "text-green-600" : ""}>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
        </div>
        <Separator className="my-2" />
        <div className="flex justify-between font-bold text-brand-primary">
          <span>Total</span><span>{formatPrice(total)}</span>
        </div>
      </div>
    </div>
  );
}

// ── Shipping form step ─────────────────────────────────────────────────────
function ShippingStep({ onNext }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutInfoSchema),
  });

  const field = (name, label, opts = {}) => (
    <div className={opts.full ? "col-span-2" : ""}>
      <Label className="text-xs font-semibold text-muted-foreground mb-1 block">{label}</Label>
      <Input
        {...register(name)}
        placeholder={opts.placeholder ?? ""}
        className={cn("rounded-xl h-11", errors[name] && "border-destructive")}
      />
      {errors[name] && <p className="form-error">{errors[name].message}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <h2 className="font-heading font-bold text-xl text-brand-primary mb-1">Shipping Information</h2>
      <p className="text-sm text-muted-foreground mb-4">Where should we send your order?</p>
      <div className="grid grid-cols-2 gap-4">
        {field("fullName", "Full Name *",  { full: true, placeholder: "Rohit Sharma" })}
        {field("email",    "Email *",      { placeholder: "rohit@email.com" })}
        {field("phone",    "Mobile *",     { placeholder: "9876543210" })}
        {field("line1",    "Address Line 1 *", { full: true, placeholder: "Flat / Building / Street" })}
        {field("line2",    "Address Line 2",   { full: true, placeholder: "Area / Landmark (optional)" })}
        {field("city",     "City *",       { placeholder: "Mumbai" })}
        {field("state",    "State *",      { placeholder: "Maharashtra" })}
        {field("pincode",  "Pincode *",    { placeholder: "400001" })}
      </div>
      <Button type="submit" className="btn-accent w-full h-12 rounded-xl font-semibold gap-2 mt-2">
        Continue to Payment
        <ChevronRight size={16} />
      </Button>
    </form>
  );
}

// ── Stripe payment step ────────────────────────────────────────────────────
function PaymentStep({ clientSecret, shippingInfo, items, onBack, onSuccess }) {
  const stripe   = useStripe();
  const elements = useElements();
  const router   = useRouter();
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState("");

  const clearCart = useCartStore((s) => s.clearCart);
  const { total } = calculateCartTotals(items);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true); setError("");

    const { error: stripeErr, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (stripeErr) {
      setError(stripeErr.message ?? "Payment failed. Please try again.");
      setLoading(false);
      return;
    }

    if (paymentIntent.status === "succeeded") {
      try {
        const orderRes = await axiosInstance.post("/orders", {
          items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
          shippingAddress: {
            fullName: shippingInfo.fullName,
            phone:    shippingInfo.phone,
            email:    shippingInfo.email,
            line1:    shippingInfo.line1,
            line2:    shippingInfo.line2 ?? "",
            city:     shippingInfo.city,
            state:    shippingInfo.state,
            pincode:  shippingInfo.pincode,
          },
          customerInfo: {
            name:  shippingInfo.fullName,
            email: shippingInfo.email,
            phone: shippingInfo.phone,
          },
          stripePaymentIntentId: paymentIntent.id,
        });

        clearCart();
        router.push(`/order-confirmation/${orderRes.data.data._id}`);
      } catch (err) {
        setError("Order creation failed. Your payment was captured — please contact support.");
        setLoading(false);
      }
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading font-bold text-xl text-brand-primary">Payment</h2>
        <span className="flex items-center gap-1 text-xs text-green-600 font-semibold">
          <ShieldCheck size={13} /> SSL Secured
        </span>
      </div>

      <div className="bg-brand-secondary rounded-xl p-4 text-sm text-gray-600">
        <p className="font-semibold text-brand-primary mb-1">Shipping to:</p>
        <p>{shippingInfo.fullName} · {shippingInfo.phone}</p>
        <p>{shippingInfo.line1}{shippingInfo.line2 ? `, ${shippingInfo.line2}` : ""}</p>
        <p>{shippingInfo.city}, {shippingInfo.state} – {shippingInfo.pincode}</p>
      </div>

      <div className="border border-border rounded-xl p-4">
        <PaymentElement />
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="rounded-xl gap-2 flex-1">
          <ChevronLeft size={15} /> Back
        </Button>
        <Button type="submit" disabled={loading || !stripe} className="btn-accent rounded-xl gap-2 flex-1 h-12 font-semibold">
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Pay {formatPrice(total)}
        </Button>
      </div>

      <p className="text-center text-[11px] text-muted-foreground">
        By completing your purchase you agree to our Terms of Service and Return Policy.
      </p>
    </form>
  );
}

// ── Main checkout page ─────────────────────────────────────────────────────
export default function CheckoutPage() {
  const items        = useCartStore((s) => s.items);
  const router       = useRouter();
  const [step, setStep]               = useState("info");
  const [shippingInfo, setShippingInfo] = useState(null);
  const [clientSecret, setClientSecret] = useState("");
  const [intentLoading, setIntentLoading] = useState(false);

  useEffect(() => {
    if (items.length === 0) router.replace("/cart");
  }, [items, router]);

  const handleShippingNext = async (data) => {
    setIntentLoading(true);
    try {
      const res = await axiosInstance.post("/stripe/create-payment-intent", {
        items: items.map((i) => ({ productId: i._id, quantity: i.quantity })),
      });
      setClientSecret(res.data.data.clientSecret);
      setShippingInfo(data);
      setStep("payment");
    } catch (e) {
      alert("Failed to initialise payment: " + (e.message ?? "Unknown error"));
    } finally {
      setIntentLoading(false);
    }
  };

  if (!items.length) return null;

  return (
    <div className="bg-brand-secondary min-h-screen py-10">
      <div className="container mx-auto max-w-5xl">
        {/* Progress stepper */}
        <div className="flex items-center justify-center gap-8 mb-10">
          {STEPS.map((s, i) => {
            const isActive  = step === s.id;
            const isDone    = STEPS.findIndex((x) => x.id === step) > i;
            const Icon      = s.icon;
            return (
              <div key={s.id} className="flex items-center gap-2">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                  isDone   ? "bg-green-500 text-white"
                  : isActive ? "bg-brand-primary text-white"
                  : "bg-gray-200 text-gray-500"
                )}>
                  {isDone ? <CheckCircle size={16} /> : <Icon size={16} />}
                </div>
                <span className={cn(
                  "text-sm font-medium hidden sm:block",
                  isActive ? "text-brand-primary" : "text-muted-foreground"
                )}>{s.label}</span>
                {i < STEPS.length - 1 && <ChevronRight size={14} className="text-gray-300 ml-2" />}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-border p-6 md:p-8">
              <AnimatePresence mode="wait">
                {step === "info" && (
                  <motion.div key="info" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
                    <ShippingStep onNext={handleShippingNext} />
                    {intentLoading && (
                      <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
                        <Loader2 size={14} className="animate-spin" /> Preparing payment…
                      </div>
                    )}
                  </motion.div>
                )}
                {step === "payment" && clientSecret && (
                  <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.22 }}>
                    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#F97316" } } }}>
                      <PaymentStep
                        clientSecret={clientSecret}
                        shippingInfo={shippingInfo}
                        items={items}
                        onBack={() => setStep("info")}
                      />
                    </Elements>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-2">
            <OrderSummary items={items} />
            <p className="text-center text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1">
              <ShieldCheck size={12} className="text-green-500" />
              Your payment is encrypted and secure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
