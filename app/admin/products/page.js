"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Pencil, Trash2, X, Loader2,
  Package, ChevronUp, ChevronDown, AlertTriangle,
  Upload, Eye, EyeOff, RotateCcw, Check, Star,
  Image as ImageIcon, Tag, DollarSign, Archive,
} from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver }  from "@hookform/resolvers/zod";
import { Button }       from "@/components/ui/button";
import { Input }        from "@/components/ui/input";
import { Label }        from "@/components/ui/label";
import { Textarea }     from "@/components/ui/textarea";
import { Badge }        from "@/components/ui/badge";
import { Separator }    from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn, formatPrice } from "@/lib/utils";
import { createProductSchema } from "@/validators";
import axiosInstance from "@/lib/axios";

export const metadata = { title: "Admin — Products" };

/* ── Constants ──────────────────────────────────────────────────────────── */
const CATEGORIES = [
  "collars","harnesses","leashes","beds","bowls",
  "toys","grooming","apparel","accessories","other",
];

const STATUS_STYLE = {
  active:       "bg-green-900/40 text-green-400 border-green-700/40",
  draft:        "bg-gray-700 text-gray-400 border-gray-600",
  archived:     "bg-red-900/40 text-red-400 border-red-700/40",
  out_of_stock: "bg-yellow-900/40 text-yellow-400 border-yellow-700/40",
};

const SORT_COLS = ["name","price","stock","rating","createdAt","purchases"];
const LIMIT     = 15;

