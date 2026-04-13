import { Link, useSearchParams } from "react-router-dom";
import { buildOrderWhatsappLink } from "../../../services/whatsapp/whatsapp";

export function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderNumber = searchParams.get("order") ?? "-";
  const customerName = searchParams.get("name") ?? "عميل";
  const total = Number(searchParams.get("total") ?? "0");
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER ?? "";

  const whatsappLink = buildOrderWhatsappLink({
    phoneNumber: whatsappNumber,
    orderNumber,
    customerName,
    total,
  });

  return (
    <section className="reveal-up mx-auto max-w-2xl rounded-3xl bg-surface-container-low p-8 text-center shadow-soft">
      <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-surface text-4xl">✓</div>
      <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-secondary">ORDER CONFIRMED</p>
      <h1 className="mb-3 text-4xl font-black text-on-surface">تم استلام طلبك بنجاح</h1>
      <p className="mb-6 text-on-surface-variant">رقم الطلب: <strong>{orderNumber}</strong> - سيقوم فريقنا بالتواصل معك قريبًا.</p>

      <div className="mb-6 rounded-2xl bg-surface p-4 text-right">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-on-surface-variant">العميل</span>
          <strong className="text-on-surface">{customerName}</strong>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-on-surface-variant">إجمالي الطلب</span>
          <strong className="text-on-surface">{new Intl.NumberFormat("ar-EG").format(total)} ج.م</strong>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a href={whatsappLink} target="_blank" rel="noreferrer" className="rounded-xl bg-[#25D366] px-6 py-3 text-sm font-semibold text-white">
          متابعة عبر واتساب
        </a>
        <Link to="/products" className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-on-primary">
          العودة للمتجر
        </Link>
      </div>
    </section>
  );
}
