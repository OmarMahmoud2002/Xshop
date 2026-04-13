import { Link } from "react-router-dom";

type CartSummaryCardProps = {
  subtotal: number;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

export function CartSummaryCard({ subtotal }: CartSummaryCardProps) {
  return (
    <aside className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
      <h2 className="mb-4 text-xl font-black text-on-surface">ملخص السلة</h2>
      <div className="mb-3 flex items-center justify-between text-sm text-on-surface-variant">
        <span>الإجمالي الفرعي</span>
        <strong className="text-on-surface">{formatPrice(subtotal)} ج.م</strong>
      </div>
      <p className="mb-5 text-xs text-on-surface-variant">الشحن يتم حسابه حسب المحافظة في صفحة إتمام الطلب.</p>
      <Link to="/checkout" className="block rounded-xl bg-primary px-5 py-3 text-center text-sm font-semibold text-on-primary">
        المتابعة لإتمام الطلب
      </Link>
    </aside>
  );
}
