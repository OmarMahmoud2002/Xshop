import { Link } from "react-router-dom";
import { useCart } from "../../cart/hooks/useCart";
import { useCheckout } from "../hooks/useCheckout";

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

export function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const { form, errors, isSubmitting, submitError, shippingList, shipping, total, updateField, submitOrder } = useCheckout({
    items,
    subtotal,
    clearCart: clear,
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <h1 className="mb-2 text-3xl font-black text-on-surface">إتمام الطلب</h1>
        <p className="mb-6 text-on-surface-variant">تجربة Checkout كلاسيكية ومنظمة مع حفظ الطلب الفعلي في قاعدة البيانات وربط واتساب بعد النجاح.</p>

        <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
          <div>
            <input
              className="w-full rounded-xl border-0 bg-surface p-3"
              placeholder="الاسم بالكامل"
              value={form.customerName}
              onChange={(event) => updateField("customerName", event.target.value)}
            />
            {errors.customerName ? <p className="mt-1 text-xs text-red-700">{errors.customerName}</p> : null}
          </div>
          <div>
            <input
              className="w-full rounded-xl border-0 bg-surface p-3"
              placeholder="رقم الواتساب"
              value={form.whatsappNumber}
              onChange={(event) => updateField("whatsappNumber", event.target.value)}
            />
            {errors.whatsappNumber ? <p className="mt-1 text-xs text-red-700">{errors.whatsappNumber}</p> : null}
          </div>
          <div className="md:col-span-2">
            <input
              className="w-full rounded-xl border-0 bg-surface p-3"
              placeholder="العنوان بالتفصيل"
              value={form.addressLine}
              onChange={(event) => updateField("addressLine", event.target.value)}
            />
            {errors.addressLine ? <p className="mt-1 text-xs text-red-700">{errors.addressLine}</p> : null}
          </div>
          <div className="md:col-span-2">
            <select
              className="w-full rounded-xl border-0 bg-surface p-3"
              value={form.governorate}
              onChange={(event) => updateField("governorate", event.target.value)}
            >
              <option value="">اختر المحافظة</option>
              {shippingList.map((row) => (
                <option key={row.governorate} value={row.governorate}>
                  {row.governorate}
                </option>
              ))}
          </select>
            {errors.governorate ? <p className="mt-1 text-xs text-red-700">{errors.governorate}</p> : null}
          </div>

          <div className="md:col-span-2">
            <textarea
              className="w-full rounded-xl border-0 bg-surface p-3"
              rows={4}
              placeholder="ملاحظات إضافية (اختياري)"
              value={form.additionalNotes}
              onChange={(event) => updateField("additionalNotes", event.target.value)}
            />
          </div>
        </form>

        {submitError ? <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p> : null}

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={submitOrder}
            disabled={isSubmitting || items.length === 0}
            className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-on-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "جار حفظ الطلب..." : "تأكيد الطلب"}
          </button>
          <Link to="/cart" className="rounded-xl bg-surface px-6 py-3 text-sm font-semibold text-on-surface">العودة للسلة</Link>
        </div>
      </section>

      <aside className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <h2 className="mb-4 text-xl font-black text-on-surface">ملخص الطلب</h2>
        <div className="space-y-3">
          {items.slice(0, 4).map((item) => (
            <div key={`${item.id}-${item.size ?? ""}-${item.color ?? ""}`} className="flex items-center justify-between text-sm">
              <span className="text-on-surface-variant">{item.name} x {item.quantity}</span>
              <span className="font-semibold text-on-surface">{formatPrice(item.price * item.quantity)} ج.م</span>
            </div>
          ))}
          <div className="border-t border-outline-variant/20 pt-3 text-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-on-surface-variant">الإجمالي الفرعي</span>
              <span className="font-semibold text-on-surface">{formatPrice(subtotal)} ج.م</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">الشحن</span>
              <span className="font-semibold text-on-surface">{formatPrice(shipping)} ج.م</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">الإجمالي النهائي</span>
              <span className="font-black text-on-surface">{formatPrice(total)} ج.م</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