/* ── Product form modal ──────────────────────────────────────────────────── */
function ProductModal({ product, onClose, onSaved }) {
  const isEdit = !!product?._id;
  const [serverError, setServerError] = useState("");
  const [activeTab, setActiveTab]     = useState("basic");

  const defaultValues = isEdit ? {
    name:             product.name,
    shortDescription: product.shortDescription ?? "",
    description:      product.description ?? "",
    price:            product.price,
    comparePrice:     product.comparePrice ?? "",
    costPrice:        product.costPrice ?? "",
    category:         product.category,
    stock:            product.stock,
    isFeatured:       !!product.isFeatured,
    isActive:         product.isActive !== false,
    freeShipping:     !!product.freeShipping,
    tags:             Array.isArray(product.tags) ? product.tags.join(", ") : (product.tags ?? ""),
    images:           Array.isArray(product.images) ? product.images.join("\n") : "",
  } : {
    isActive: true,
    isFeatured: false,
    freeShipping: false,
    stock: 0,
    price: "",
    category: "",
  };

  const { register, handleSubmit, control, setValue, watch,
    formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(isEdit ? createProductSchema.partial() : createProductSchema),
    defaultValues,
  });

  const onSubmit = async (raw) => {
    setServerError("");
    const payload = {
      ...raw,
      price:        Number(raw.price),
      comparePrice: raw.comparePrice ? Number(raw.comparePrice) : null,
      costPrice:    raw.costPrice    ? Number(raw.costPrice)    : undefined,
      stock:        Number(raw.stock),
      tags: typeof raw.tags === "string"
        ? raw.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [],
      images: typeof raw.images === "string"
        ? raw.images.split("\n").map((l) => l.trim()).filter(Boolean)
        : [],
    };

    try {
      if (isEdit) {
        await axiosInstance.put(`/products/${product._id}`, payload);
      } else {
        await axiosInstance.post("/products", payload);
      }
      onSaved();
      onClose();
    } catch (e) {
      setServerError(e.message ?? "Save failed. Please try again.");
    }
  };

  const TABS = [
    { id: "basic",    label: "Basic Info" },
    { id: "pricing",  label: "Pricing" },
    { id: "media",    label: "Media & Tags" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/75 z-[1050] flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.94, y: 20 }}
        transition={{ duration: 0.2 }}
        className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
          <div>
            <h2 className="font-heading font-bold text-white">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h2>
            {isEdit && (
              <p className="text-[11px] text-gray-500 mt-0.5 font-mono">{product.slug}</p>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 px-6 pt-3 pb-0 border-b border-white/10 shrink-0 overflow-x-auto scrollbar-hide">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-all whitespace-nowrap",
                activeTab === tab.id
                  ? "border-brand-accent text-brand-accent"
                  : "border-transparent text-gray-500 hover:text-gray-300"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable form body */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-4">

            {/* ── BASIC INFO tab ──────────────────────────────────────── */}
            {activeTab === "basic" && (
              <>
                <FormField label="Product Name *" error={errors.name?.message}>
                  <Input {...register("name")} placeholder="Heritage Leather Collar" className={inputCls(errors.name)} />
                </FormField>
                <FormField label="Short Description" error={errors.shortDescription?.message}>
                  <Input {...register("shortDescription")} placeholder="One-line product summary" className={inputCls()} />
                </FormField>
                <FormField label="Full Description *" error={errors.description?.message}>
                  <Textarea {...register("description")} rows={5} placeholder="Detailed product description with features, materials, and care instructions…" className={cn(inputCls(errors.description), "resize-none")} />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Category *" error={errors.category?.message}>
                    <Controller name="category" control={control} render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value ?? ""}>
                        <SelectTrigger className={inputCls(errors.category)}>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-white/10 text-white">
                          {CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )} />
                  </FormField>
                  <FormField label="Stock Quantity *" error={errors.stock?.message}>
                    <Input {...register("stock")} type="number" min="0" placeholder="0" className={inputCls(errors.stock)} />
                  </FormField>
                </div>
              </>
            )}

            {/* ── PRICING tab ─────────────────────────────────────────── */}
            {activeTab === "pricing" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Selling Price (₹) *" error={errors.price?.message}>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                      <Input {...register("price")} type="number" step="0.01" min="0" placeholder="1299" className={cn(inputCls(errors.price), "pl-7")} />
                    </div>
                  </FormField>
                  <FormField label="Compare-at Price (₹)" error={errors.comparePrice?.message}>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                      <Input {...register("comparePrice")} type="number" step="0.01" min="0" placeholder="1699 (optional)" className={cn(inputCls(), "pl-7")} />
                    </div>
                  </FormField>
                </div>
                <FormField label="Cost Price (₹) — internal only" error={errors.costPrice?.message}>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                    <Input {...register("costPrice")} type="number" step="0.01" min="0" placeholder="Cost price for margin calculation" className={cn(inputCls(), "pl-7")} />
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1">Never shown to customers.</p>
                </FormField>
                <div className="bg-gray-800/60 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-2">Margin preview</p>
                  <MarginPreview watch={watch} />
                </div>
              </>
            )}

            {/* ── MEDIA & TAGS tab ─────────────────────────────────────── */}
            {activeTab === "media" && (
              <>
                <FormField label="Image URLs (one per line)" error={errors.images?.message}>
                  <Textarea
                    {...register("images")}
                    rows={5}
                    placeholder={"https://example.com/image1.jpg\nhttps://example.com/image2.jpg"}
                    className={cn(inputCls(), "resize-none font-mono text-xs")}
                  />
                  <p className="text-[11px] text-gray-600 mt-1">First image is the primary product photo. Max 10 images.</p>
                </FormField>
                <FormField label="Tags (comma-separated)">
                  <Input {...register("tags")} placeholder="leather, premium, collar, handcrafted" className={inputCls()} />
                  <p className="text-[11px] text-gray-600 mt-1">Improves search discoverability.</p>
                </FormField>
              </>
            )}

            {/* ── SETTINGS tab ────────────────────────────────────────── */}
            {activeTab === "settings" && (
              <div className="space-y-3">
                {[
                  { name: "isActive",    label: "Active (visible in store)",  desc: "Hidden products cannot be purchased." },
                  { name: "isFeatured",  label: "Featured product",           desc: "Appears in Featured Products section on homepage." },
                  { name: "freeShipping",label: "Free shipping on this item", desc: "Overrides the global ₹999 free-shipping threshold." },
                ].map((opt) => (
                  <label key={opt.name} className="flex items-start gap-3 p-4 bg-gray-800/60 border border-white/5 rounded-xl cursor-pointer hover:border-white/20 transition-colors">
                    <Controller name={opt.name} control={control} render={({ field }) => (
                      <div
                        className={cn(
                          "mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                          field.value ? "bg-brand-accent border-brand-accent" : "border-gray-600 bg-transparent"
                        )}
                        onClick={() => field.onChange(!field.value)}
                      >
                        {field.value && <Check size={11} className="text-white" />}
                      </div>
                    )} />
                    <div>
                      <p className="text-sm font-medium text-white">{opt.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {serverError && (
              <div className="bg-red-900/30 border border-red-700/40 rounded-xl p-3 text-sm text-red-400">
                {serverError}
              </div>
            )}
          </div>

          {/* Sticky footer */}
          <div className="sticky bottom-0 bg-gray-900 border-t border-white/10 px-6 py-4 flex gap-3 shrink-0">
            <Button type="button" variant="outline" onClick={onClose} className="border-white/10 text-gray-400 hover:text-white rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="btn-accent rounded-xl gap-2 flex-1">
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              {isEdit ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

/* ── Margin preview ─────────────────────────────────────────────────────── */
function MarginPreview({ watch }) {
  const price    = parseFloat(watch("price"))    || 0;
  const cost     = parseFloat(watch("costPrice")) || 0;
  const compare  = parseFloat(watch("comparePrice")) || 0;

  if (!price) return <p className="text-xs text-gray-600">Enter prices to see margin</p>;

  const margin    = cost > 0 ? ((price - cost) / price * 100).toFixed(1) : null;
  const discount  = compare > price ? Math.round((compare - price) / compare * 100) : 0;

  return (
    <div className="flex gap-6 text-xs">
      <div>
        <p className="text-gray-600">Selling Price</p>
        <p className="font-bold text-white">{formatPrice(price)}</p>
      </div>
      {cost > 0 && (
        <div>
          <p className="text-gray-600">Gross Margin</p>
          <p className={cn("font-bold", parseFloat(margin) > 40 ? "text-green-400" : parseFloat(margin) > 20 ? "text-yellow-400" : "text-red-400")}>
            {margin}%
          </p>
        </div>
      )}
      {discount > 0 && (
        <div>
          <p className="text-gray-600">Discount Badge</p>
          <p className="font-bold text-brand-accent">-{discount}%</p>
        </div>
      )}
    </div>
  );
}

/* ── Delete confirm ─────────────────────────────────────────────────────── */
function DeleteConfirm({ product, onConfirm, onCancel, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/75 z-[1060] flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.94 }} animate={{ scale: 1 }}
        className="bg-gray-900 border border-white/10 rounded-2xl p-6 max-w-sm w-full text-center"
      >
        <div className="w-14 h-14 rounded-full bg-red-900/30 border border-red-700/40 flex items-center justify-center mx-auto mb-4">
          <Archive size={24} className="text-red-400" />
        </div>
        <h3 className="font-heading font-bold text-white mb-2">Archive &ldquo;{product.name}&rdquo;?</h3>
        <p className="text-sm text-gray-400 leading-relaxed mb-5">
          The product will be hidden from the store and marked as archived. All order history is preserved. You can restore it later by editing the product status.
        </p>
        <div className="flex gap-3">
          <Button variant="outline" onClick={onCancel} className="flex-1 border-white/10 text-gray-400 hover:text-white rounded-xl">
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={loading} className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl gap-2">
            {loading && <Loader2 size={13} className="animate-spin" />}
            Archive
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Sortable column header ─────────────────────────────────────────────── */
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

/* ── Form field wrapper ─────────────────────────────────────────────────── */
function FormField({ label, error, children }) {
  return (
    <div>
      <Label className="text-xs font-semibold text-gray-400 mb-1.5 block">{label}</Label>
      {children}
      {error && <p className="text-red-400 text-xs mt-1 flex items-center gap-1"><AlertTriangle size={11} />{error}</p>}
    </div>
  );
}

/* ── Input class helper ─────────────────────────────────────────────────── */
const inputCls = (err) => cn(
  "bg-gray-800 border-white/10 text-white placeholder:text-gray-600 rounded-xl h-11",
  "focus:border-brand-accent/50 focus:ring-brand-accent/20",
  err && "border-red-500/60"
);

/* ── Main page ──────────────────────────────────────────────────────────── */
export default function AdminProductsPage() {
  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState("");
  const [sortBy, setSortBy]             = useState("createdAt");
  const [sortDir, setSortDir]           = useState("desc");
  const [categoryFilter, setCatFilter]  = useState("");
  const [page, setPage]                 = useState(1);
  const [total, setTotal]               = useState(0);
  const [showModal, setShowModal]       = useState(false);
  const [editTarget, setEditTarget]     = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [toast, setToast]               = useState(null);

  const searchTimeout = useRef(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/products", {
        params: {
          search:   search || undefined,
          category: categoryFilter || undefined,
          sortBy,
          order:    sortDir,
          page,
          limit:    LIMIT,
        },
      });
      setProducts(res.data.data ?? []);
      setTotal(res.data.pagination?.total ?? 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, sortBy, sortDir, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage(1);
  };

  const handleSort = (col) => {
    if (sortBy === col) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("desc"); }
    setPage(1);
  };

  const openAdd  = () => { setEditTarget(null); setShowModal(true); };
  const openEdit = (p)  => { setEditTarget(p);   setShowModal(true); };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await axiosInstance.delete(`/products/${deleteTarget._id}`);
      showToast(`"${deleteTarget.name}" archived successfully.`);
      setDeleteTarget(null);
      fetchProducts();
    } catch (e) {
      showToast(e.message ?? "Archive failed.", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleSaved = () => {
    showToast(editTarget ? "Product updated!" : "Product created!");
    fetchProducts();
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-xl text-white">Products</h1>
          <p className="text-xs text-gray-500 mt-0.5">{total} products in catalogue</p>
        </div>
        <Button onClick={openAdd} className="btn-accent rounded-xl gap-2 shrink-0 h-10">
          <Plus size={15} /> Add Product
        </Button>
      </div>

      {/* ── Filters bar ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <Input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name or tag…"
            className="pl-9 bg-gray-800 border-white/10 text-white rounded-xl h-10 text-sm"
          />
          {search && (
            <button onClick={() => handleSearchChange("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
              <X size={13} />
            </button>
          )}
        </div>

        {/* Category filter */}
        <Select value={categoryFilter} onValueChange={(v) => { setCatFilter(v === "all" ? "" : v); setPage(1); }}>
          <SelectTrigger className="w-40 bg-gray-800 border-white/10 text-sm text-white rounded-xl h-10">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-white/10 text-white">
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
          </SelectContent>
        </Select>

        {/* Refresh */}
        <Button variant="outline" size="icon" onClick={fetchProducts} className="border-white/10 text-gray-400 hover:text-white rounded-xl h-10 w-10 shrink-0">
          <RotateCcw size={14} className={loading ? "animate-spin" : ""} />
        </Button>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <div className="bg-gray-800/60 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="border-b border-white/10">
                <SortHeader col="name"      label="Product"  sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortHeader col="category"  label="Category" sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortHeader col="price"     label="Price"    sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortHeader col="stock"     label="Stock"    sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="text-left px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                <SortHeader col="rating"    label="Rating"   sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <SortHeader col="purchases" label="Sold"     sortBy={sortBy} sortDir={sortDir} onSort={handleSort} />
                <th className="px-4 py-3 w-20 text-right text-[10px] font-bold text-gray-500 uppercase tracking-widest">Actions</th>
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
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <Package size={32} className="mx-auto mb-3 text-gray-600" />
                    <p className="text-sm text-gray-500">
                      {search || categoryFilter ? "No products match your filters." : "No products yet. Add your first one!"}
                    </p>
                    {!search && !categoryFilter && (
                      <Button onClick={openAdd} className="btn-accent rounded-xl gap-2 mt-4 h-9 text-sm">
                        <Plus size={14} /> Add Product
                      </Button>
                    )}
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <motion.tr
                    key={p._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    {/* Product name + thumbnail */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-gray-700 shrink-0 border border-white/10">
                          {p.images?.[0] ? (
                            <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-base">🐾</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate max-w-[180px]">{p.name}</p>
                          <p className="text-[10px] text-gray-600 font-mono truncate max-w-[180px]">{p.sku || p.slug}</p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-400 capitalize">{p.category}</span>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-white">{formatPrice(p.price)}</p>
                      {p.comparePrice > p.price && (
                        <p className="text-[10px] text-gray-600 line-through">{formatPrice(p.comparePrice)}</p>
                      )}
                    </td>

                    {/* Stock */}
                    <td className="px-4 py-3">
                      <span className={cn(
                        "text-sm font-bold",
                        p.stock === 0 ? "text-red-400" : p.stock <= 5 ? "text-yellow-400" : "text-green-400"
                      )}>
                        {p.stock}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize whitespace-nowrap", STATUS_STYLE[p.status] ?? "bg-gray-700 text-gray-400 border-gray-600")}>
                        {p.status?.replace(/_/g, " ")}
                      </span>
                    </td>

                    {/* Rating */}
                    <td className="px-4 py-3">
                      {p.reviewCount > 0 ? (
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Star size={10} className="text-brand-accent fill-brand-accent" />
                          {p.rating} <span className="text-gray-600">({p.reviewCount})</span>
                        </div>
                      ) : <span className="text-gray-700 text-xs">—</span>}
                    </td>

                    {/* Sold */}
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold text-white">{p.purchases ?? 0}</span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
                          title="Edit product"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Archive product"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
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
              Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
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

      {/* ── Modals ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <ProductModal
            product={editTarget}
            onClose={() => { setShowModal(false); setEditTarget(null); }}
            onSaved={handleSaved}
          />
        )}
        {deleteTarget && (
          <DeleteConfirm
            product={deleteTarget}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
            loading={deleteLoading}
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
