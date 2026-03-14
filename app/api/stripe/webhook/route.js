import { headers } from "next/headers";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import stripe from "@/lib/stripe";
import { apiSuccess, apiError } from "@/lib/apiHelpers";

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/stripe/webhook
//
// Stripe sends signed webhooks here. We verify the signature before acting.
// This route must NOT use withErrorHandler — Stripe requires a raw body
// and we need fine-grained control over the response codes.
//
// next.config.js must NOT add body-parsing headers to this path.
// ─────────────────────────────────────────────────────────────────────────────

// Tell Next.js to pass the raw body (required for Stripe signature verification)
export const dynamic = "force-dynamic";

export async function POST(req) {
  const body      = await req.text();  // raw string body
  const signature = headers().get("stripe-signature");

  if (!signature) {
    return apiError("Missing Stripe signature header", 400);
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("[Webhook] Signature verification failed:", err.message);
    return apiError(`Webhook signature verification failed: ${err.message}`, 400);
  }

  await connectDB();

  try {
    switch (event.type) {
      // ── Payment succeeded ─────────────────────────────────────────
      case "payment_intent.succeeded": {
        const intent = event.data.object;
        const order  = await Order.findOne({
          "payment.stripePaymentIntentId": intent.id,
        });

        if (order && order.status === "pending") {
          order.markAsPaid({
            intentId: intent.id,
            chargeId: intent.latest_charge,
          });
          await order.save();
        }
        break;
      }

      // ── Payment failed ────────────────────────────────────────────
      case "payment_intent.payment_failed": {
        const intent = event.data.object;
        const order  = await Order.findOne({
          "payment.stripePaymentIntentId": intent.id,
        });

        if (order && order.status === "pending") {
          order.payment.status = "failed";
          order.addTimelineEvent(
            "failed",
            `Payment failed: ${intent.last_payment_error?.message ?? "Unknown reason"}`,
            { actor: "webhook" }
          );
          await order.save();
        }
        break;
      }

      // ── Charge refunded ───────────────────────────────────────────
      case "charge.refunded": {
        const charge = event.data.object;
        const order  = await Order.findOne({
          "payment.stripeChargeId": charge.id,
        });

        if (order) {
          const isPartial = charge.amount_refunded < charge.amount;
          const status    = isPartial ? "partially_refunded" : "refunded";
          order.payment.status = isPartial ? "partially_refunded" : "refunded";
          order.addTimelineEvent(
            status,
            `Refund of ₹${(charge.amount_refunded / 100).toFixed(2)} processed.`,
            { actor: "webhook", metadata: { chargeId: charge.id } }
          );
          await order.save();
        }
        break;
      }

      // ── Unhandled events (log for debugging) ──────────────────────
      default:
        console.log(`[Webhook] Unhandled event type: ${event.type}`);
    }
  } catch (err) {
    console.error(`[Webhook] Handler error for ${event.type}:`, err);
    // Return 200 to Stripe so it doesn't retry — the error is on our side
  }

  return apiSuccess({ received: true }, "Webhook processed");
}
