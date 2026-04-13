import { useState } from "react";
import { useAdminShipping } from "../hooks/useAdminShipping";

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

type DraftMap = Record<string, { shipping_egp: number; is_active: boolean }>;

export function AdminShippingPage() {
  const { governorates, isLoading, savingId, error, refresh, saveGovernorate } = useAdminShipping();
  const [drafts, setDrafts] = useState<DraftMap>({});

  function getDraft(governorateId: string, fallbackPrice: number, fallbackActive: boolean) {
    return drafts[governorateId] ?? { shipping_egp: fallbackPrice, is_active: fallbackActive };
  }

  function updateDraft(governorateId: string, patch: Partial<{ shipping_egp: number; is_active: boolean }>, fallbackPrice: number, fallbackActive: boolean) {
    const current = getDraft(governorateId, fallbackPrice, fallbackActive);
    setDrafts((prev) => ({
      ...prev,
      [governorateId]: {
        shipping_egp: patch.shipping_egp ?? current.shipping_egp,
        is_active: patch.is_active ?? current.is_active,
      },
    }));
  }

  async function handleSave(governorateId: string, fallbackPrice: number, fallbackActive: boolean) {
    const draft = getDraft(governorateId, fallbackPrice, fallbackActive);
    const shipping_egp = Math.max(0, Math.floor(draft.shipping_egp));

    await saveGovernorate(governorateId, {
      shipping_egp,
      is_active: draft.is_active,
    });

    setDrafts((prev) => {
      const next = { ...prev };
      delete next[governorateId];
      return next;
    });
  }

  return (
    <section className="space-y-4">
      <div className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-secondary">ADMIN SHIPPING</p>
            <h1 className="text-3xl font-black text-on-surface">إدارة شحن المحافظات</h1>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-xl bg-surface px-4 py-2 text-sm font-semibold text-on-surface transition hover:bg-surface-container-high"
          >
            تحديث البيانات
          </button>
        </div>

        <p className="mb-4 text-sm text-on-surface-variant">يمكنك تعديل سعر الشحن لكل محافظة أو إيقاف الشحن عنها بشكل مباشر.</p>

        {error ? <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <div className="overflow-hidden rounded-2xl bg-surface">
          <table className="w-full text-right text-sm">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="px-4 py-3">المحافظة</th>
                <th className="px-4 py-3">سعر الشحن (ج.م)</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {(isLoading ? [] : governorates).map((item) => {
                const draft = getDraft(item.id, item.shipping_egp, item.is_active);

                return (
                  <tr key={item.id} className="border-t border-outline-variant/20">
                    <td className="px-4 py-3 font-semibold text-on-surface">{item.governorate}</td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-2 rounded-xl bg-surface-container-low px-2 py-1">
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={draft.shipping_egp}
                          onChange={(event) =>
                            updateDraft(item.id, { shipping_egp: Number(event.target.value || 0) }, item.shipping_egp, item.is_active)
                          }
                          className="w-24 rounded-lg border border-outline-variant/30 bg-surface px-2 py-1.5 text-center text-sm text-on-surface outline-none focus:border-primary"
                        />
                        <span className="text-xs text-on-surface-variant">الحالي: {formatPrice(item.shipping_egp)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center gap-2 text-sm text-on-surface">
                        <input
                          type="checkbox"
                          checked={draft.is_active}
                          onChange={(event) => updateDraft(item.id, { is_active: event.target.checked }, item.shipping_egp, item.is_active)}
                          className="h-4 w-4 rounded border-outline-variant/40"
                        />
                        {draft.is_active ? "مفعّل" : "موقوف"}
                      </label>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={savingId === item.id}
                        onClick={() => void handleSave(item.id, item.shipping_egp, item.is_active)}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {savingId === item.id ? "جاري الحفظ..." : "حفظ"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-on-surface-variant">
                    جاري تحميل محافظات الشحن...
                  </td>
                </tr>
              ) : governorates.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-on-surface-variant">
                    لا توجد محافظات شحن معرفة حاليا.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
