// ─────────────────────────────────────────────────────────────────────────────
// Save as: app/not-found.js
// ─────────────────────────────────────────────────────────────────────────────

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Search } from "lucide-react";

export const metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl mb-6 select-none">🐾</div>
        <h1 className="font-heading font-bold text-4xl text-brand-primary mb-3">
          404 — Lost the trail
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          This page has wandered off somewhere. Even our best sniffers couldn't find it. Let's get you back on track.
        </p>
        <div className="flex flex-col xs:flex-row gap-3 justify-center">
          <Button asChild className="btn-accent rounded-xl gap-2">
            <Link href="/">
              <ArrowLeft size={15} /> Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl gap-2">
            <Link href="/shop">
              <Search size={15} /> Browse Products
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
