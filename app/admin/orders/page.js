"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ChevronDown, ChevronUp, X, Loader2,
  Package, Truck, RefreshCw, Check, AlertTriangle,
  ChevronRight, MapPin, User, Clock, CreditCard,
  FileText, Download, Send, Copy, Eye,
} from "lucide-react";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button }    from "@/components/ui/button";
import { Input }     from "@/components/ui/input";
import { Label }     from "@/components/ui/label";
import { Textarea }  from "@/components/ui/textarea";
import { Badge }     from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn, formatPrice, formatDate, timeAgo } from "@/lib/utils";
import axiosInstance from "@/lib/axios";

/* ── Constants ──────────────────────────────────────────────────────────── */
const STATUS_TABS = [
  { label: "All",          value: "all" },
  { label: "Pending",      value: "pending" },
  { label: "Confirmed",    value: "confirmed" },
  { label: "Processing",   value: "processing" },
  { label: "Shipped",      value: "shipped" },
  { label: "Delivered",    value: "delivered" },
  { label: "Cancelled",    value: "cancelled" },
  { label: "Refunded",     value: "refunded" },
];

const STATUS_STYLE = {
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

const UPDATABLE_STATUSES = [
  "confirmed","processing","shipped","out_for_delivery",
  "delivered","cancelled","refunded","partially_refunded",
];

const LIMIT = 20;

/* ── Order detail side panel ────────────────────────────────────────────── */
function OrderDetailPanel({ order, onClose, onStatusUpdated }) {
  const [newStatus,    setNewStatus]    = useState(order.status);
  const [trackingNum,  setTrackingNum]  = useState(order.shippingInfo?.trackingNumber ?? "");
  const [trackingUrl,  setTrackingUrl]  = useState(order.shippingInfo?.trackingUrl  ?? "");
  const [carrier,      setCarrier]      = useState(order.shippingInfo?.carrier      ?? "");
  const [adminNote,    setAdminNote]    = useState("");
  const [updating,     setUpdating]     = useState(false);
  const [updateErr,    setUpdateErr]    = useState("");
  const [copied,       setCopied]       = useState(false);
  const [activeTab,    setActiveTab]    = useState("details");

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleUpdateStatus = async () => {
    if (newStatus === order.status && !adminNote) return;
    setUpdating(true); setUpdateErr("");

    try {
      const payload = {
        status:  newStatus,
        message: adminNote || undefined,
        actor:   "admin",
        ...(newStatus === "shipped" && {
          trackingNumber: trackingNum,
          trackingUrl,
          carrier,
        }),
      };
      await axiosInstance.patch(`/orders/${order._id}`, payload);
      onStatusUpdated();
      onClose();
    } catch (e) {
      setUpdateErr(e.message ?? "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  const panelTabs = [
    { id: "details",  label: "Details" },
    { id: "items",    label: `Items (${order.items?.length ?? 0})` },
    { id: "timeline", label: "Timeline" },
    { id: "update",   label: "Update" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 z-[1050] flex justify-end"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 340, damping: 36 }}
        className="w-full max-w-lg bg-gray-900 border-l border-white/10 h-full flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Panel header */}
        <div className="px-5 py-4 border-b border-white/10 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <button
                  onClick={handleCopyOrder}
                  className="font-mono text-sm font-bold text-brand-accent hover:underline flex items-center gap-1"
                  title="Copy order number"
                >
                  {order.orderNumber}
                  {copied ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
                </button>
                <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize", STATUS_STYLE[order.status] ?? "bg-gray-700 text-gray-400 border-gray-600")}>
                  {order.status?.replace(/_/g, " ")}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {formatDate(order.createdAt)} · {formatPrice(order.total)}
              </p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors shrink-0">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-white/10 shrink-0 px-4 overflow-x-auto scrollbar-hide">
          {panelTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap",
                activeTab === tab.id
                  ? "border-brand-accent text-brand-accent"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">

          {/* ── DETAILS tab ─────────────────────────────────────────── */}
          {activeTab === "details" && (
            <div className="p-5 space-y-5">
              {/* Customer */}
              <div>
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <User size={10} /> Customer
                </p>
                <div className="bg-gray-800/60 rounded-xl p-3 space-y-1 text-sm">
                  <p className="font-semibold text-white">{order.customerInfo?.name}</p>
                  <p className="text-gray-400">{order.customerInfo?.email}</p>
                  <p className="text-gray-400">{order.customerInfo?.phone}</p>
                </div>
              </div>

              {/* Shipping address */}
              <div>
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <MapPin size={10} /> Shipping Address
                </p>
                <div className="bg-gray-800/60 rounded-xl p-3 text-sm text-gray-400 leading-relaxed space-y-0.5">
                  <p className="text-white font-medium">{order.shippingAddress?.fullName}</p>
                  <p>{order.shippingAddress?.line1}{order.shippingAddress?.line2 ? `, ${order.shippingAddress.line2}` : ""}</p>
                  <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} – {order.shippingAddress?.pincode}</p>
                  <p>{order.shippingAddress?.phone}</p>
                </div>
              </div>

              {/* Payment */}
              <div>
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <CreditCard size={10} /> Payment
                </p>
                <div className="bg-gray-800/60 rounded-xl p-3 text-sm space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Method</span>
                    <span className="text-white capitalize">{order.payment?.method ?? "—"} {order.payment?.last4 && `···${order.payment.last4}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Status</span>
                    <span className={cn("font-semibold capitalize", order.isPaid ? "text-green-400" : "text-yellow-400")}>
                      {order.payment?.status ?? (order.isPaid ? "paid" : "pending")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Intent ID</span>
                    <span className="text-gray-500 font-mono text-[10px] truncate max-w-[150px]">
                      {order.payment?.stripePaymentIntentId ?? "—"}
                    </span>
                  </div>
                  {order.payment?.receiptUrl && (
                    <a href={order.payment.receiptUrl} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-brand-accent text-xs hover:underline">
                      <FileText size={11} /> View Stripe Receipt
                    </a>
                  )}
                </div>
              </div>

              {/* Totals */}
              <div>
                <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2">Order Totals</p>
                <div className="bg-gray-800/60 rounded-xl p-3 space-y-1.5 text-sm">
                  <Row label="Subtotal"  value={formatPrice(order.subtotal)} />
                  <Row label="Shipping"  value={order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)} />
                  {order.discount > 0 && <Row label="Discount" value={`-${formatPrice(order.discount)}`} valueClass="text-green-400" />}
                  <Separator className="bg-white/10 my-1" />
                  <Row label="Total" value={formatPrice(order.total)} valueClass="text-white font-bold text-base" />
                </div>
              </div>

              {/* Shipping info (if shipped) */}
              {order.shippingInfo?.trackingNumber && (
                <div>
                  <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                    <Truck size={10} /> Tracking
                  </p>
                  <div className="bg-gray-800/60 rounded-xl p-3 text-sm space-y-1">
                    <Row label="Carrier" value={order.shippingInfo.carrier || "—"} />
                    <Row label="Tracking" value={order.shippingInfo.trackingNumber} />
                    {order.shippingInfo.trackingUrl && (
                      <a href={order.shippingInfo.trackingUrl} target="_blank" rel="noopener noreferrer"
                        className="text-brand-accent text-xs hover:underline flex items-center gap-1">
                        <Eye size={11} /> Track Shipment
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── ITEMS tab ───────────────────────────────────────────── */}
          {activeTab === "items" && (
            <div className="p-5 space-y-3">
              {order.items?.map((item) => (
                <div key={item._id} className="bg-gray-800/60 border border-white/5 rounded-xl p-3 flex gap-3">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-700 shrink-0 border border-white/10">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-xl">🐾</div>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white leading-tight truncate">{item.name}</p>
                    <p className="text-[10px] text-gray-500 font-mono mt-0.5">{item.sku || item.slug}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">{formatPrice(item.price)} × {item.quantity}</span>
                      <span className="text-sm font-bold text-white">{formatPrice(item.subtotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {order.customerNote && (
                <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-xl p-3">
                  <p className="text-[10px] text-yellow-600 uppercase tracking-wider mb-1">Customer Note</p>
                  <p className="text-sm text-yellow-300">{order.customerNote}</p>
                </div>
              )}
            </div>
          )}

          {/* ── TIMELINE tab ────────────────────────────────────────── */}
          {activeTab === "timeline" && (
            <div className="p-5">
              {!order.timeline?.length ? (
                <p className="text-sm text-gray-600 text-center py-8">No timeline events</p>
              ) : (
                <div className="relative pl-5 space-y-4">
                  {/* Vertical line */}
                  <div className="absolute left-1.5 top-2 bottom-2 w-px bg-white/10" />
                  {[...order.timeline].reverse().map((evt, i) => (
                    <div key={i} className="relative">
                      <div className={cn(
                        "absolute -left-5 top-1.5 w-3 h-3 rounded-full border-2",
                        i === 0 ? "bg-brand-accent border-brand-accent" : "bg-gray-700 border-gray-600"
                      )} />
                      <div className="bg-gray-800/60 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className={cn(
                            "text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize",
                            STATUS_STYLE[evt.status] ?? "bg-gray-700 text-gray-400 border-gray-600"
                          )}>
                            {evt.status?.replace(/_/g, " ")}
                          </span>
                          <span className="text-[10px] text-gray-600">{timeAgo(evt.timestamp)}</span>
                        </div>
                        <p className="text-xs text-gray-400">{evt.message}</p>
                        {evt.actor && evt.actor !== "system" && (
                          <p className="text-[10px] text-gray-600 mt-0.5">by {evt.actor}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── UPDATE tab ──────────────────────────────────────────── */}
          {activeTab === "update" && (
            <div className="p-5 space-y-4">
              <div>
                <Label className="text-xs text-gray-400 mb-1.5 block">New Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="bg-gray-800 border-white/10 text-white rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-white/10 text-white">
                    {UPDATABLE_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">
                        {s.replace(/_/g, " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Shipping fields — only when transitioning to "shipped" */}
              <AnimatePresence>
                {newStatus === "shipped" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden space-y-3"
                  >
                    <div className="bg-indigo-900/20 border border-indigo-700/30 rounded-xl p-3 text-xs text-indigo-400">
                      <Truck size={12} className="inline mr-1" />
                      Shipping details — tracking number is required.
                    </div>
                    <div>
                      <Label className="text-xs text-gray-400 mb-1.5 block">Carrier *</Label>
                      <Input value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="Delhivery / Blue Dart / Xpressbees" className="bg-gray-800 border-white/10 text-white rounded-xl h-10" />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-400 mb-1.5 block">Tracking Number *</Label>
                      <Input value={trackingNum} onChange={(e) => setTrackingNum(e.target.value)} placeholder="DL12345678IN" className="bg-gray-800 border-white/10 text-white rounded-xl h-10 font-mono" />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-400 mb-1.5 block">Tracking URL</Label>
                      <Input value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} placeholder="https://..." className="bg-gray-800 border-white/10 text-white rounded-xl h-10" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <Label className="text-xs text-gray-400 mb-1.5 block">Admin Note (shown in timeline)</Label>
                <Textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Optional internal note about this status change…"
                  rows={3}
                  className="bg-gray-800 border-white/10 text-white rounded-xl resize-none text-sm"
                />
              </div>

              {updateErr && (
                <div className="bg-red-900/30 border border-red-700/40 rounded-xl p-3 text-sm text-red-400 flex items-center gap-2">
                  <AlertTriangle size={13} />
                  {updateErr}
                </div>
              )}

              <Button
                onClick={handleUpdateStatus}
                disabled={updating || (newStatus === order.status && !adminNote)}
                className="btn-accent rounded-xl w-full gap-2 h-11"
              >
                {updating ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                {updating ? "Updating…" : "Apply Update"}
              </Button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Helper: key-value row ─────────────────────────────────────────────── */
function Row({ label, value, valueClass }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-500">{label}</span>
      <span className={cn("text-gray-300", valueClass)}>{value}</span>
    </div>
  );
}

/* ── Sort header ────────────────────────────────────────────────────────── */
function SortHeader({ col, label, sortBy, sortDir, onSort }) {
  const active = sortBy === col;
  return (
    <th
      onClick={() => onSort(col)}
      className="text-left px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap cursor-pointer hover:text-gray-300 select-none transition-colors"
    >
      <span className="flex items-center gap-1">
        {label}
        {active
          ? sortDir === "asc" ? <ChevronUp size={11} className="text-brand-accent" /> : <ChevronDown size={11} className="text-brand-accent" />
          : <ChevronDown size={11} className="text-gray-700" />
        }
      </span>
    </th>
  );
}

/* ── Main page ──────────────────────────────────────────────────────────── */
function AdminOrdersInner() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const [orders,       setOrders]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [emailSearch,  setEmailSearch]  = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") ?? "all");
  const [sortBy,       setSortBy]       = useState("createdAt");
  const [sortDir,      setSortDir]      = useState("desc");
  const [page,         setPage]         = useState(1);
  const [total,        setTotal]        = useState(0);
  const [selectedOrder,setSelected]     = useState(null);
  const [toast,        setToast]        = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/orders", {
        params: {
          status:  statusFilter !== "all" ? statusFilter : undefined,
          email:   emailSearch || undefined,
          sortBy,
          order:   sortDir,
          page,
          limit:   LIMIT,
        },
      });
      setOrders(res.data.data ?? []);
      setTotal(res.data.pagination?.total ?? 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, emailSearch, sortBy, sortDir, page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleSort = (col) => {
    if (sortBy === col) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("desc"); }
    setPage(1);
  };

  const handleStatusTab = (s) => { setStatusFilter(s); setPage(1); };

  const handleStatusUpdated = () => {
    showToast("Order status updated successfully.");
    fetchOrders();
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-xl text-white">Orders</h1>
          <p className="text-xs text-gray-500 mt-0.5">{total} order{total !== 1 ? "s" : ""}</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchOrders} className="border-white/10 text-gray-400 hover:text-white rounded-xl h-9 gap-2">
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          Refresh
        </Button>
      </div>

      {/* ── Status tabs ──────────────────────────────────────────────── */}
      <div className="flex gap-1.5 flex-wrap">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => handleStatusTab(tab.value)}
            className={cn(
              "px-3 py-1.5 text-xs rounded-xl font-semibold transition-all border",
              statusFilter === tab.value
                ? "bg-brand-accent text-white border-brand-accent"
                : "border-white/10 text-gray-400 hover:text-white hover:border-white/30"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Search ───────────────────────────────────────────────────── */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative max-w-xs flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <Input
            value={emailSearch}
            onChange={(e) => { setEmailSearch(e.target.value); setPage(1); }}
            placeholder="Search by customer email…"
            className="pl-9 bg-gray-800 border-white/10 text-white rounded-xl h-10 text-sm"
          />
          {emailSearch && (
            <button onClick={() => setEmailSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <div className="bg-gray-800/60 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="border-b border-white/10">
                <SortHeader col="orderNumber" label="Order #"   sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Customer</th>
                <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Items</th>
                <SortHeader col="total"       label="Total"     sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Payment</th>
                <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                <SortHeader col="createdAt"   label="Date"      sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="px-4 py-3 w-12 text-right text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(LIMIT)].map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {[...Array(8)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-700/60 rounded animate-pulse" style={{ width: `${50 + Math.random() * 40}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <Package size={32} className="mx-auto mb-3 text-gray-600" />
                    <p className="text-sm text-gray-500">
                      {emailSearch || statusFilter !== "all" ? "No orders match your filters." : "No orders yet."}
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <motion.tr
                    key={order._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => setSelected(order)}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    {/* Order # */}
                    <td className="px-4 py-3 font-mono text-xs font-bold text-brand-accent whitespace-nowrap">
                      {order.orderNumber}
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-white leading-tight">{order.customerInfo?.name}</p>
                      <p className="text-[10px] text-gray-500 truncate max-w-[160px]">{order.customerInfo?.email}</p>
                    </td>

                    {/* Items */}
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {order.items?.length ?? 0}
                    </td>

                    {/* Total */}
                    <td className="px-4 py-3 text-sm font-bold text-white whitespace-nowrap">
                      {formatPrice(order.total)}
                    </td>

                    {/* Payment */}
                    <td className="px-4 py-3">
                      <span className={cn(
                        "text-[10px] font-semibold",
                        order.isPaid ? "text-green-400" : "text-yellow-400"
                      )}>
                        {order.isPaid ? "✓ Paid" : "⋯ Pending"}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize whitespace-nowrap", STATUS_STYLE[order.status] ?? "bg-gray-700 text-gray-400 border-gray-600")}>
                        {order.status?.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 text-[11px] text-gray-500 whitespace-nowrap">
                      {timeAgo(order.createdAt)}
                    </td>

                    {/* Arrow */}
                    <td className="px-4 py-3 text-right">
                      <ChevronRight size={14} className="text-gray-600 ml-auto" />
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/10">
            <p className="text-xs text-gray-500">
              {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
            </p>
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
                className="border-white/10 text-gray-400 hover:text-white rounded-lg h-8 px-3 text-xs">
                ← Prev
              </Button>
              {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={cn(
                      "w-8 h-8 rounded-lg text-xs font-medium transition-colors",
                      page === p ? "bg-brand-accent text-white" : "text-gray-500 hover:text-white hover:bg-white/10"
                    )}
                  >
                    {p}
                  </button>
                );
              })}
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}
                className="border-white/10 text-gray-400 hover:text-white rounded-lg h-8 px-3 text-xs">
                Next →
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Order detail panel ───────────────────────────────────────── */}
      <AnimatePresence>
        {selectedOrder && (
          <OrderDetailPanel
            order={selectedOrder}
            onClose={() => setSelected(null)}
            onStatusUpdated={handleStatusUpdated}
          />
        )}
      </AnimatePresence>

      {/* ── Toast ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className={cn(
              "fixed bottom-6 right-6 z-[1070] px-4 py-3 rounded-xl shadow-2xl text-sm font-medium flex items-center gap-2 border",
              toast.type === "error"
                ? "bg-red-900/80 text-red-300 border-red-700/50"
                : "bg-green-900/80 text-green-300 border-green-700/50"
            )}
          >
            {toast.type === "error" ? <AlertTriangle size={14} /> : <Check size={14} />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
        <div className="w-6 h-6 rounded-full border-2 border-t-brand-accent animate-spin" />
      </div>
    }>
      <AdminOrdersInner />
    </Suspense>
  );
}
