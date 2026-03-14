"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("[Global Error]", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">😿</div>
        <h1 className="font-heading font-bold text-2xl text-brand-primary mb-3">
          Something went wrong
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-2">
          An unexpected error occurred. Our team has been notified.
        </p>
        {process.env.NODE_ENV === "development" && (
          <p className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2 mb-6 font-mono text-left">
            {error.message}
          </p>
        )}
        <div className="flex gap-3 justify-center mt-6">
          <Button onClick={reset} className="btn-accent rounded-xl gap-2">
            <RefreshCw size={14} /> Try Again
          </Button>
          <Button asChild variant="outline" className="rounded-xl gap-2">
            <Link href="/"><ArrowLeft size={14} /> Go Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
