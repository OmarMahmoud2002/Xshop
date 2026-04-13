import { useCallback, useEffect, useState } from "react";
import { listAdminShippingGovernorates, updateAdminShippingGovernorate } from "../../../services/supabase/shipping";
import type { ShippingGovernorate } from "../../../types/domain";

export function useAdminShipping() {
  const [governorates, setGovernorates] = useState<ShippingGovernorate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await listAdminShippingGovernorates();
      setGovernorates(data);
    } catch {
      setError("تعذر تحميل إعدادات الشحن.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function saveGovernorate(governorateId: string, payload: { shipping_egp: number; is_active: boolean }) {
    setSavingId(governorateId);
    setError(null);

    try {
      await updateAdminShippingGovernorate(governorateId, payload);
      setGovernorates((prev) =>
        prev.map((item) =>
          item.id === governorateId
            ? {
                ...item,
                shipping_egp: payload.shipping_egp,
                is_active: payload.is_active,
              }
            : item,
        ),
      );
    } catch {
      setError("تعذر حفظ بيانات الشحن.");
    } finally {
      setSavingId(null);
    }
  }

  return {
    governorates,
    isLoading,
    savingId,
    error,
    refresh,
    saveGovernorate,
  };
}
