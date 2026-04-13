import type { Product } from "../../types/domain";
import { ProductCard } from "./ProductCard";

type ProductGridProps = {
  products: Product[];
  isLoading?: boolean;
  compact?: boolean;
};

export function ProductGrid({ products, isLoading = false, compact = false }: ProductGridProps) {
  if (!isLoading && products.length === 0) {
    return (
      <div className="rounded-3xl bg-surface-container-low p-8 text-center shadow-soft">
        <h3 className="text-xl font-bold text-on-surface">لا توجد منتجات حالياً</h3>
        <p className="mt-2 text-sm text-on-surface-variant">سيتم عرض المنتجات هنا بعد إضافتها ونشرها من لوحة الإدارة.</p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 stagger ${compact ? "gap-4 lg:grid-cols-3 xl:grid-cols-4" : "gap-6 xl:grid-cols-3"}`}>
      {isLoading
        ? Array.from({ length: 6 }).map((_, index) => (
            <article key={`skeleton-${index}`} className="overflow-hidden rounded-3xl bg-surface-container-low p-3 shadow-soft">
              <div className="aspect-[3/4] animate-pulse rounded-2xl bg-surface-container-high" />
              <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-surface-container-high" />
              <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-surface-container-high" />
            </article>
          ))
        : products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
