import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Breadcrumb({ items = [], className }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center flex-wrap gap-1 text-xs text-muted-foreground", className)}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight size={12} className="text-gray-300 shrink-0" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-brand-primary transition-colors capitalize">
              {item.label}
            </Link>
          ) : (
            <span className="text-brand-primary font-medium capitalize line-clamp-1 max-w-[200px]">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ title, subtitle, breadcrumbs = [], className }) {
  return (
    <div className={cn("bg-brand-secondary border-b border-border", className)}>
      <div className="container mx-auto py-8">
        {breadcrumbs.length > 0 && (
          <Breadcrumb items={breadcrumbs} className="mb-3" />
        )}
        <h1 className="font-heading font-bold text-2xl md:text-3xl text-brand-primary">{title}</h1>
        {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}

export default Breadcrumb;
