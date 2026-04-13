import { useCallback, useEffect, useMemo, useState } from "react";
import { getAdminOrderDetails, listAdminOrders, updateOrderStatus } from "../../../services/supabase/orders";
import type { AdminOrder, AdminOrderDetails, OrderStatus } from "../../../types/domain";

type UseAdminOrdersOptions = {
  initialStatus?: OrderStatus | "all";
  initialSearch?: string;
};

export function useAdminOrders(options: UseAdminOrdersOptions = {}) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingId, setIsUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">(options.initialStatus ?? "all");
  const [search, setSearch] = useState(options.initialSearch ?? "");
  const [activeOrderDetails, setActiveOrderDetails] = useState<AdminOrderDetails | null>(null);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await listAdminOrders({
        status: statusFilter,
        search,
      });
      setOrders(data);
    } catch {
      setError("تعذر تحميل الطلبات. تأكد من تسجيل دخول الأدمن وصلاحيات RLS.");
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const kpis = useMemo(() => {
    const today = new Date();
    const isSameDay = (value: string) => {
      const date = new Date(value);
      return date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
    };

    const total = orders.length;
    const pending = orders.filter((item) => item.status === "pending").length;
    const shipped = orders.filter((item) => item.status === "shipped").length;
    const completed = orders.filter((item) => item.status === "completed").length;
    const cancelled = orders.filter((item) => item.status === "cancelled").length;
    const pendingAmount = orders.filter((item) => item.status === "pending").reduce((sum, item) => sum + item.total_egp, 0);
    const shippedAmount = orders.filter((item) => item.status === "shipped").reduce((sum, item) => sum + item.total_egp, 0);
    const completedRevenue = orders
      .filter((item) => item.status === "completed")
      .reduce((sum, item) => sum + item.total_egp, 0);
    const cancelledAmount = orders.filter((item) => item.status === "cancelled").reduce((sum, item) => sum + item.total_egp, 0);
    const averageOrderValue = total > 0 ? orders.reduce((sum, item) => sum + item.total_egp, 0) / total : 0;
    const todayOrders = orders.filter((item) => isSameDay(item.created_at));
    const todayCount = todayOrders.length;
    const todayRevenue = todayOrders.reduce((sum, item) => sum + item.total_egp, 0);
    const completionRate = total > 0 ? (completed / total) * 100 : 0;
    const cancellationRate = total > 0 ? (cancelled / total) * 100 : 0;

    return {
      total,
      pending,
      shipped,
      completed,
      cancelled,
      pendingAmount,
      shippedAmount,
      completedRevenue,
      cancelledAmount,
      averageOrderValue,
      todayCount,
      todayRevenue,
      completionRate,
      cancellationRate,
    };
  }, [orders]);

  async function changeStatus(orderId: string, status: OrderStatus) {
    setIsUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((item) => (item.id === orderId ? { ...item, status } : item)));
      setActiveOrderDetails((prev) => (prev && prev.id === orderId ? { ...prev, status } : prev));
    } catch {
      setError("تعذر تحديث حالة الطلب.");
    } finally {
      setIsUpdatingId(null);
    }
  }

  async function openOrderDetails(orderId: string) {
    setError(null);
    setIsDetailsLoading(true);

    try {
      const details = await getAdminOrderDetails(orderId);
      setActiveOrderDetails(details);
    } catch {
      setError("تعذر تحميل تفاصيل الطلب.");
    } finally {
      setIsDetailsLoading(false);
    }
  }

  function closeOrderDetails() {
    setActiveOrderDetails(null);
    setIsDetailsLoading(false);
  }

  return {
    orders,
    isLoading,
    isUpdatingId,
    error,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    kpis,
    refresh,
    changeStatus,
    activeOrderDetails,
    isDetailsLoading,
    openOrderDetails,
    closeOrderDetails,
  };
}
