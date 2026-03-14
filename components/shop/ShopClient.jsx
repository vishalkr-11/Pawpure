"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  SlidersHorizontal, X, ChevronDown, ChevronUp, Search, Loader2,
} from "lucide-react";
import { Button }    from "@/components/ui/button";
import { Input }     from "@/components/ui/input";
import { Badge }     from "@/components/ui/badge";
import { Checkbox }  from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProductGrid   from "@/components/shop/ProductGrid";
import { cn }        from "@/lib/utils";

const CATEGORIES = [
  { value: "collars",     label: "Collars",   emoji: "🏷️" },
  { value: "harnesses",   label: "Harnesses", emoji: "🦺" },
  { value: "leashes",     label: "Leashes",   emoji: "🪢" },
  { value: "beds",        label: "Beds",      emoji: "🛏️" },
  { value: "bowls",       label: "Bowls",     emoji: "🍜" },
  { value: "toys",        label: "Toys",      emoji: "🧸" },
  { value: "accessories", label: "Accessories", emoji: "✨" },
];

const SORT_OPTIONS = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "purchases_desc", label: "Best selling" },
  { value: "rating_desc",    label: "Top rated" },
  { value: "price_asc",      label: "Price: low to high" },
  { value: "price_desc",     label: "Price: high to low" },
  { value: "name_asc",       label: "Name A–Z" },
];

const PRICE_RANGES = [
  { label: "Under ₹500",       min: null,  max: 500  },
  { label: "₹500 – ₹1,000",   min: 500,   max: 1000 },
  { label: "₹1,000 – ₹2,000", min: 1000,  max: 2000 },
  { label: "Above ₹2,000",    min: 2000,  max: null },
];

