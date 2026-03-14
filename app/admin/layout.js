"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Package, ShoppingCart, Star,
  Users, Menu, X, ChevronRight, LogOut,
  Bell, TrendingUp, Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import axiosInstance from "@/lib/axios";

const NAV = [
  {
    group: "Overview",
    items: [
      { label: "Dashboard", href: "/admin",          icon: LayoutDashboard, exact: true },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { label: "Products",  href: "/admin/products", icon: Package },
      { label: "Orders",    href: "/admin/orders",   icon: ShoppingCart, alertKey: "pendingOrders" },
      { label: "Reviews",   href: "/admin/reviews",  icon: Star,         alertKey: "pendingReviews" },
    ],
  },
  {
    group: "Users",
    items: [
      { label: "Customers", href: "/admin/customers", icon: Users },
    ],
  },
];

function NavLink({ item, badge, onClick }) {
  const pathname = usePathname();
  const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
  const Icon   = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative",
        active
          ? "bg-brand-accent text-white shadow-accent"
          : "text-gray-400 hover:text-white hover:bg-white/10"
      )}
    >
      <Icon size={15} className="shrink-0" />
      <span className="flex-1 truncate">{item.label}</span>
      {badge > 0 && (
        <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center shrink-0 leading-none">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
      {active && !badge && <ChevronRight size={12} className="shrink-0 opacity-60" />}
    </Link>
  );
}

function Sidebar({ onNavigate, alerts }) {
  return (
    <div className="flex flex-col h-full select-none">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10 shrink-0">
        <Link href="/admin" onClick={onNavigate} className="inline-flex items-baseline gap-1.5">
          <span className="font-heading font-bold text-lg text-white tracking-tight">
            PAW<span className="text-brand-accent">PURE</span>
          </span>
          <span className="text-[9px] font-semibold text-gray-600 uppercase tracking-[0.15em]">
            Admin
          </span>
        </Link>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto scrollbar-hide">
        {NAV.map((group) => (
          <div key={group.group}>
            <p className="px-3 mb-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest">
              {group.group}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  badge={item.alertKey ? (alerts[item.alertKey] ?? 0) : 0}
                  onClick={onNavigate}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <Separator className="bg-white/10 shrink-0" />

      {/* Footer links */}
      <div className="px-3 py-3 space-y-0.5 shrink-0">
        <Link
          href="/shop"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-gray-500 hover:text-white hover:bg-white/10 transition-all"
        >
          <TrendingUp size={14} />
          View Live Store
        </Link>
        <Link
          href="/api/auth/me"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
          onClick={async (e) => {
            e.preventDefault();
            await axiosInstance.delete("/auth/me").catch(() => {});
            window.location.href = "/";
          }}
        >
          <LogOut size={14} />
          Sign Out
        </Link>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alerts, setAlerts] = useState({ pendingOrders: 0, pendingReviews: 0 });

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  // Lightweight alert counts
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const [ordersRes, reviewsRes] = await Promise.allSettled([
          axiosInstance.get("/orders", { params: { status: "pending", limit: 1 } }),
          axiosInstance.get("/reviews", { params: { approved: false, limit: 1 } }),
        ]);
        setAlerts({
          pendingOrders:  ordersRes.status  === "fulfilled" ? (ordersRes.value.data.pagination?.total ?? 0) : 0,
          pendingReviews: reviewsRes.status === "fulfilled" ? (reviewsRes.value.data.pagination?.total ?? 0) : 0,
        });
      } catch {}
    };
    fetchAlerts();
    const id = setInterval(fetchAlerts, 60_000); // refresh every minute
    return () => clearInterval(id);
  }, []);

  // Derive page title from pathname
  const segs   = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
  const title  = segs.length
    ? segs[0].charAt(0).toUpperCase() + segs[0].slice(1)
    : "Dashboard";
  const subSeg = segs[1] ? ` / ${segs[1]}` : "";

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 bg-gray-900 border-r border-white/10 fixed inset-y-0 left-0 z-30">
        <Sidebar alerts={alerts} />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mask"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              key="panel"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 36 }}
              className="fixed inset-y-0 left-0 w-56 bg-gray-900 border-r border-white/10 z-50 lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-3 p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X size={15} />
              </button>
              <Sidebar alerts={alerts} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Content */}
      <div className="flex-1 lg:ml-56 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-gray-900/90 backdrop-blur-md border-b border-white/10 px-4 md:px-6 h-14 flex items-center gap-3 shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Menu size={18} />
          </button>

          {/* Breadcrumb */}
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-gray-600 hidden sm:block">
              Admin {segs.length > 0 && `/ ${title}${subSeg}`}
            </p>
            <p className="text-sm font-heading font-semibold text-white truncate">
              {title}{subSeg}
            </p>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            {(alerts.pendingOrders > 0 || alerts.pendingReviews > 0) && (
              <Link
                href="/admin/orders?status=pending"
                className="relative p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Bell size={16} />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
              </Link>
            )}
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          {children}
        </main>

        <footer className="shrink-0 border-t border-white/5 px-6 py-3 text-[11px] text-gray-700 text-center">
          PAWPURE Admin · {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}
