import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * useCartStore
 *
 * Persisted to localStorage under "pawpure-cart".
 * Survives page refreshes and browser restarts.
 *
 * CartItem shape:
 * {
 *   _id:      string   (product ID)
 *   name:     string
 *   slug:     string
 *   price:    number
 *   image:    string | null
 *   quantity: number
 * }
 */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      /* ── Add or increment ─────────────────────────────────────────── */
      addItem: (product, quantity = 1) => {
        const { items } = get();
        const existing = items.find((i) => i._id === product._id);

        if (existing) {
          set({
            items: items.map((i) =>
              i._id === product._id
                ? { ...i, quantity: i.quantity + quantity }
                : i
            ),
          });
        } else {
          set({
            items: [
              ...items,
              {
                _id:      product._id,
                name:     product.name,
                slug:     product.slug,
                price:    product.price,
                image:    product.image ?? null,
                quantity,
              },
            ],
          });
        }
      },

      /* ── Remove entirely ──────────────────────────────────────────── */
      removeItem: (id) =>
        set({ items: get().items.filter((i) => i._id !== id) }),

      /* ── Set absolute quantity (qty <= 0 removes the item) ─────────── */
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          set({ items: get().items.filter((i) => i._id !== id) });
        } else {
          set({
            items: get().items.map((i) =>
              i._id === id ? { ...i, quantity } : i
            ),
          });
        }
      },

      /* ── Wipe cart ────────────────────────────────────────────────── */
      clearCart: () => set({ items: [] }),

      /* ── Computed getters (call inline, not as Zustand state) ──────── */
      get totalItems() {
        return get().items.reduce((n, i) => n + i.quantity, 0);
      },
      get subtotal() {
        return get().items.reduce((n, i) => n + i.price * i.quantity, 0);
      },
    }),
    {
      name:    "pawpure-cart",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} }
      ),
      // Only persist items — not transient UI state
      partialize: (state) => ({ items: state.items }),
    }
  )
);
