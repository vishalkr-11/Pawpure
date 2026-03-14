import { PageHeader } from "@/components/common/PageHeader";
import { Shield, Eye, Lock, Database, Mail, UserX } from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description: "How PAWPURE collects, uses, and protects your personal information.",
};

function Section({ icon: Icon, iconBg, iconColor, title, children }) {
  return (
    <section className="mb-10">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon size={16} className={iconColor} />
        </div>
        <h2 className="font-heading font-bold text-xl text-brand-primary">{title}</h2>
      </div>
      <div className="bg-white rounded-2xl border border-border p-6 shadow-card text-sm text-gray-600 leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        subtitle="Last updated: March 2026"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />

      <div className="container mx-auto py-14 max-w-3xl">

        <div className="bg-brand-secondary border border-border rounded-2xl p-5 mb-10 text-sm text-gray-600 leading-relaxed">
          <p>
            At <span className="font-semibold text-brand-primary">PAWPURE</span>, your privacy matters as much to us as your dog's comfort. This policy explains what data we collect, why we collect it, and how we keep it safe. We'll never sell your personal information — ever.
          </p>
        </div>

        <Section icon={Database} iconBg="bg-blue-50" iconColor="text-blue-600" title="Information We Collect">
          <p><span className="font-semibold text-brand-primary">Account & Order Information:</span> When you create an account or place an order, we collect your name, email address, phone number, shipping address, and payment method details (processed securely via Stripe — we never store your card number).</p>
          <p><span className="font-semibold text-brand-primary">Usage Data:</span> We collect information about how you interact with our website — pages visited, products viewed, search queries, and time spent. This is used to improve the shopping experience.</p>
          <p><span className="font-semibold text-brand-primary">Device Information:</span> Browser type, operating system, IP address, and referral source are collected automatically via cookies and similar technologies.</p>
          <p><span className="font-semibold text-brand-primary">Communications:</span> When you contact us, subscribe to our newsletter, or submit a product review, we retain that communication and the information within it.</p>
        </Section>

        <Section icon={Eye} iconBg="bg-green-50" iconColor="text-green-600" title="How We Use Your Information">
          <ul className="space-y-2 list-none">
            {[
              "Process and fulfil your orders, including sending order confirmations and shipping notifications",
              "Provide customer support and respond to your queries",
              "Send you marketing emails and offers (only with your consent, and you can unsubscribe at any time)",
              "Personalise your shopping experience and product recommendations",
              "Analyse website traffic and improve our products and services",
              "Detect and prevent fraudulent transactions and abuse",
              "Comply with legal obligations and enforce our Terms of Service",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-green-500 mt-0.5 shrink-0">→</span>
                {item}
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={Lock} iconBg="bg-orange-50" iconColor="text-brand-accent" title="How We Protect Your Data">
          <p>All data is transmitted over <span className="font-semibold text-brand-primary">HTTPS with TLS encryption</span>. Our servers are hosted on Vercel with enterprise-grade infrastructure. Our database (MongoDB Atlas) is encrypted at rest and access-controlled.</p>
          <p>Payment information is handled exclusively by <span className="font-semibold text-brand-primary">Stripe</span>, a PCI DSS Level 1 certified payment processor. We receive only a tokenised reference — your actual card details never touch our servers.</p>
          <p>Passwords are stored using <span className="font-semibold text-brand-primary">PBKDF2 hashing with unique salts</span> — even we cannot read your password.</p>
          <p>We conduct regular security reviews and limit access to personal data to only those employees who require it to perform their role.</p>
        </Section>

        <Section icon={Shield} iconBg="bg-purple-50" iconColor="text-purple-600" title="Cookies & Tracking">
          <p>We use cookies for essential site functions (session management, cart persistence), analytics (to understand how people use our site), and marketing (to show you relevant ads on third-party platforms, only if you consent).</p>
          <p><span className="font-semibold text-brand-primary">Essential cookies</span> cannot be disabled as they are necessary for the site to function. All other cookies can be managed via your browser settings or our cookie consent banner.</p>
          <p>We use <span className="font-semibold text-brand-primary">Google Analytics</span> (anonymised IP) to understand traffic patterns. We do not use invasive tracking pixels or sell behavioural data to advertisers.</p>
        </Section>

        <Section icon={Mail} iconBg="bg-yellow-50" iconColor="text-yellow-600" title="Marketing Communications">
          <p>We send marketing emails only to customers who have opted in. Every marketing email contains a clear, one-click <span className="font-semibold text-brand-primary">unsubscribe link</span>.</p>
          <p>Transactional emails (order confirmations, shipping updates, password resets) are sent regardless of marketing preferences — they are necessary for your order to be fulfilled.</p>
          <p>We may send SMS notifications for order updates if you provided your phone number and consented to SMS communications at checkout.</p>
        </Section>

        <Section icon={UserX} iconBg="bg-red-50" iconColor="text-red-500" title="Your Rights">
          <p>Under applicable data protection laws, you have the right to:</p>
          <ul className="space-y-2">
            {[
              { right: "Access", desc: "Request a copy of the personal data we hold about you." },
              { right: "Correction", desc: "Ask us to correct inaccurate or incomplete data." },
              { right: "Deletion", desc: "Request that we delete your personal data ('right to be forgotten')." },
              { right: "Portability", desc: "Receive your data in a structured, machine-readable format." },
              { right: "Objection", desc: "Object to processing of your data for marketing purposes." },
              { right: "Restriction", desc: "Request that we restrict processing of your data in certain circumstances." },
            ].map(({ right, desc }) => (
              <li key={right} className="flex items-start gap-2">
                <span className="font-semibold text-brand-primary w-24 shrink-0">{right}:</span>
                <span>{desc}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2">To exercise any of these rights, email us at <a href="mailto:privacy@pawpure.com" className="text-brand-accent hover:underline font-medium">privacy@pawpure.com</a>. We will respond within 30 days.</p>
        </Section>

        {/* Third parties */}
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-4">Third-Party Services</h2>
          <div className="bg-white rounded-2xl border border-border p-6 shadow-card text-sm text-gray-600 leading-relaxed">
            <p className="mb-3">We work with trusted third-party services to operate our store. Each has its own privacy policy:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: "Stripe",          purpose: "Payment processing" },
                { name: "MongoDB Atlas",   purpose: "Database hosting" },
                { name: "Vercel",          purpose: "Website hosting" },
                { name: "Cloudinary",      purpose: "Image storage" },
                { name: "Google Analytics",purpose: "Usage analytics" },
                { name: "Delhivery",       purpose: "Shipping & logistics" },
              ].map(({ name, purpose }) => (
                <div key={name} className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-brand-primary w-36">{name}</span>
                  <span className="text-muted-foreground">— {purpose}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">We never sell your personal data to third parties for their marketing purposes.</p>
          </div>
        </section>

        {/* Data retention */}
        <section className="mb-10">
          <h2 className="font-heading font-bold text-xl text-brand-primary mb-4">Data Retention</h2>
          <div className="bg-white rounded-2xl border border-border p-6 shadow-card text-sm text-gray-600 leading-relaxed space-y-3">
            <p>Account data is retained for as long as your account is active, plus a further 3 years for legal and accounting purposes.</p>
            <p>Order data is retained for 7 years to comply with Indian financial record-keeping requirements.</p>
            <p>Marketing consent records are retained for 5 years from the date of consent or last interaction, whichever is later.</p>
            <p>Anonymous analytics data may be retained indefinitely as it cannot be linked to an individual.</p>
          </div>
        </section>

        {/* Contact */}
        <div className="bg-brand-primary text-white rounded-2xl p-6">
          <p className="font-heading font-bold mb-1">Privacy questions or concerns?</p>
          <p className="text-xs text-gray-400 mb-4">Reach our Data Protection Officer directly. We respond within 5 business days.</p>
          <a href="mailto:privacy@pawpure.com" className="text-brand-accent hover:underline text-sm font-semibold">privacy@pawpure.com</a>
        </div>
      </div>
    </>
  );
}
