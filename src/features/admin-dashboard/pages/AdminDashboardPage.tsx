import { Link } from "react-router-dom";
import { OrderStatusBadge } from "../../../components/admin/OrderStatusBadge";
import { useAdminOrders } from "../../admin-orders/hooks/useAdminOrders";
import type { OrderStatus } from "../../../types/domain";

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function AdminDashboardPage() {
  const { orders, isLoading, isUpdatingId, error, kpis, activeOrderDetails, isDetailsLoading, openOrderDetails, closeOrderDetails, changeStatus } = useAdminOrders();
  const recentOrders = orders.slice(0, 5);

  return (
    <section className="space-y-5">
      <div className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-secondary">ADMIN OVERVIEW</p>
            <h1 className="text-3xl font-black text-on-surface">لوحة التحكم</h1>
          </div>
          <Link to="/admin/orders" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary">
            فتح إدارة الطلبات
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">إجمالي الطلبات</p>
            <p className="mt-2 text-2xl font-black text-on-surface">{kpis.total}</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">طلبات اليوم</p>
            <p className="mt-2 text-2xl font-black text-indigo-700">{kpis.todayCount}</p>
            <p className="mt-1 text-xs text-on-surface-variant">{formatPrice(kpis.todayRevenue)} ج.م</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">Pending</p>
            <p className="mt-2 text-2xl font-black text-amber-700">{kpis.pending}</p>
            <p className="mt-1 text-xs text-on-surface-variant">{formatPrice(kpis.pendingAmount)} ج.م معلّق</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">قيد الشحن</p>
            <p className="mt-2 text-2xl font-black text-sky-700">{kpis.shipped}</p>
            <p className="mt-1 text-xs text-on-surface-variant">{formatPrice(kpis.shippedAmount)} ج.م</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">الطلبات المكتملة</p>
            <p className="mt-2 text-2xl font-black text-emerald-700">{kpis.completed}</p>
            <p className="mt-1 text-xs text-on-surface-variant">{kpis.completionRate.toFixed(1)}%</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">الطلبات الملغية</p>
            <p className="mt-2 text-2xl font-black text-rose-700">{kpis.cancelled}</p>
            <p className="mt-1 text-xs text-on-surface-variant">{kpis.cancellationRate.toFixed(1)}%</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">إيراد المكتمل</p>
            <p className="mt-2 text-2xl font-black text-emerald-700">{formatPrice(kpis.completedRevenue)} ج.م</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">قيمة الملغي</p>
            <p className="mt-2 text-2xl font-black text-rose-700">{formatPrice(kpis.cancelledAmount)} ج.م</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">متوسط الطلب</p>
            <p className="mt-2 text-2xl font-black text-on-surface">{formatPrice(Math.round(kpis.averageOrderValue))} ج.م</p>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="text-xs text-on-surface-variant">صافي قيد التنفيذ</p>
            <p className="mt-2 text-2xl font-black text-violet-700">{formatPrice(kpis.pendingAmount + kpis.shippedAmount)} ج.م</p>
          </div>
        </div>
      </div>

      <div className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <h2 className="mb-4 text-xl font-black text-on-surface">أحدث الطلبات</h2>
        {error ? <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
        <div className="space-y-3">
          {isLoading ? (
            <p className="text-on-surface-variant">جاري التحميل...</p>
          ) : recentOrders.length === 0 ? (
            <p className="text-on-surface-variant">لا توجد طلبات حتى الآن.</p>
          ) : (
            recentOrders.map((order) => (
              <article
                key={order.id}
                className="flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 transition hover:bg-surface-container-low"
                onClick={() => void openOrderDetails(order.id)}
              >
                <div>
                  <p className="font-semibold text-on-surface">{order.order_number}</p>
                  <p className="text-sm text-on-surface-variant">
                    {order.customer_name} - <span dir="ltr" className="inline-block [unicode-bidi:isolate]">{order.whatsapp_number}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-on-surface">{formatPrice(order.total_egp)} ج.م</span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {(isDetailsLoading || activeOrderDetails) ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={closeOrderDetails}>
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-surface p-6 shadow-soft" onClick={(event) => event.stopPropagation()}>
            {isDetailsLoading ? (
              <p className="text-on-surface-variant">جاري تحميل تفاصيل الطلب...</p>
            ) : activeOrderDetails ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.2em] text-secondary">ORDER DETAILS</p>
                    <h2 className="text-2xl font-black text-on-surface">{activeOrderDetails.order_number}</h2>
                  </div>
                  <button type="button" onClick={closeOrderDetails} className="rounded-xl bg-surface-container-low px-4 py-2 text-sm font-semibold text-on-surface">
                    إغلاق
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <p className="text-xs text-on-surface-variant">العميل</p>
                    <p className="mt-1 font-semibold text-on-surface">{activeOrderDetails.customer_name}</p>
                    <p className="mt-3 text-xs text-on-surface-variant">واتساب</p>
                    <p className="mt-1 font-semibold text-on-surface"><span dir="ltr" className="inline-block [unicode-bidi:isolate]">{activeOrderDetails.whatsapp_number}</span></p>
                    <p className="mt-3 text-xs text-on-surface-variant">التاريخ</p>
                    <p className="mt-1 text-on-surface">{formatDate(activeOrderDetails.created_at)}</p>
                  </div>
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <p className="text-xs text-on-surface-variant">العنوان</p>
                    <p className="mt-1 text-on-surface">{activeOrderDetails.address_line}</p>
                    <p className="mt-3 text-xs text-on-surface-variant">المحافظة</p>
                    <p className="mt-1 text-on-surface">{activeOrderDetails.governorate}</p>
                    <p className="mt-3 text-xs text-on-surface-variant">الملاحظات</p>
                    <p className="mt-1 text-on-surface">{activeOrderDetails.notes?.trim() || "-"}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <p className="text-xs text-on-surface-variant">الحالة</p>
                    <div className="mt-2">
                      <OrderStatusBadge status={activeOrderDetails.status} />
                    </div>
                    <select
                      className="mt-3 w-full rounded-lg border-0 bg-surface px-2 py-2 text-sm"
                      value={activeOrderDetails.status}
                      disabled={isUpdatingId === activeOrderDetails.id}
                      onChange={(event) => void changeStatus(activeOrderDetails.id, event.target.value as OrderStatus)}
                    >
                      <option value="pending">قيد الانتظار</option>
                      <option value="shipped">قيد الشحن</option>
                      <option value="completed">مكتمل</option>
                      <option value="cancelled">ملغي</option>
                    </select>
                  </div>
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <p className="text-xs text-on-surface-variant">Subtotal</p>
                    <p className="mt-2 font-bold text-on-surface">{formatPrice(activeOrderDetails.subtotal_egp)} ج.م</p>
                  </div>
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <p className="text-xs text-on-surface-variant">الشحن</p>
                    <p className="mt-2 font-bold text-on-surface">{formatPrice(activeOrderDetails.shipping_egp)} ج.م</p>
                  </div>
                  <div className="rounded-2xl bg-surface-container-low p-4">
                    <p className="text-xs text-on-surface-variant">الإجمالي</p>
                    <p className="mt-2 font-bold text-on-surface">{formatPrice(activeOrderDetails.total_egp)} ج.م</p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl bg-surface-container-low">
                  <table className="w-full min-w-[760px] text-right text-sm">
                    <thead>
                      <tr>
                        <th className="px-4 py-3">المنتج</th>
                        <th className="px-4 py-3">المقاس</th>
                        <th className="px-4 py-3">اللون</th>
                        <th className="px-4 py-3">الكمية</th>
                        <th className="px-4 py-3">سعر الوحدة</th>
                        <th className="px-4 py-3">الإجمالي</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeOrderDetails.items.map((item) => (
                        <tr key={item.id} className="border-t border-outline-variant/20">
                          <td className="px-4 py-3 font-semibold">{item.product_name}</td>
                          <td className="px-4 py-3">{item.size || "-"}</td>
                          <td className="px-4 py-3">{item.color || "-"}</td>
                          <td className="px-4 py-3">{item.quantity}</td>
                          <td className="px-4 py-3">{formatPrice(item.unit_price_egp)} ج.م</td>
                          <td className="px-4 py-3">{formatPrice(item.line_total_egp)} ج.م</td>
                        </tr>
                      ))}
                      {activeOrderDetails.items.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-5 text-center text-on-surface-variant">
                            لا توجد عناصر مرتبطة بهذا الطلب.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
