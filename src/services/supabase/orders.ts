import { supabase } from "./client";
import type { AdminOrder, AdminOrderDetails, OrderInsert, OrderItemInsert, OrderStatus } from "../../types/domain";

export async function createGuestOrder(order: OrderInsert) {
  const id = crypto.randomUUID();
  const { error } = await supabase.from("orders").insert({ id, ...order });

  if (error) {
    throw error;
  }

  return { id, order_number: order.order_number };
}

export async function createGuestOrderItems(items: OrderItemInsert[]) {
  const { error } = await supabase.from("order_items").insert(items);

  if (error) {
    throw error;
  }

  return true;
}

type ListAdminOrdersParams = {
  status?: OrderStatus | "all";
  search?: string;
};

export async function listAdminOrders(params: ListAdminOrdersParams = {}) {
  let query = supabase
    .from("orders")
    .select("id,order_number,customer_name,whatsapp_number,address_line,governorate,total_egp,status,created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status);
  }

  if (params.search && params.search.trim()) {
    const pattern = `%${params.search.trim()}%`;
    query = query.or(`order_number.ilike.${pattern},customer_name.ilike.${pattern},whatsapp_number.ilike.${pattern}`);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []) as AdminOrder[];
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);

  if (error) {
    throw error;
  }

  return true;
}

type OrderDetailsRow = {
  id: string;
  order_number: string;
  customer_name: string;
  whatsapp_number: string;
  address_line: string;
  governorate: string;
  subtotal_egp: number;
  shipping_egp: number;
  total_egp: number;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  order_items: Array<{
    id: string;
    order_id: string;
    product_name: string;
    unit_price_egp: number;
    quantity: number;
    line_total_egp: number;
    size: string | null;
    color: string | null;
  }> | null;
};

export async function getAdminOrderDetails(orderId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id,order_number,customer_name,whatsapp_number,address_line,governorate,subtotal_egp,shipping_egp,total_egp,status,notes,created_at,order_items(id,order_id,product_name,unit_price_egp,quantity,line_total_egp,size,color)",
    )
    .eq("id", orderId)
    .single();

  if (error) {
    throw error;
  }

  const row = data as OrderDetailsRow;
  const details: AdminOrderDetails = {
    id: row.id,
    order_number: row.order_number,
    customer_name: row.customer_name,
    whatsapp_number: row.whatsapp_number,
    address_line: row.address_line,
    governorate: row.governorate,
    subtotal_egp: Number(row.subtotal_egp),
    shipping_egp: Number(row.shipping_egp),
    total_egp: Number(row.total_egp),
    status: row.status,
    notes: row.notes,
    created_at: row.created_at,
    items: (row.order_items ?? []).map((item) => ({
      ...item,
      unit_price_egp: Number(item.unit_price_egp),
      line_total_egp: Number(item.line_total_egp),
    })),
  };

  return details;
}
