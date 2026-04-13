type ProductPriceProps = {
  price: number;
  salePrice?: number | null;
  size?: "default" | "large";
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

export function ProductPrice({ price, salePrice, size = "default" }: ProductPriceProps) {
  const finalPrice = salePrice ?? price;
  const valueClass = size === "large" ? "text-3xl md:text-4xl" : "text-xl";
  const currencyClass = size === "large" ? "text-sm" : "text-xs";
  const saleClass = size === "large" ? "text-lg md:text-xl" : "text-xs";

  return (
    <div className="flex items-end gap-2">
      <span className={`${valueClass} font-black leading-none text-on-surface`}>{formatPrice(finalPrice)}</span>
      <span className={`mb-1 ${currencyClass} text-on-surface-variant`}>ج.م</span>
      {salePrice ? <span className={`mb-0.5 ${saleClass} font-semibold text-red-600 line-through`}>{formatPrice(price)}</span> : null}
    </div>
  );
}
