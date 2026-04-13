import { useCallback, useEffect, useMemo, useState } from "react";
import {
  listAdminProducts,
  updateAdminProduct,
} from "../../../services/supabase/products";
import type { Product } from "../../../types/domain";

type UseAdminProductsOptions = {
  initialSearch?: string;
};

export type AdminProductFormValues = {
  slug: string;
  name_ar: string;
  description_ar: string;
  category: string;
  material: string;
  price_egp: number;
  sale_price_egp?: number;
  is_published: boolean;
  is_featured: boolean;
};

export function slugifyArabicFriendly(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FF\w-]/g, "")
    .replace(/-+/g, "-");
}

export function useAdminProducts(options: UseAdminProductsOptions = {}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(options.initialSearch ?? "");

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await listAdminProducts();
      setProducts(data);
    } catch {
      setError("تعذر تحميل المنتجات. تأكد من تسجيل دخول الأدمن وصلاحيات RLS.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;

    return products.filter((item) => {
      return [item.name_ar, item.slug, item.category, item.material].some((value) => (value ?? "").toLowerCase().includes(query));
    });
  }, [products, search]);

  async function togglePublish(product: Product) {
    setIsSaving(true);
    setError(null);

    try {
      await updateAdminProduct(product.id, { is_published: !product.is_published });
      setProducts((prev) => prev.map((item) => (item.id === product.id ? { ...item, is_published: !item.is_published } : item)));
    } catch {
      setError("تعذر تحديث حالة النشر للمنتج.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleFeatured(product: Product) {
    setIsSaving(true);
    setError(null);

    try {
      await updateAdminProduct(product.id, { is_featured: !product.is_featured });
      setProducts((prev) => prev.map((item) => (item.id === product.id ? { ...item, is_featured: !item.is_featured } : item)));
    } catch {
      setError("تعذر تحديث حالة التمييز للمنتج.");
    } finally {
      setIsSaving(false);
    }
  }

  return {
    products: filteredProducts,
    isLoading,
    isSaving,
    error,
    search,
    setSearch,
    refresh,
    togglePublish,
    toggleFeatured,
  };
}
