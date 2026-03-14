import Stripe from "stripe";

// ─────────────────────────────────────────────────────────────────────────────
// Singleton Stripe instance — server-side only.
// Never import this file in client components.
// For client-side Stripe (Elements), use @stripe/stripe-js via StripeWrapper.
// ─────────────────────────────────────────────────────────────────────────────

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error(
    "Please define the STRIPE_SECRET_KEY environment variable in .env.local"
  );
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",       // Pin to a stable API version
  typescript: false,
  appInfo: {
    name: "PAWPURE",
    version: "0.1.0",
    url: process.env.NEXT_PUBLIC_SITE_URL,
  },
  telemetry: false,               // Opt out of Stripe SDK telemetry
});

export default stripe;
