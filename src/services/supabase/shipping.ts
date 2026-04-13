import { supabase } from "./client";
import type { ShippingGovernorate } from "../../types/domain";

export async function getActiveShippingGovernorates() {
  const { data, error } = await supabase
    .from("shipping_governorates")
    .select("id,governorate,shipping_egp,is_active")
    .eq("is_active", true)
    .order("governorate", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as ShippingGovernorate[];
}

type UpdateShippingGovernoratePayload = {
  shipping_egp?: number;
  is_active?: boolean;
};

export async function listAdminShippingGovernorates() {
  const { data, error } = await supabase
    .from("shipping_governorates")
    .select("id,governorate,shipping_egp,is_active")
    .order("governorate", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as ShippingGovernorate[];
}

export async function updateAdminShippingGovernorate(governorateId: string, payload: UpdateShippingGovernoratePayload) {
  const { error } = await supabase.from("shipping_governorates").update(payload).eq("id", governorateId);

  if (error) {
    throw error;
  }

  return true;
}
