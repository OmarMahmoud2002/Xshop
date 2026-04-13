import { supabase } from "./client";

export async function pingSupabaseHealth() {
  const { error } = await supabase.from("shipping_governorates").select("id", { head: true, count: "exact" }).limit(1);
  if (error) throw error;
  return true;
}
