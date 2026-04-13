import type { OrderStatus } from "../../types/domain";

type OrderStatusBadgeProps = {
  status: OrderStatus;
};

const statusMap: Record<OrderStatus, { label: string; className: string }> = {
  pending: { label: "قيد الانتظار", className: "bg-amber-100 text-amber-700" },
  shipped: { label: "قيد الشحن", className: "bg-blue-100 text-blue-700" },
  completed: { label: "مكتمل", className: "bg-emerald-100 text-emerald-700" },
  cancelled: { label: "ملغي", className: "bg-rose-100 text-rose-700" },
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const entry = statusMap[status];
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${entry.className}`}>{entry.label}</span>;
}
