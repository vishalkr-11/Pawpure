"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { Input }      from "@/components/ui/input";
import { PageHeader } from "@/components/common/PageHeader";
import { cn }         from "@/lib/utils";

const FAQ_DATA = [
  {
    category: "Orders & Shipping",
    emoji: "📦",
    questions: [
      { q: "How long does delivery take?", a: "Standard delivery takes 3–5 business days. Express delivery (1–2 days) is available at checkout for an additional charge. Orders placed before 2pm are dispatched the same day." },
      { q: "Do you offer free shipping?", a: "Yes! All orders above ₹999 qualify for free standard shipping across India. Orders below ₹999 incur a flat ₹99 shipping fee." },
      { q: "Can I track my order?", a: "Absolutely. Once your order is dispatched, you'll receive an email with a tracking number and a direct link to track your shipment in real time." },
      { q: "Do you ship outside India?", a: "Not yet — we currently ship within India only. International shipping is on our roadmap for 2026." },
    ],
  },
  {
    category: "Returns & Refunds",
    emoji: "↩️",
    questions: [
      { q: "What is your return policy?", a: "We offer a 30-day hassle-free return policy. Items must be unused, in original packaging, and accompanied by your order number. Used or personalised items are not eligible." },
      { q: "How do I initiate a return?", a: "Email returns@pawpure.com with your order number and reason for return. We'll arrange a pickup within 2 business days. Refunds are processed within 5–7 business days of receiving the item." },
      { q: "My product arrived damaged. What now?", a: "We're so sorry! Please email us at hello@pawpure.com within 48 hours of delivery with photos of the damage. We'll send a replacement immediately at no cost." },
      { q: "Can I exchange a product for a different size?", a: "Yes. Contact us within 30 days, return the original item, and we'll ship the new size as soon as we receive it. Shipping for exchanges is complimentary." },
    ],
  },
  {
    category: "Products & Quality",
    emoji: "🏷️",
    questions: [
      { q: "Are your products safe for dogs?", a: "All PAWPURE products are tested for safety and are free from toxic dyes and materials. We use vet-approved materials wherever they come into contact with your dog's skin. Our leather products use vegetable tanning, not chemical tanning." },
      { q: "How do I choose the right size collar or harness?", a: "Each product page includes a detailed size guide. For collars, measure your dog's neck circumference and add 2 fingers of room. For harnesses, measure the chest girth at the widest point. When in doubt, size up — our products are adjustable." },
      { q: "How do I clean my PAWPURE products?", a: "Leather products should be wiped with a damp cloth and conditioned every few months. Harnesses and fabric items can be hand-washed with mild soap and air-dried. Memory foam beds — unzip the cover and machine wash cold, gentle cycle." },
      { q: "Do your products come with a warranty?", a: "Yes — all products carry a 6-month warranty against manufacturing defects. This does not cover normal wear and tear or damage caused by chewing." },
    ],
  },
  {
    category: "Payments",
    emoji: "💳",
    questions: [
      { q: "What payment methods do you accept?", a: "We accept all major credit and debit cards (Visa, Mastercard, Rupay), UPI (GPay, PhonePe, Paytm), Net Banking, and EMI on orders above ₹2,000 on select cards." },
      { q: "Is my payment information secure?", a: "Yes. All payments are processed through Stripe, which is PCI DSS Level 1 certified — the highest level of payment security. We never store your card details on our servers." },
      { q: "Can I pay on delivery?", a: "Cash on delivery is available for orders up to ₹3,000 in select pin codes. You'll see the COD option at checkout if it's available for your location." },
    ],
  },
];

function FAQItem({ q, a, isOpen, onToggle }) {
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={onToggle}
        className="w-full flex items-start justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm font-semibold text-brand-primary leading-snug">{q}</span>
        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0 mt-0.5">
          <ChevronDown size={16} className="text-muted-foreground" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <p className="text-sm text-gray-600 leading-relaxed pb-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FaqClient() {
  const [openId, setOpenId]   = useState(null);
  const [search, setSearch]   = useState("");

  const filtered = search.trim()
    ? FAQ_DATA.map((cat) => ({
        ...cat,
        questions: cat.questions.filter(
          (faq) =>
            faq.q.toLowerCase().includes(search.toLowerCase()) ||
            faq.a.toLowerCase().includes(search.toLowerCase())
        ),
      })).filter((cat) => cat.questions.length > 0)
    : FAQ_DATA;

  return (
    <>
      <PageHeader
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about PAWPURE."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]}
      />

      <div className="container mx-auto py-14 max-w-2xl">
        {/* Search */}
        <div className="relative mb-10">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions…"
            className="pl-10 h-12 rounded-2xl text-sm"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No results for &ldquo;{search}&rdquo;. <button className="text-brand-accent hover:underline" onClick={() => setSearch("")}>Clear search</button>
          </div>
        ) : (
          <div className="space-y-8">
            {filtered.map((cat) => (
              <motion.div
                key={cat.category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-border shadow-card overflow-hidden"
              >
                <div className="bg-brand-secondary px-5 py-3 border-b border-border flex items-center gap-2">
                  <span>{cat.emoji}</span>
                  <h2 className="font-heading font-semibold text-brand-primary text-sm">{cat.category}</h2>
                </div>
                <div className="px-5">
                  {cat.questions.map((faq, i) => {
                    const id = `${cat.category}-${i}`;
                    return (
                      <FAQItem
                        key={id} q={faq.q} a={faq.a}
                        isOpen={openId === id}
                        onToggle={() => setOpenId(openId === id ? null : id)}
                      />
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-12 bg-brand-secondary rounded-2xl border border-border p-6 text-center">
          <p className="font-heading font-semibold text-brand-primary mb-1">Still have questions?</p>
          <p className="text-sm text-gray-500 mb-4">Our team replies within 4 hours on business days.</p>
          <a href="/contact" className="text-sm font-semibold text-brand-accent hover:underline">Contact Us →</a>
        </div>
      </div>
    </>
  );
}
