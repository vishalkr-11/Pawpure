"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  TrendingUp, TrendingDown, ShoppingCart, Package,
  Users, Star, AlertTriangle, ArrowRight,
  IndianRupee, BarChart3, Minus,
} from "lucide-react";
import { Badge }     from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn, formatPrice, formatDate, timeAgo } from "@/lib/utils";

/* ── Status colours ────────────────────────────────────────────────────── */
export const STATUS_STYLE = {
  pending:          "bg-yellow-900/40 text-yellow-400 border-yellow-700/40",
  confirmed:        "bg-blue-900/40   text-blue-300   border-blue-700/40",
  processing:       "bg-purple-900/40 text-purple-400 border-purple-700/40",
  shipped:          "bg-indigo-900/40 text-indigo-300 border-indigo-700/40",
  out_for_delivery: "bg-cyan-900/40   text-cyan-300   border-cyan-700/40",
  delivered:        "bg-green-900/40  text-green-400  border-green-700/40",
  cancelled:        "bg-red-900/40    text-red-400    border-red-700/40",
  refunded:         "bg-gray-700      text-gray-400   border-gray-600",
  failed:           "bg-red-900/60    text-red-300    border-red-700/60",
};

/* ── Trend indicator ───────────────────────────────────────────────────── */
function Trend({ current, previous }) {
  if (!previous || previous === 0) return null;
  const pct   = ((current - previous) / previous) * 100;
  const up    = pct >= 0;
  const Icon  = up ? TrendingUp : TrendingDown;
  return (
    <span className={cn("flex items-center gap-1 text-xs font-semibold", up ? "text-green-400" : "text-red-400")}>
      <Icon size={11} />
      {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

/* ── Stat card ─────────────────────────────────────────────────────────── */
function StatCard({ label, value, sub, icon: Icon, glow, href, current, previous, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative bg-gray-800/60 border border-white/10 rounded-2xl p-5 overflow-hidden"
    >
      {/* Glow blob */}
      <div className={cn("absolute -top-8 -right-8 w-28 h-28 rounded-full blur-2xl opacity-20", glow)} />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", glow, "bg-opacity-20 border border-white/10")}>
            <Icon size={18} className="text-white" />
          </div>
          {href && (
            <Link href={href} className="text-gray-600 hover:text-brand-accent transition-colors p-1">
              <ArrowRight size={13} />
            </Link>
          )}
        </div>

        <p className="text-2xl font-heading font-bold text-white mb-0.5">{value}</p>
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex-1">{label}</p>
          <Trend current={current} previous={previous} />
        </div>
        {sub && <p className="text-[11px] text-gray-600 mt-1">{sub}</p>}
      </div>
    </motion.div>
  );
}

/* ── Mini bar chart ─────────────────────────────────────────────────────── */
function RevenueChart({ data }) {
  if (!data?.length) {
    return (
      <div className="h-32 flex items-center justify-center text-xs text-gray-600">
        No revenue data yet
      </div>
    );
  }
  const maxRev = Math.max(...data.map((d) => d.revenue), 1);
  // Show last 30 entries max
  const slice  = data.slice(-30);

  return (
    <div className="flex items-end gap-0.5 h-32">
      {slice.map((d, i) => {
        const pct = Math.max(4, (d.revenue / maxRev) * 100);
        return (
          <div
            key={d._id}
            title={`${d._id}\n${formatPrice(d.revenue)} · ${d.orders} order${d.orders !== 1 ? "s" : ""}`}
            className="group relative flex-1 flex flex-col items-center justify-end h-full cursor-default"
          >
            <div
              className="w-full rounded-t-sm bg-brand-accent/50 group-hover:bg-brand-accent transition-colors duration-150"
              style={{ height: `${pct}%` }}
            />
            {/* Tooltip */}
            <div className="absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col items-center z-10 pointer-events-none">
              <div className="bg-gray-700 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] text-white whitespace-nowrap shadow-xl">
                <p className="font-bold">{formatPrice(d.revenue)}</p>
                <p className="text-gray-400">{d._id.slice(5)} · {d.orders} orders</p>
              </div>
              <div className="w-1.5 h-1.5 bg-gray-700 rotate-45 border-b border-r border-white/10 -mt-0.5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Orders-by-status donut-like bars ───────────────────────────────────── */
function StatusBreakdown({ map }) {
  const entries = Object.entries(map ?? {}).filter(([s]) => s !== "null");
  const total   = entries.reduce((n, [, c]) => n + c, 0);
  if (!total) return <p className="text-xs text-gray-600 py-4 text-center">No orders yet</p>;

  return (
    <div className="space-y-2.5">
      {entries.slice(0, 8).map(([status, count]) => {
        const pct = Math.round((count / total) * 100);
        return (
          <div key={status}>
            <div className="flex items-center justify-between mb-1">
              <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize", STATUS_STYLE[status] ?? "bg-gray-700 text-gray-400 border-gray-600")}>
                {status.replace(/_/g, " ")}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">{pct}%</span>
                <span className="text-xs font-bold text-white">{count}</span>
              </div>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                className="h-full bg-brand-accent/60 rounded-full"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Recent orders table ────────────────────────────────────────────────── */
function RecentOrdersTable({ orders }) {
  if (!orders?.length) {
    return <p className="text-sm text-gray-600 py-8 text-center">No orders yet</p>;
  }
  return (
    <div className="overflow-x-auto -mx-5">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10">
            {["Order", "Customer", "Items", "Amount", "Status", "Date"].map((h) => (
              <th key={h} className="text-left px-5 py-2.5 text-[10px] font-bold text-gray-600 uppercase tracking-widest whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o, i) => (
            <motion.tr
              key={o._id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.04 }}
              className="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <td className="px-5 py-3">
                <Link href={`/admin/orders?id=${o._id}`} className="font-mono text-[11px] text-brand-accent hover:underline">
                  {o.orderNumber}
                </Link>
              </td>
              <td className="px-5 py-3">
                <p className="text-xs font-medium text-white leading-tight">{o.customerInfo?.name}</p>
                <p className="text-[10px] text-gray-500 truncate max-w-[140px]">{o.customerInfo?.email}</p>
              </td>
              <td className="px-5 py-3 text-xs text-gray-500">
                {o.items?.length ?? 0}
              </td>
              <td className="px-5 py-3 text-xs font-bold text-white whitespace-nowrap">
                {formatPrice(o.total)}
              </td>
              <td className="px-5 py-3">
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize whitespace-nowrap", STATUS_STYLE[o.status] ?? "bg-gray-700 text-gray-400 border-gray-600")}>
                  {o.status?.replace(/_/g, " ")}
                </span>
              </td>
              <td className="px-5 py-3 text-[11px] text-gray-500 whitespace-nowrap">
                {timeAgo(o.createdAt)}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Top products ───────────────────────────────────────────────────────── */
function TopProductsTable({ products }) {
  if (!products?.length) return <p className="text-xs text-gray-600 py-4 text-center">No sales data yet</p>;
  return (
    <div className="space-y-3">
      {products.map((p, i) => (
        <div key={p._id} className="flex items-center gap-3">
          <span className="w-5 text-xs font-bold text-gray-600">{i + 1}</span>
          <div className="flex-1 min-w-0">
            <Link href={`/admin/products?id=${p._id}`} className="text-xs font-medium text-white hover:text-brand-accent transition-colors truncate block">
              {p.name}
            </Link>
            <p className="text-[10px] text-gray-600">{formatPrice(p.price)} · ★ {p.rating || "—"}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs font-bold text-white">{p.purchases ?? 0}</p>
            <p className="text-[10px] text-gray-600">sold</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */
export default function DashboardUI({ data }) {
  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-gray-500">
        <div className="text-center">
          <p className="text-2xl mb-2">⚠️</p>
          <p>Failed to load dashboard data.</p>
          <p className="text-xs text-gray-600 mt-1">Check your MongoDB connection.</p>
        </div>
      </div>
    );
  }

  const { allTimeStats, thisMonthStats, prevMonthStats, products, users, reviews,
    recentOrders, ordersByStatus, revenueByDay, topProducts } = data;

  const STAT_CARDS = [
    {
      label:   "Total Revenue",
      value:   formatPrice(allTimeStats.totalRevenue),
      sub:     `${formatPrice(thisMonthStats.totalRevenue)} this month`,
      icon:    IndianRupee,
      glow:    "bg-brand-accent",
      href:    "/admin/orders",
      current:  thisMonthStats.totalRevenue,
      previous: prevMonthStats.totalRevenue,
    },
    {
      label:   "Total Orders",
      value:   allTimeStats.totalOrders,
      sub:     `${thisMonthStats.totalOrders} this month`,
      icon:    ShoppingCart,
      glow:    "bg-blue-500",
      href:    "/admin/orders",
      current:  thisMonthStats.totalOrders,
      previous: prevMonthStats.totalOrders,
    },
    {
      label:   "Products",
      value:   products.active,
      sub:     `${products.outOfStock} out of stock`,
      icon:    Package,
      glow:    "bg-purple-500",
      href:    "/admin/products",
    },
    {
      label:   "Customers",
      value:   users.total,
      sub:     `+${users.newThisMonth} this month`,
      icon:    Users,
      glow:    "bg-teal-500",
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* ── Stat cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => (
          <StatCard key={card.label} {...card} index={i} />
        ))}
      </div>

      {/* ── Revenue chart + status breakdown ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Revenue chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
          className="lg:col-span-2 bg-gray-800/60 border border-white/10 rounded-2xl p-5"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Revenue (Last 30 days)</p>
              <p className="text-2xl font-heading font-bold text-white">
                {formatPrice(thisMonthStats.totalRevenue)}
              </p>
            </div>
            <div className="text-right text-xs text-gray-600">
              <p>{thisMonthStats.totalOrders} orders</p>
              <p>AOV {formatPrice(thisMonthStats.avgOrderValue ?? 0)}</p>
            </div>
          </div>
          <RevenueChart data={revenueByDay} />
          <p className="text-[10px] text-gray-700 mt-2 text-center">Hover bars for details</p>
        </motion.div>

        {/* Order status breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
          className="bg-gray-800/60 border border-white/10 rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-widest">Orders by Status</p>
            <Link href="/admin/orders" className="text-[10px] text-brand-accent hover:underline">See all →</Link>
          </div>
          <StatusBreakdown map={ordersByStatus} />
        </motion.div>
      </div>

      {/* ── Recent orders + top products + low stock ─────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* Recent orders */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44 }}
          className="xl:col-span-2 bg-gray-800/60 border border-white/10 rounded-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <p className="text-sm font-heading font-semibold text-white">Recent Orders</p>
            <Link href="/admin/orders" className="text-[11px] text-brand-accent hover:underline flex items-center gap-1">
              View all <ArrowRight size={11} />
            </Link>
          </div>
          <div className="px-0">
            <RecentOrdersTable orders={recentOrders} />
          </div>
        </motion.div>

        {/* Right column: top products + low stock */}
        <div className="space-y-5">
          {/* Top products */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
            className="bg-gray-800/60 border border-white/10 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-gray-500 uppercase tracking-widest">Top Products</p>
              <Link href="/admin/products" className="text-[10px] text-brand-accent hover:underline">Manage →</Link>
            </div>
            <TopProductsTable products={topProducts} />
          </motion.div>

          {/* Low stock alert */}
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52 }}
            className="bg-gray-800/60 border border-white/10 rounded-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div className="flex items-center gap-2">
                <AlertTriangle size={13} className="text-yellow-400" />
                <p className="text-xs font-semibold text-white">Low Stock</p>
              </div>
              {products.lowStock.length > 0 && (
                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-[9px] h-4 px-1.5">
                  {products.lowStock.length}
                </Badge>
              )}
            </div>
            {products.lowStock.length === 0 ? (
              <p className="px-5 py-6 text-xs text-gray-600 text-center">All products well stocked ✓</p>
            ) : (
              <div className="divide-y divide-white/5 max-h-52 overflow-y-auto scrollbar-hide">
                {products.lowStock.map((p) => (
                  <div key={p._id} className="flex items-center justify-between px-5 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate leading-tight">{p.name}</p>
                      <p className="text-[10px] text-gray-600 capitalize">{p.category}</p>
                    </div>
                    <div className="ml-3 flex items-center gap-2 shrink-0">
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full",
                        p.stock <= 2 ? "bg-red-900/50 text-red-400" : "bg-yellow-900/50 text-yellow-400"
                      )}>
                        {p.stock} left
                      </span>
                      <Link href={`/admin/products`} className="text-[10px] text-gray-600 hover:text-brand-accent transition-colors">
                        Edit →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Review queue */}
          {reviews.pending > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.56 }}
              className="bg-yellow-900/20 border border-yellow-700/30 rounded-2xl p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Star size={16} className="text-yellow-400" />
                <div>
                  <p className="text-xs font-semibold text-yellow-300">{reviews.pending} review{reviews.pending !== 1 ? "s" : ""} pending</p>
                  <p className="text-[10px] text-yellow-600">Awaiting moderation</p>
                </div>
              </div>
              <Link href="/admin/reviews" className="text-[10px] text-yellow-400 hover:underline shrink-0">
                Review →
              </Link>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
