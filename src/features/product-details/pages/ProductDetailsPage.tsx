import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { ProductGallery } from "../../../components/product/ProductGallery";
import { ProductGrid } from "../../../components/product/ProductGrid";
import { ProductPrice } from "../../../components/product/ProductPrice";
import { useCart } from "../../cart/hooks/useCart";
import { useProductDetails } from "../hooks/useProductDetails";

export function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { product, relatedProducts, isLoading, error } = useProductDetails(slug);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");

  const variants = product?.variants ?? [];

  const activeVariants = useMemo(
    () => variants.filter((item) => item.is_active && item.stock_qty > 0),
    [variants],
  );

  const availableSizes = useMemo(() => Array.from(new Set(activeVariants.map((item) => item.size))).filter(Boolean), [activeVariants]);

  const availableColorsForSelectedSize = useMemo(() => {
    const source = selectedSize ? activeVariants.filter((item) => item.size === selectedSize) : activeVariants;
    return Array.from(new Set(source.map((item) => item.color))).filter(Boolean);
  }, [activeVariants, selectedSize]);

  const selectedVariant = useMemo(
    () => activeVariants.find((item) => item.size === selectedSize && item.color === selectedColor),
    [activeVariants, selectedColor, selectedSize],
  );

  const finalPrice = product ? product.sale_price_egp ?? product.price_egp : 0;
  const cover = product?.images?.find((img) => img.is_cover)?.image_path ?? product?.images?.[0]?.image_path ?? "";

  useEffect(() => {
    if (activeVariants.length === 0) {
      setSelectedSize("");
      setSelectedColor("");
      return;
    }

    const first = activeVariants[0];
    setSelectedSize(first.size);
    setSelectedColor(first.color);
    setQuantity(1);
  }, [activeVariants]);

  useEffect(() => {
    if (!selectedSize || activeVariants.length === 0) return;
    const hasSelection = activeVariants.some((item) => item.size === selectedSize && item.color === selectedColor);
    if (!hasSelection) {
      const fallback = activeVariants.find((item) => item.size === selectedSize);
      if (fallback) {
        setSelectedColor(fallback.color);
      }
    }
  }, [activeVariants, selectedColor, selectedSize]);

  const requiresVariantSelection = activeVariants.length > 0;
  const canAddToCart = !requiresVariantSelection || Boolean(selectedVariant);

  if (isLoading) {
    return (
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl bg-surface-container-low p-3 shadow-soft">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface-container-high" />
        </div>
        <div className="rounded-3xl bg-surface-container-low p-8 shadow-soft">
          <div className="mb-4 h-4 w-1/3 animate-pulse rounded bg-surface-container-high" />
          <div className="mb-4 h-9 w-2/3 animate-pulse rounded bg-surface-container-high" />
          <div className="h-20 animate-pulse rounded bg-surface-container-high" />
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="rounded-3xl bg-surface-container-low p-8 shadow-soft">
        <h1 className="mb-3 text-3xl font-black text-on-surface">المنتج غير متاح</h1>
        <p className="mb-5 text-on-surface-variant">{error ?? "تعذر العثور على المنتج المطلوب."}</p>
        <Link to="/products" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary">
          العودة للمتجر
        </Link>
      </section>
    );
  }

  const cartPayload = {
    id: product.id,
    variantId: selectedVariant?.id,
    slug: product.slug,
    name: product.name_ar,
    image: cover,
    price: finalPrice,
    quantity,
    size: selectedVariant?.size,
    color: selectedVariant?.color,
  };

  return (
    <div className="space-y-12">
      <section className="grid gap-8 lg:grid-cols-2">
        <div className="reveal-up">
          <ProductGallery name={product.name_ar} images={product.images} />
        </div>

        <div className="reveal-up rounded-3xl bg-surface-container-low p-8 shadow-soft">
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-secondary">PRODUCT DETAILS</p>
          <h1 className="mb-3 text-4xl font-black text-on-surface">{product.name_ar}</h1>
          <p className="mb-6 text-on-surface-variant">{product.description_ar ?? "قطعة مصممة بعناية لتمنحك مظهرًا أنيقًا ومريحًا طوال اليوم."}</p>
          <div className="mb-8">
            <ProductPrice price={product.price_egp} salePrice={product.sale_price_egp} size="large" />
          </div>

          {availableSizes.length > 0 ? (
            <div className="mb-6">
              <p className="mb-2 text-sm font-semibold text-on-surface">المقاسات المتاحة</p>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-xl px-4 py-2 text-sm transition ${selectedSize === size ? "bg-primary text-on-primary" : "bg-surface text-on-surface-variant"}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {availableColorsForSelectedSize.length > 0 ? (
            <div className="mb-8">
              <p className="mb-2 text-sm font-semibold text-on-surface">الألوان المتاحة</p>
              <div className="flex flex-wrap gap-2">
                {availableColorsForSelectedSize.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`rounded-xl px-4 py-2 text-sm transition ${selectedColor === color ? "bg-primary text-on-primary" : "bg-surface text-on-surface-variant"}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {requiresVariantSelection && !selectedVariant ? (
            <p className="mb-6 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-700">اختر مقاسا ولونا متاحين قبل إضافة المنتج إلى السلة.</p>
          ) : null}

          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-on-surface">الكمية</p>
            <div className="inline-flex items-center gap-3 rounded-xl bg-surface px-3 py-2">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="h-8 w-8 rounded-lg bg-surface-container-low text-lg font-bold text-on-surface"
                aria-label="decrease quantity"
              >
                -
              </button>
              <span className="min-w-8 text-center text-sm font-bold text-on-surface">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
                className="h-8 w-8 rounded-lg bg-surface-container-low text-lg font-bold text-on-surface"
                aria-label="increase quantity"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <button
              className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              disabled={!canAddToCart}
              onClick={() => addItem(cartPayload)}
            >
              إضافة للسلة
            </button>
            <button
              className="rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              disabled={!canAddToCart}
              onClick={() => {
                addItem(cartPayload);
                navigate("/checkout");
              }}
            >
              شراء الآن
            </button>
            <Link to="/cart" className="rounded-xl bg-surface px-4 py-3 text-center text-sm font-semibold text-on-surface">
              عرض السلة
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-black text-on-surface">منتجات مشابهة</h2>
        <ProductGrid products={relatedProducts} compact />
      </section>
    </div>
  );
}
