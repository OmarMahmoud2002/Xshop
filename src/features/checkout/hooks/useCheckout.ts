import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createGuestOrder, createGuestOrderItems } from "../../../services/supabase/orders";
import { getActiveShippingGovernorates } from "../../../services/supabase/shipping";
import type { CartItem } from "../../cart/types";
import { type CheckoutFormValues, validateCheckoutForm } from "../validation";

type UseCheckoutArgs = {
  items: CartItem[];
  subtotal: number;
  clearCart: () => void;
};

const EGYPT_GOVERNORATES_27 = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "البحر الأحمر",
  "البحيرة",
  "الفيوم",
  "الغربية",
  "الإسماعيلية",
  "المنوفية",
  "المنيا",
  "القليوبية",
  "الوادي الجديد",
  "السويس",
  "اسوان",
  "اسيوط",
  "بني سويف",
  "بورسعيد",
  "دمياط",
  "الشرقية",
  "جنوب سيناء",
  "كفر الشيخ",
  "مطروح",
  "الأقصر",
  "قنا",
  "شمال سيناء",
  "سوهاج",
];

function toCleanNumber(value: string) {
  return value.replace(/\s+/g, "").replace(/[^\d+]/g, "");
}

function makeOrderNumber() {
  const random = Math.floor(10000 + Math.random() * 90000);
  return String(random);
}

function isDuplicateOrderNumberError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const maybeError = error as { code?: string; message?: string; details?: string };
  const details = `${maybeError.message ?? ""} ${maybeError.details ?? ""}`.toLowerCase();
  return maybeError.code === "23505" && details.includes("order_number");
}

export function useCheckout({ items, subtotal, clearCart }: UseCheckoutArgs) {
  const navigate = useNavigate();
  const [form, setForm] = useState<CheckoutFormValues>({
    customerName: "",
    whatsappNumber: "",
    addressLine: "",
    governorate: "",
    additionalNotes: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormValues, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [shippingList, setShippingList] = useState<Array<{ governorate: string; shipping_egp: number }>>([]);

  useEffect(() => {
    let mounted = true;

    async function loadShipping() {
      const defaultShipping = Number(import.meta.env.VITE_DEFAULT_SHIPPING_EGP ?? 80);

      try {
        const rows = await getActiveShippingGovernorates();
        if (!mounted) return;

        const byName = new Map(rows.map((row) => [row.governorate, row.shipping_egp]));
        const merged = EGYPT_GOVERNORATES_27.map((governorate) => ({
          governorate,
          shipping_egp: byName.get(governorate) ?? defaultShipping,
        }));

        const extras = rows
          .filter((row) => !EGYPT_GOVERNORATES_27.includes(row.governorate))
          .map((row) => ({ governorate: row.governorate, shipping_egp: row.shipping_egp }));

        setShippingList([...merged, ...extras]);
      } catch {
        if (!mounted) return;
        setShippingList(EGYPT_GOVERNORATES_27.map((governorate) => ({ governorate, shipping_egp: defaultShipping })));
      }
    }

    loadShipping();

    return () => {
      mounted = false;
    };
  }, []);

  const shipping = useMemo(() => {
    const selected = shippingList.find((item) => item.governorate === form.governorate);
    if (selected) return selected.shipping_egp;
    return Number(import.meta.env.VITE_DEFAULT_SHIPPING_EGP ?? 80);
  }, [form.governorate, shippingList]);

  const total = subtotal + shipping;

  function updateField<K extends keyof CheckoutFormValues>(key: K, value: CheckoutFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submitOrder() {
    if (items.length === 0) {
      setSubmitError("السلة فارغة");
      return;
    }

    const nextErrors = validateCheckoutForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const baseOrderPayload = {
        customer_name: form.customerName.trim(),
        whatsapp_number: toCleanNumber(form.whatsappNumber),
        address_line: form.addressLine.trim(),
        governorate: form.governorate,
        notes: form.additionalNotes.trim() || null,
        subtotal_egp: subtotal,
        shipping_egp: shipping,
        total_egp: total,
        status: "pending" as const,
      };

      let order: { id: string; order_number: string } | null = null;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        try {
          order = await createGuestOrder({
            ...baseOrderPayload,
            order_number: makeOrderNumber(),
          });
          break;
        } catch (createError) {
          if (!isDuplicateOrderNumberError(createError)) {
            throw createError;
          }
        }
      }

      if (!order) {
        throw new Error("تعذر توليد رقم طلب فريد. حاول مرة أخرى.");
      }

      await createGuestOrderItems(
        items.map((item) => ({
          order_id: order.id,
          product_id: item.id,
          product_name: item.name,
          unit_price_egp: item.price,
          quantity: item.quantity,
          line_total_egp: item.price * item.quantity,
          size: item.size,
          color: item.color,
        })),
      );

      clearCart();

      navigate(`/order/success?order=${encodeURIComponent(order.order_number)}&name=${encodeURIComponent(form.customerName)}&total=${total}`);
    } catch {
      setSubmitError("تعذر حفظ الطلب الآن. حاول مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    form,
    errors,
    isSubmitting,
    submitError,
    shippingList,
    shipping,
    total,
    updateField,
    submitOrder,
  };
}
