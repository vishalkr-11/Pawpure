"use client";

import { Toaster } from "@/components/ui/toast";
import CartDrawer from "@/components/cart/CartDrawer";

/**
 * Providers
 *
 * Wraps the app with all client-side providers:
 * - Toaster (shadcn toast notifications)
 * - CartDrawer (portal-mounted, available globally)
 *
 * Zustand stores are singletons and don't need a React context Provider.
 * Import useCartStore / useUIStore directly in any client component.
 */
export default function Providers({ children }) {
  return (
    <>
      {children}

      {/* Global cart drawer — rendered at root so it overlays everything */}
      <CartDrawer />

      {/* Toast notification outlet */}
      <Toaster />
    </>
  );
}
