"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowRight, CheckCircle, Loader2, Gift, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const PERKS = [
  { icon: Gift,     text: "Exclusive member discounts" },
  { icon: Bell,     text: "New arrivals first" },
  { icon: Sparkles, text: "Dog care tips & guides" },
];

export default function NewsletterCTA() {
  const [email, setEmail]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error, setError]       = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setLoading(true);

    /* Simulate API call — replace with your email service */
    await new Promise((r) => setTimeout(r, 1200));
    setLoading(false);
    setSuccess(true);
    setEmail("");
  };

  return (
    <section className="section-sm bg-brand-primary relative overflow-hidden">
      {/* Decorative shapes */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-accent/10 blur-3xl" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-white/5 blur-2xl" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="w-14 h-14 rounded-2xl bg-brand-accent flex items-center justify-center mx-auto mb-6"
          >
            <Mail size={24} className="text-white" />
          </motion.div>

          {/* Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="font-heading font-bold text-white mb-3"
          >
            Join the PAWPURE Pack
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 mb-8 text-sm leading-relaxed"
          >
            Over 12,000 dog parents get our weekly newsletter with exclusive deals,
            new product drops, and expert dog care advice.
          </motion.p>

          {/* Perks row */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
            className="flex flex-col xs:flex-row items-center justify-center gap-4 mb-8"
          >
            {PERKS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-xs text-gray-400">
                <Icon size={13} className="text-brand-accent shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <AnimatePresence mode="wait">
              {success ? (
                <motion.div
                  key="success"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="flex flex-col items-center gap-3 py-6"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center"
                  >
                    <CheckCircle size={28} className="text-white" fill="currentColor" />
                  </motion.div>
                  <p className="text-white font-semibold font-heading text-lg">
                    Welcome to the pack! 🐾
                  </p>
                  <p className="text-gray-400 text-sm">
                    Check your inbox for a special welcome discount.
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="flex flex-col xs:flex-row gap-2 max-w-md mx-auto"
                >
                  <div className="flex-1 relative">
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                      }}
                      required
                      className={cn(
                        "h-12 bg-white/10 border-white/20 text-white placeholder:text-gray-500",
                        "focus:border-brand-accent focus:ring-brand-accent/20",
                        "pr-4 rounded-xl",
                        error && "border-red-400 focus:border-red-400"
                      )}
                    />
                    {error && (
                      <p className="absolute -bottom-5 left-0 text-red-400 text-xs">
                        {error}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="btn-accent h-12 px-6 rounded-xl font-semibold gap-2 shrink-0"
                  >
                    {loading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <>
                        Subscribe
                        <ArrowRight size={15} />
                      </>
                    )}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>

            {!success && (
              <p className="text-[11px] text-gray-500 mt-5">
                No spam, ever. Unsubscribe anytime. 🐾
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
