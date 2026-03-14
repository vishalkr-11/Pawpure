import { create } from "zustand";

/**
 * useUIStore
 *
 * NOT persisted — resets on page load.
 * Manages transient UI state: cart drawer, search query, filters.
 */
export const useUIStore = create((set, get) => ({
  /* ── Cart drawer ──────────────────────────────────────────────────── */
  cartDrawerOpen:  false,
  openCartDrawer:  () => set({ cartDrawerOpen: true }),
  closeCartDrawer: () => set({ cartDrawerOpen: false }),
  toggleCartDrawer: () => set((s) => ({ cartDrawerOpen: !s.cartDrawerOpen })),

  /* ── Shop search & filters ────────────────────────────────────────── */
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),
  clearSearch: () => set({ searchQuery: "" }),

  activeFilters: {
    category:  [],
    minPrice:  null,
    maxPrice:  null,
    rating:    null,
    inStock:   false,
    sortBy:    "createdAt",
    sortOrder: "desc",
  },

  setFilter: (key, value) =>
    set((s) => ({
      activeFilters: { ...s.activeFilters, [key]: value },
    })),

  toggleCategoryFilter: (category) =>
    set((s) => {
      const cats = s.activeFilters.category;
      const next = cats.includes(category)
        ? cats.filter((c) => c !== category)
        : [...cats, category];
      return { activeFilters: { ...s.activeFilters, category: next } };
    }),

  clearFilters: () =>
    set({
      activeFilters: {
        category:  [],
        minPrice:  null,
        maxPrice:  null,
        rating:    null,
        inStock:   false,
        sortBy:    "createdAt",
        sortOrder: "desc",
      },
    }),

  /* ── Toast / notification queue ──────────────────────────────────── */
  toasts: [],
  addToast: (toast) =>
    set((s) => ({
      toasts: [
        ...s.toasts,
        { id: Date.now(), ...toast },
      ],
    })),
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
