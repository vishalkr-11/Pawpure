import { PageHeader } from "@/components/common/PageHeader";
import Link from "next/link";
import { RotateCcw, CheckCircle, XCircle, Clock, IndianRupee, HelpCircle } from "lucide-react";

export const metadata = {
  title: "Return & Refund Policy",
  description: "PAWPURE's 30-day hassle-free return and refund policy.",
};

const ELIGIBLE = [
  "Item received in damaged or defective condition",
  "Incorrect item shipped (wrong product or size)",
  "Item significantly different from product description",
  "Unused item returned within 30 days in original packaging",
  "Items with manufacturing defects within the 6-month warranty period",
];

const NOT_ELIGIBLE = [
  "Items returned after 30 days from the delivery date",
  "Items that have been used, washed, or show signs of wear",
  "Customised or personalised products",
  "Hygiene products that have been opened (bowls, feeding accessories)",
  "Items damaged due to misuse, chewing, or negligence",
  "Digital products or gift cards",
];

const STEPS = [
  { step: "01", title: "Initiate Return", desc: 'Email returns@pawpure.com with your order number, the item(s) you want to return, and the reason. Include photos for damaged/defective items.' },
  { step: "02", title: "Get Approval",    desc: "We'll review your request within 24 hours and send you a Return Merchandise Authorisation (RMA) number and a prepaid shipping label (for eligible returns)." },
  { step: "03", title: "Ship It Back",    desc: "Pack the item securely in its original packaging. Attach the label and drop it off at the nearest courier partner location. Keep the receipt." },
  { step: "04", title: "Refund Issued",   desc: "Once we receive and inspect the item (1–2 business days), we'll process your refund. You'll receive an email confirmation and the amount will reflect within 5–7 business days." },
];

export default function ReturnPolicyPage() {
  return (
    <>
      <PageHeader
        title="Return & Refund Policy"
        subtitle="Last updated: March 2026"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Return Policy" }]}
      />

      <div className="container mx-auto py-14 max-w-3xl">

        {/* Intro */}
        <div className="bg-brand-accent/5 border border-brand-accent/20 rounded-2xl p-5 mb-10 flex gap-4">
          <span className="text-3xl shrink-0">🐾</span>
          <div>
            <p className="font-heading font-semibold text-brand-primary mb-1">Our 30-Day Promise</p>
            <p className="text-sm text-gray-600 leading-relaxed">
              We stand behind every PAWPURE product. If you or your dog aren't happy for any reason within 30 days of delivery, we'll make it right — no awkward questions, no lengthy procedures.
            </p>
          </div>
        </div>

        {/* Eligibility */}
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-5">What Can Be Returned?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={16} className="text-green-600" />
                <h3 className="font-semibold text-green-800 text-sm">Eligible for Return</h3>
              </div>
              <ul className="space-y-2">
                {ELIGIBLE.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-green-800">
                    <span className="text-green-500 mt-0.5 shrink-0">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <XCircle size={16} className="text-red-500" />
                <h3 className="font-semibold text-red-800 text-sm">Not Eligible</h3>
              </div>
              <ul className="space-y-2">
                {NOT_ELIGIBLE.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-red-700">
                    <span className="text-red-400 mt-0.5 shrink-0">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Process */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <RotateCcw size={16} className="text-blue-600" />
            </div>
            <h2 className="font-heading font-bold text-xl text-brand-primary">How to Return</h2>
          </div>
          <div className="space-y-4">
            {STEPS.map((s) => (
              <div key={s.step} className="bg-white rounded-2xl border border-border p-5 flex gap-5 shadow-card">
                <div className="w-10 h-10 rounded-xl bg-brand-primary text-white flex items-center justify-center font-heading font-bold text-sm shrink-0">
                  {s.step}
                </div>
                <div>
                  <p className="font-semibold text-brand-primary mb-1">{s.title}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Refund timelines */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center">
              <IndianRupee size={16} className="text-brand-accent" />
            </div>
            <h2 className="font-heading font-bold text-xl text-brand-primary">Refund Timelines</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-brand-secondary border-b border-border">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Payment Method</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Refund Timeline</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { method: "Credit / Debit Card", time: "5–7 business days" },
                  { method: "UPI (GPay, PhonePe, Paytm)", time: "2–3 business days" },
                  { method: "Net Banking", time: "5–7 business days" },
                  { method: "PAWPURE Store Credit", time: "Instant" },
                  { method: "Cash on Delivery", time: "Bank transfer within 7 business days" },
                ].map((row, i, arr) => (
                  <tr key={row.method} className={i < arr.length - 1 ? "border-b border-border" : ""}>
                    <td className="px-5 py-3.5 font-medium text-brand-primary">{row.method}</td>
                    <td className="px-5 py-3.5 text-gray-600">{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-3 flex items-start gap-1.5">
            <Clock size={12} className="mt-0.5 shrink-0" />
            Timelines begin from the day we confirm receipt and approval of your returned item. Processing times may vary slightly during festive seasons.
          </p>
        </section>

        {/* Exchanges */}
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-4">Exchanges</h2>
          <div className="bg-white rounded-2xl border border-border p-5 shadow-card space-y-3 text-sm text-gray-600 leading-relaxed">
            <p>Need a different size? We're happy to exchange within 30 days. Exchanges follow the same process as returns — simply note in your email that you'd like an exchange and specify the size or variant you need.</p>
            <p><span className="font-semibold text-brand-primary">Shipping for exchanges</span> is complimentary for the replacement item. The original item must be returned using the prepaid label we provide.</p>
            <p>If the item you want is out of stock, we'll issue a full refund or store credit — your choice.</p>
          </div>
        </section>

        {/* Damaged / wrong item */}
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-4">Damaged or Wrong Items</h2>
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 space-y-3 text-sm text-red-800 leading-relaxed">
            <p>If your order arrives damaged or you receive the wrong item, please <span className="font-semibold">contact us within 48 hours</span> of delivery with:</p>
            <ul className="list-disc list-inside space-y-1 pl-2">
              <li>Your order number</li>
              <li>Clear photos of the damaged or incorrect item</li>
              <li>A photo of the outer packaging (if damaged in transit)</li>
            </ul>
            <p>We will send a <span className="font-semibold">free replacement</span> immediately — no need to return the original item in most cases.</p>
          </div>
        </section>

        {/* Contact */}
        <div className="bg-brand-secondary rounded-2xl border border-border p-6 flex items-start gap-4">
          <HelpCircle size={20} className="text-brand-accent mt-0.5 shrink-0" />
          <div>
            <p className="font-heading font-semibold text-brand-primary mb-1">Need help with a return?</p>
            <p className="text-sm text-gray-500 mb-3">Our team handles all return requests personally — no bots, no runarounds.</p>
            <div className="flex flex-wrap gap-4 text-sm">
              <a href="mailto:returns@pawpure.com" className="text-brand-accent hover:underline font-medium">returns@pawpure.com</a>
              <Link href="/contact" className="text-brand-accent hover:underline font-medium">Contact form →</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
