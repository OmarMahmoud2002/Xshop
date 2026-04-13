import { useEffect, useState } from "react";
import type { Product } from "../../../types/domain";
import { getProductBySlug, getPublishedProducts } from "../../../services/supabase/products";

type ProductDetailsState = {
  product: Product | null;
  relatedProducts: Product[];
  isLoading: boolean;
  error: string | null;
};

export function useProductDetails(slug?: string) {
  const [state, setState] = useState<ProductDetailsState>({
    product: null,
    relatedProducts: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    async function run() {
      if (!slug) {
        setState({ product: null, relatedProducts: [], isLoading: false, error: "معرّف المنتج غير صالح." });
        return;
      }

      try {
        const product = await getProductBySlug(slug);
        const relatedAll = await getPublishedProducts();
        const related = relatedAll.filter((item) => item.slug !== slug).slice(0, 3);

        if (!mounted) return;

        setState({ product, relatedProducts: related, isLoading: false, error: null });
      } catch {
        if (!mounted) return;
        setState({ product: null, relatedProducts: [], isLoading: false, error: "تعذر تحميل بيانات المنتج." });
      }
    }

    run();

    return () => {
      mounted = false;
    };
  }, [slug]);

  return state;
}
