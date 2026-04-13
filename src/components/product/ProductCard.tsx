import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../../types/domain";
import { ProductPrice } from "./ProductPrice";
import { useCart } from "../../features/cart/hooks/useCart";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const cover = useMemo(() => product.images?.find((item) => item.is_cover)?.image_path ?? product.images?.[0]?.image_path ?? "", [product.images]);
  const [imageSrc, setImageSrc] = useState(cover);
  const finalPrice = product.sale_price_egp ?? product.price_egp;
  const discountPercent =
    product.sale_price_egp && product.sale_price_egp < product.price_egp
      ? Math.round(((product.price_egp - product.sale_price_egp) / product.price_egp) * 100)
      : 0;

  const fallbackImage = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1200&auto=format&fit=crop";

  useEffect(() => {
    setImageSrc(cover);
  }, [cover]);

  return (
    <article className="group reveal-up overflow-hidden rounded-3xl bg-surface-container-low p-3 shadow-soft transition-all duration-500 hover:-translate-y-1">
      <Link to={`/products/${product.slug}`} className="relative block overflow-hidden rounded-2xl bg-surface-container-high">
        {discountPercent > 0 ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">خصم {discountPercent}%</span>
        ) : null}
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.name_ar}
            className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-105"
            loading="lazy"
            onError={() => setImageSrc(fallbackImage)}
          />
        ) : (
          <div className="aspect-[3/4] w-full bg-surface" />
        )}
      </Link>

      <div className="px-1 pb-2 pt-4">
        <h3 className="mb-1 text-base font-bold text-on-surface">{product.name_ar}</h3>
        <p className="mb-3 text-sm text-on-surface-variant">{product.category ?? "أزياء مختارة"}</p>
        <div className="flex items-end justify-between gap-2">
          <ProductPrice price={product.price_egp} salePrice={product.sale_price_egp} size="large" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                addItem({
                  id: product.id,
                  slug: product.slug,
                  name: product.name_ar,
                  image: cover ?? "",
                  price: finalPrice,
                })
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface text-on-surface transition hover:bg-surface-container-high"
              aria-label="إضافة إلى السلة"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H7" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="10" cy="19" r="1.6" />
                <circle cx="17" cy="19" r="1.6" />
              </svg>
            </button>
            <Link
              to={`/products/${product.slug}`}
              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition hover:opacity-90"
            >
              عرض المنتج
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
