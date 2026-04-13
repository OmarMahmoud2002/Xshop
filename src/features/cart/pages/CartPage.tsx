import { CartItemRow } from "../../../components/cart/CartItemRow";
import { CartSummaryCard } from "../../../components/cart/CartSummaryCard";
import { useCart } from "../hooks/useCart";
import { Link } from "react-router-dom";

export function CartPage() {
  const { items, subtotal, increase, decrease, removeItem, clear } = useCart();

  if (items.length === 0) {
    return (
      <section className="reveal-up rounded-3xl bg-surface-container-low p-8 text-center shadow-soft">
        <h1 className="mb-2 text-3xl font-black text-on-surface">السلة فارغة</h1>
        <p className="mb-6 text-on-surface-variant">ابدأ بإضافة منتجات من الكتالوج لإكمال تجربة التسوق.</p>
        <Link to="/products" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary">
          اذهب للمتجر
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="reveal-up space-y-4 rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-3xl font-black text-on-surface">حقيبتك</h1>
          <button type="button" onClick={clear} className="text-sm font-semibold text-on-surface-variant hover:text-on-surface">
            إفراغ السلة
          </button>
        </div>
        {items.map((item) => (
          <CartItemRow
            key={`${item.id}-${item.size ?? ""}-${item.color ?? ""}`}
            item={item}
            onIncrease={() => increase(item.id, item.size, item.color, item.variantId)}
            onDecrease={() => decrease(item.id, item.size, item.color, item.variantId)}
            onRemove={() => removeItem(item.id, item.size, item.color, item.variantId)}
          />
        ))}
      </section>

      <CartSummaryCard subtotal={subtotal} />
    </div>
  );
}