export default function ShopClient({
  initialProducts,
  total,
  page,
  totalPages,
  categoryCounts,
  searchParams,
}) {
  const router         = useRouter();
  const pathname       = usePathname();
  const params         = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.search ?? "");

  // Active filter state derived from URL
  const activeCategory = searchParams.category ?? "";
  const activeSort     = `${searchParams.sortBy ?? "createdAt"}_${searchParams.order ?? "desc"}`;
  const activeMinPrice = searchParams.minPrice ?? "";
  const activeMaxPrice = searchParams.maxPrice ?? "";
  const activeInStock  = searchParams.inStock === "true";

  // Count active filters for the badge
  const filterCount = [
    activeCategory,
    activeMinPrice || activeMaxPrice,
    activeInStock,
  ].filter(Boolean).length;

  const updateParams = useCallback(
    (updates) => {
      const current = new URLSearchParams(params.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === null || v === "" || v === false) current.delete(k);
        else current.set(k, String(v));
      });
      current.set("page", "1"); // reset to page 1 on filter change
      startTransition(() => router.push(`${pathname}?${current.toString()}`));
    },
    [params, pathname, router]
  );

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput || null });
  };

  const handleSort = (val) => {
    const [sortBy, order] = val.split("_");
    updateParams({ sortBy, order });
  };

  const handleCategory = (val) => {
    updateParams({ category: activeCategory === val ? null : val });
  };

  const handlePriceRange = (range) => {
    const isSame = activeMinPrice === String(range.min ?? "") && activeMaxPrice === String(range.max ?? "");
    updateParams({
      minPrice: isSame ? null : (range.min ?? null),
      maxPrice: isSame ? null : (range.max ?? null),
    });
  };

  const handleInStock = () => updateParams({ inStock: !activeInStock || null });
  const clearAllFilters = () =>
    startTransition(() => router.push(pathname));

  // Sidebar content extracted so it can be used in both desktop + mobile
  const FiltersContent = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Category</p>
        <div className="space-y-1.5">
          {CATEGORIES.map((cat) => {
            const count   = categoryCounts[cat.value] ?? 0;
            const isActive = activeCategory === cat.value;
            return (
              <button
                key={cat.value}
                onClick={() => handleCategory(cat.value)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                  isActive
                    ? "bg-brand-primary text-white"
                    : "hover:bg-brand-secondary text-gray-700"
                )}
              >
                <span className="flex items-center gap-2">
                  <span>{cat.emoji}</span>
                  {cat.label}
                </span>
                <span className={cn("text-xs", isActive ? "text-white/70" : "text-muted-foreground")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* Price range */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Price</p>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const isActive =
              activeMinPrice === String(range.min ?? "") &&
              activeMaxPrice === String(range.max ?? "");
            return (
              <button
                key={range.label}
                onClick={() => handlePriceRange(range)}
                className={cn(
                  "w-full flex items-center px-3 py-2 rounded-lg text-sm transition-colors text-left",
                  isActive
                    ? "bg-brand-accent/10 text-brand-accent font-medium"
                    : "hover:bg-brand-secondary text-gray-700"
                )}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* In stock */}
      <div className="flex items-center gap-3">
        <Checkbox
          id="in-stock"
          checked={activeInStock}
          onCheckedChange={handleInStock}
        />
        <label htmlFor="in-stock" className="text-sm cursor-pointer text-gray-700">
          In stock only
        </label>
      </div>

      {filterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearAllFilters}
          className="w-full text-xs text-muted-foreground hover:text-destructive"
        >
          <X size={12} className="mr-1" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex gap-8">
      {/* ── Desktop sidebar ─────────────────────────────────────────── */}
      <aside className="hidden lg:block w-56 shrink-0">
        <div className="sticky top-24">
          <FiltersContent />
        </div>
      </aside>

      {/* ── Main content ────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0">
        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9 h-10 rounded-xl"
              />
            </div>
            <Button type="submit" className="btn-accent h-10 px-4 rounded-xl">
              Search
            </Button>
          </form>

          {/* Mobile filters toggle */}
          <Button
            variant="outline"
            className="lg:hidden gap-2 h-10 rounded-xl relative"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal size={15} />
            Filters
            {filterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-brand-accent text-white text-[10px] flex items-center justify-center font-bold">
                {filterCount}
              </span>
            )}
          </Button>

          <Select value={activeSort} onValueChange={handleSort}>
            <SelectTrigger className="w-full sm:w-48 h-10 rounded-xl">
              <SelectValue placeholder="Sort by…" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Active filter chips */}
        {(activeCategory || activeMinPrice || activeInStock || searchParams.search) && (
          <div className="flex flex-wrap gap-2 mb-5">
            {searchParams.search && (
              <Badge variant="secondary" className="gap-1 pr-1">
                &ldquo;{searchParams.search}&rdquo;
                <button onClick={() => { setSearchInput(""); updateParams({ search: null }); }} className="ml-1 hover:text-destructive"><X size={11} /></button>
              </Badge>
            )}
            {activeCategory && (
              <Badge variant="secondary" className="gap-1 pr-1 capitalize">
                {activeCategory}
                <button onClick={() => updateParams({ category: null })} className="ml-1 hover:text-destructive"><X size={11} /></button>
              </Badge>
            )}
            {(activeMinPrice || activeMaxPrice) && (
              <Badge variant="secondary" className="gap-1 pr-1">
                {activeMinPrice ? `₹${activeMinPrice}` : ""}{activeMinPrice && activeMaxPrice ? "–" : ""}
                {activeMaxPrice ? `₹${activeMaxPrice}` : "+"}
                <button onClick={() => updateParams({ minPrice: null, maxPrice: null })} className="ml-1 hover:text-destructive"><X size={11} /></button>
              </Badge>
            )}
            {activeInStock && (
              <Badge variant="secondary" className="gap-1 pr-1">
                In stock
                <button onClick={() => updateParams({ inStock: null })} className="ml-1 hover:text-destructive"><X size={11} /></button>
              </Badge>
            )}
          </div>
        )}

        {/* Result count + loading */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-muted-foreground">
            {isPending ? "Loading…" : `${total} product${total !== 1 ? "s" : ""}`}
          </p>
          {isPending && <Loader2 size={16} className="animate-spin text-brand-accent" />}
        </div>

        {/* Product grid */}
        <ProductGrid products={initialProducts} loading={isPending} columns={3} />

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => updateParams({ page: i + 1 })}
                className={cn(
                  "w-9 h-9 rounded-lg text-sm font-medium transition-colors",
                  page === i + 1
                    ? "bg-brand-primary text-white"
                    : "border border-border hover:bg-brand-secondary text-gray-700"
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Mobile filters drawer ────────────────────────────────────── */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-[1040]"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed right-0 top-0 h-full w-72 bg-white z-[1050] p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-heading font-bold text-brand-primary">Filters</h3>
                <Button variant="ghost" size="icon" onClick={() => setMobileFiltersOpen(false)}>
                  <X size={18} />
                </Button>
              </div>
              <FiltersContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
