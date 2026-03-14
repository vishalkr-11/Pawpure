import { PageHeader } from "@/components/common/PageHeader";
import { Truck, Clock, MapPin, Package, AlertCircle, Phone } from "lucide-react";

export const metadata = {
  title: "Shipping Policy",
  description: "Everything you need to know about PAWPURE shipping rates, timelines, and delivery areas.",
};

const SHIPPING_RATES = [
  { method: "Standard Delivery",  time: "3–5 business days",  cost: "₹99",   free: "Orders above ₹999" },
  { method: "Express Delivery",   time: "1–2 business days",  cost: "₹199",  free: null },
  { method: "Same-Day Delivery",  time: "Same day (select cities)", cost: "₹299", free: null },
];

const CITIES_EXPRESS = [
  "Mumbai", "Delhi", "Bengaluru", "Chennai", "Hyderabad",
  "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Lucknow",
];

export default function ShippingPolicyPage() {
  return (
    <>
      <PageHeader
        title="Shipping Policy"
        subtitle="Last updated: March 2026"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shipping Policy" }]}
      />

      <div className="container mx-auto py-14 max-w-3xl">
        {/* Rates table */}
        <section className="mb-12">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-brand-accent/10 flex items-center justify-center">
              <Truck size={16} className="text-brand-accent" />
            </div>
            <h2 className="font-heading font-bold text-xl text-brand-primary">Shipping Rates</h2>
          </div>

          <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-brand-secondary">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Method</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Delivery Time</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Cost</th>
                </tr>
              </thead>
              <tbody>
                {SHIPPING_RATES.map((row, i) => (
                  <tr key={row.method} className={i < SHIPPING_RATES.length - 1 ? "border-b border-border" : ""}>
                    <td className="px-5 py-3.5 font-medium text-brand-primary">{row.method}</td>
                    <td className="px-5 py-3.5 text-gray-600">{row.time}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-brand-primary">{row.cost}</span>
                      {row.free && (
                        <span className="ml-2 text-xs text-green-600 bg-green-50 border border-green-100 rounded-full px-2 py-0.5">
                          Free: {row.free}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
            <AlertCircle size={12} />
            Shipping costs are calculated at checkout based on your pin code and order weight.
          </p>
        </section>

        {/* Processing times */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
              <Clock size={16} className="text-blue-600" />
            </div>
            <h2 className="font-heading font-bold text-xl text-brand-primary">Order Processing</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-5 space-y-3 text-sm text-gray-600 leading-relaxed shadow-card">
            <p><span className="font-semibold text-brand-primary">Cut-off time:</span> Orders placed before <span className="font-semibold">2:00 PM IST</span> on business days are processed and dispatched the same day.</p>
            <p><span className="font-semibold text-brand-primary">Processing window:</span> All orders undergo a quality check before dispatch. This typically takes 2–4 hours.</p>
            <p><span className="font-semibold text-brand-primary">Business days:</span> Monday through Saturday, excluding national holidays.</p>
            <p><span className="font-semibold text-brand-primary">Order confirmation:</span> You will receive an email confirmation immediately after placing your order, and a separate dispatch email with tracking details once your order ships.</p>
          </div>
        </section>

        {/* Delivery areas */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center">
              <MapPin size={16} className="text-green-600" />
            </div>
            <h2 className="font-heading font-bold text-xl text-brand-primary">Delivery Areas</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-5 shadow-card space-y-4 text-sm text-gray-600">
            <p>We currently ship to <span className="font-semibold text-brand-primary">all serviceable pin codes across India</span> — over 26,000 locations. Enter your pin code at checkout to confirm availability.</p>
            <div>
              <p className="font-semibold text-brand-primary mb-2">Express & Same-Day delivery available in:</p>
              <div className="flex flex-wrap gap-2">
                {CITIES_EXPRESS.map((city) => (
                  <span key={city} className="text-xs bg-brand-secondary border border-border rounded-full px-3 py-1 font-medium text-brand-primary">
                    {city}
                  </span>
                ))}
                <span className="text-xs text-muted-foreground self-center">+ more cities</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Remote and North-East India deliveries may take an additional 2–3 days beyond the standard timeframe.</p>
          </div>
        </section>

        {/* Tracking */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
              <Package size={16} className="text-purple-600" />
            </div>
            <h2 className="font-heading font-bold text-xl text-brand-primary">Tracking Your Order</h2>
          </div>
          <div className="bg-white rounded-2xl border border-border p-5 shadow-card space-y-3 text-sm text-gray-600 leading-relaxed">
            <p>Once your order is dispatched, you will receive an <span className="font-semibold text-brand-primary">SMS and email</span> containing your tracking number and a direct link to the courier's tracking portal.</p>
            <p>We ship via <span className="font-semibold text-brand-primary">Delhivery, Blue Dart, and Xpressbees</span> depending on your location and the delivery speed you selected at checkout.</p>
            <p>You can also track your order from your PAWPURE account under <em>My Orders</em>, or by entering your order number on our <a href="/track" className="text-brand-accent hover:underline font-medium">order tracking page</a>.</p>
          </div>
        </section>

        {/* Failed delivery */}
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-4">Failed Delivery Attempts</h2>
          <div className="bg-white rounded-2xl border border-border p-5 shadow-card space-y-3 text-sm text-gray-600 leading-relaxed">
            <p>If a delivery attempt is unsuccessful, the courier will make <span className="font-semibold text-brand-primary">up to 3 attempts</span> over 3 business days.</p>
            <p>After 3 failed attempts, the parcel is returned to our warehouse. We will contact you to arrange re-delivery. Re-delivery shipping costs will be borne by the customer.</p>
            <p>If a parcel is marked as delivered but you have not received it, please contact us within <span className="font-semibold text-brand-primary">48 hours</span> of the marked delivery date. We will initiate an investigation with the courier.</p>
          </div>
        </section>

        {/* Contact */}
        <div className="bg-brand-primary text-white rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-brand-accent flex items-center justify-center shrink-0">
              <Phone size={16} className="text-white" />
            </div>
            <div>
              <p className="font-heading font-semibold mb-1">Shipping queries?</p>
              <p className="text-xs text-gray-400 mb-3">Our team is available Monday–Saturday, 9am–6pm IST.</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <a href="mailto:shipping@pawpure.com" className="text-brand-accent hover:underline">shipping@pawpure.com</a>
                <a href="tel:+919876543210" className="text-brand-accent hover:underline">+91 98765 43210</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
