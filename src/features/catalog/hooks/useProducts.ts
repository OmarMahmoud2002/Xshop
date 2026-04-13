import { useEffect, useMemo, useRef, useState } from "react";
import { getPublishedProducts } from "../../../services/supabase/products";
import type { Product } from "../../../types/domain";

export function useProducts() {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const didInitPriceRef = useRef(false);

  useEffect(() => {
    let mounted = true;

    async function run() {
      try {
        const data = await getPublishedProducts();
        if (!mounted) return;
        setAllProducts(data);
      } catch {
        if (!mounted) return;
        setError("تعذر تحميل المنتجات من قاعدة البيانات.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    run();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  const categoryOptions = useMemo(
    () =>
      Array.from(new Set(allProducts.map((product) => product.category?.trim()).filter(Boolean) as string[])).sort((a, b) =>
        a.localeCompare(b, "ar"),
      ),
    [allProducts],
  );

  const sizeOptions = useMemo(
    () =>
      Array.from(
        new Set(
          allProducts
            .flatMap((product) => product.variants ?? [])
            .map((variant) => variant.size?.trim())
            .filter(Boolean) as string[],
        ),
      ).sort((a, b) => a.localeCompare(b, "ar")),
    [allProducts],
  );

  const priceBounds = useMemo(() => {
    if (allProducts.length === 0) {
      return { min: 0, max: 0 };
    }

    const values = allProducts.map((product) => product.sale_price_egp ?? product.price_egp).filter((value) => Number.isFinite(value));
    return {
      min: Math.floor(Math.min(...values)),
      max: Math.ceil(Math.max(...values)),
    };
  }, [allProducts]);

  useEffect(() => {
    if (didInitPriceRef.current) return;
    if (priceBounds.max <= 0 && priceBounds.min <= 0) return;

    setMinPrice(priceBounds.min);
    setMaxPrice(priceBounds.max);
    didInitPriceRef.current = true;
  }, [priceBounds]);

  const products = useMemo(() => {
    const normalizedMin = Math.min(minPrice, maxPrice);
    const normalizedMax = Math.max(minPrice, maxPrice);

    return allProducts.filter((product) => {
      const finalPrice = product.sale_price_egp ?? product.price_egp;

      if (debouncedSearch && !product.name_ar.toLowerCase().includes(debouncedSearch)) {
        return false;
      }

      if (categoryFilter !== "all" && product.category !== categoryFilter) {
        return false;
      }

      if (sizeFilter !== "all") {
        const hasSize = (product.variants ?? []).some((variant) => variant.size === sizeFilter);
        if (!hasSize) {
          return false;
        }
      }

      if (finalPrice < normalizedMin || finalPrice > normalizedMax) {
        return false;
      }

      return true;
    });
  }, [allProducts, categoryFilter, debouncedSearch, maxPrice, minPrice, sizeFilter]);

  function resetFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setCategoryFilter("all");
    setSizeFilter("all");
    setMinPrice(priceBounds.min);
    setMaxPrice(priceBounds.max);
  }

  return {
    products,
    isLoading,
    error,
    searchInput,
    setSearchInput,
    categoryFilter,
    setCategoryFilter,
    sizeFilter,
    setSizeFilter,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    priceBounds,
    categoryOptions,
    sizeOptions,
    resetFilters,
  };
}
