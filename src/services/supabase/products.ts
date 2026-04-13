import { supabase } from "./client";
import type { Product } from "../../types/domain";

type ProductRow = Omit<Product, "images" | "variants"> & {
  product_images?: Product["images"];
  product_variants?: Product["variants"];
};

type AdminProductPayload = {
  slug: string;
  name_ar: string;
  description_ar?: string | null;
  category?: string | null;
  material?: string | null;
  price_egp: number;
  sale_price_egp?: number | null;
  is_published: boolean;
  is_featured: boolean;
};

export type ProductCategory = {
  id: string;
  name_ar: string;
  slug: string;
  is_active: boolean;
};

export type AdminVariantPayload = {
  size: string;
  color: string;
  sku?: string | null;
  stock_qty: number;
  is_active: boolean;
};

const productSelect =
  "id,slug,name_ar,description_ar,category,material,price_egp,sale_price_egp,is_published,is_featured,product_images(id,product_id,image_path,sort_order,is_cover),product_variants(id,product_id,size,color,sku,stock_qty,is_active)";

const PRODUCT_IMAGES_BUCKET = "product-images";

function toStoragePublicUrlIfNeeded(imagePath: string) {
  const value = imagePath.trim();
  if (!value) return value;

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const normalizedPath = value.replace(/^\/+/, "");
  const { data } = supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(normalizedPath);
  return data.publicUrl;
}

function slugifySimple(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FF\w-]/g, "")
    .replace(/-+/g, "-");
}

function mapProduct(row: ProductRow): Product {
  const sortedImages = [...(row.product_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((image) => ({
      ...image,
      image_path: toStoragePublicUrlIfNeeded(image.image_path),
    }));

  return {
    id: row.id,
    slug: row.slug,
    name_ar: row.name_ar,
    description_ar: row.description_ar,
    category: row.category,
    material: row.material,
    price_egp: Number(row.price_egp),
    sale_price_egp: row.sale_price_egp === null ? null : Number(row.sale_price_egp),
    is_published: row.is_published,
    is_featured: row.is_featured,
    images: sortedImages,
    variants: row.product_variants ?? [],
  };
}

export async function listProductCategories() {
  const { data, error } = await supabase
    .from("product_categories")
    .select("id,name_ar,slug,is_active")
    .eq("is_active", true)
    .order("name_ar", { ascending: true })
    .limit(200);

  if (error) {
    throw error;
  }

  return (data ?? []) as ProductCategory[];
}

export async function createProductCategory(nameAr: string) {
  const normalizedName = nameAr.trim();
  if (!normalizedName) {
    throw new Error("اسم الفئة مطلوب.");
  }

  const payload = {
    name_ar: normalizedName,
    slug: slugifySimple(normalizedName),
    is_active: true,
  };

  const { data, error } = await supabase
    .from("product_categories")
    .upsert(payload, { onConflict: "name_ar" })
    .select("id,name_ar,slug,is_active")
    .single();

  if (error) {
    throw error;
  }

  return data as ProductCategory;
}

export async function getPublishedProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as ProductRow[]).map(mapProduct);
}

export async function getProductBySlug(slug: string) {
  const { data, error } = await supabase
    .from("products")
    .select(productSelect)
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error) {
    throw error;
  }

  return mapProduct(data as ProductRow);
}

export async function listAdminProducts() {
  const { data, error } = await supabase.from("products").select(productSelect).order("created_at", { ascending: false }).limit(300);

  if (error) {
    throw error;
  }

  return ((data ?? []) as ProductRow[]).map(mapProduct);
}

export async function getAdminProductById(productId: string) {
  const { data, error } = await supabase.from("products").select(productSelect).eq("id", productId).single();

  if (error) {
    throw error;
  }

  return mapProduct(data as ProductRow);
}

export async function createAdminProduct(payload: AdminProductPayload) {
  const { data, error } = await supabase.from("products").insert(payload).select("id").single();

  if (error) {
    throw error;
  }

  return data.id as string;
}

export async function updateAdminProduct(productId: string, payload: Partial<AdminProductPayload>) {
  const { error } = await supabase.from("products").update(payload).eq("id", productId);

  if (error) {
    throw error;
  }

  return true;
}

export async function addAdminProductImage(productId: string, imagePath: string, isCover = false, sortOrder = 0) {
  if (isCover) {
    await supabase.from("product_images").update({ is_cover: false }).eq("product_id", productId);
  }

  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    image_path: imagePath,
    is_cover: isCover,
    sort_order: sortOrder,
  });

  if (error) {
    throw error;
  }

  return true;
}

export async function replaceAdminProductImages(productId: string, imagePaths: string[]) {
  const normalized = imagePaths.map((item) => item.trim()).filter(Boolean).slice(0, 4);

  const { error: deleteError } = await supabase.from("product_images").delete().eq("product_id", productId);
  if (deleteError) {
    throw deleteError;
  }

  if (normalized.length === 0) {
    return true;
  }

  const rows = normalized.map((imagePath, index) => ({
    product_id: productId,
    image_path: imagePath,
    is_cover: index === 0,
    sort_order: index,
  }));

  const { error: insertError } = await supabase.from("product_images").insert(rows);
  if (insertError) {
    throw insertError;
  }

  return true;
}

export async function replaceAdminProductVariants(productId: string, variants: AdminVariantPayload[]) {
  const { error: deleteError } = await supabase.from("product_variants").delete().eq("product_id", productId);

  if (deleteError) {
    throw deleteError;
  }

  const normalized = variants
    .map((item) => ({
      product_id: productId,
      size: item.size.trim(),
      color: item.color.trim(),
      sku: item.sku?.trim() ? item.sku.trim() : null,
      stock_qty: Math.max(0, Math.floor(item.stock_qty)),
      is_active: item.is_active,
    }))
    .filter((item) => item.size && item.color);

  if (normalized.length === 0) {
    return true;
  }

  const { error: insertError } = await supabase.from("product_variants").insert(normalized);

  if (insertError) {
    throw insertError;
  }

  return true;
}
