import { notFound } from "next/navigation";
import Link from "next/link";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderConfirmationClient from "@/components/order/OrderConfirmationClient";

export const metadata = { title: "Order Confirmed! 🎉" };

async function getOrder(id) {
  try {
    await connectDB();
    const order = await Order.findById(id)
      .select("-adminNote -payment.stripeCustomerId")
      .lean();
    return order ? JSON.parse(JSON.stringify(order)) : null;
  } catch { return null; }
}

export default async function OrderConfirmationPage({ params }) {
  const order = await getOrder(params.id);
  if (!order) notFound();
  return <OrderConfirmationClient order={order} />;
}
