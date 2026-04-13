import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  createProductCategory,
  createAdminProduct,
  getAdminProductById,
  listProductCategories,
  replaceAdminProductImages,
  replaceAdminProductVariants,
  updateAdminProduct,
  type ProductCategory,
} from "../../../services/supabase/products";
import { uploadProductImage } from "../../../services/supabase/storage";
import { slugifyArabicFriendly } from "../hooks/useAdminProducts";

type VariantFormState = {
  size: string;
  color: string;
  sku: string;
  stock_qty: string;
  is_active: boolean;
};

type ProductFormState = {
  slug: string;
  name_ar: string;
  description_ar: string;
  category: string;
  material: string;
  price_egp: string;
  sale_price_egp: string;
  is_published: boolean;
  is_featured: boolean;
};

const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const PRESET_COLORS = ["أسود", "أبيض", "بيج", "رمادي", "أزرق", "أخضر", "بني"];

const initialForm: ProductFormState = {
  slug: "",
  name_ar: "",
  description_ar: "",
  category: "",
  material: "",
  price_egp: "",
  sale_price_egp: "",
  is_published: true,
  is_featured: false,
};

function getFriendlySaveError(error: unknown) {
  if (error && typeof error === "object") {
    const maybeError = error as { code?: string; message?: string; details?: string; status?: number };

    if (maybeError.code === "23505" || maybeError.status === 409) {
      const details = (maybeError.details ?? "") + " " + (maybeError.message ?? "");

      if (details.includes("slug")) {
        return "هذا الرابط المختصر (Slug) مستخدم بالفعل. غيّر الـ Slug ثم حاول مرة أخرى.";
      }

      if (details.includes("sku")) {
        return "يوجد SKU مكرر. تأكد أن كل SKU فريد داخل المنتجات.";
      }

      return "يوجد تعارض في البيانات (Duplicate). راجع الحقول الفريدة ثم أعد المحاولة.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "تعذر حفظ المنتج. تحقق من الصلاحيات والبيانات.";
}

function getFriendlyImageUploadWarning(error: unknown) {
  const rawMessage = error instanceof Error ? error.message : String(error ?? "");
  const lower = rawMessage.toLowerCase();

  if (lower.includes("bucket") && lower.includes("not")) {
    return "تم حفظ المنتج لكن فشل رفع الصور: Bucket باسم product-images غير موجود. أنشئه من Supabase Storage ثم أعد رفع الصور.";
  }

  if (lower.includes("row-level security") || lower.includes("permission") || lower.includes("not authorized")) {
    return "تم حفظ المنتج لكن فشل رفع الصور بسبب الصلاحيات. راجع سياسات Storage وتأكد أن حساب الأدمن له صلاحية upload داخل bucket product-images.";
  }

  if (lower.includes("not authenticated") || lower.includes("jwt")) {
    return "تم حفظ المنتج لكن جلسة الأدمن غير صالحة لرفع الصور. أعد تسجيل الدخول ثم جرّب رفع الصور مرة أخرى.";
  }

  return "تم حفظ المنتج لكن حدثت مشكلة أثناء حفظ الصور. تحقق من إعدادات Storage في Supabase (bucket/policies) ثم أعد المحاولة.";
}

function buildVariantsFromSelections(
  selectedSizes: string[],
  selectedColors: string[],
  existingVariants: VariantFormState[],
  stockPerVariant: string,
) {
  const normalizedSizes = Array.from(new Set(selectedSizes.map((size) => size.trim()).filter(Boolean)));
  const normalizedColors = Array.from(new Set(selectedColors.map((color) => color.trim()).filter(Boolean)));

  if (normalizedSizes.length === 0 || normalizedColors.length === 0) {
    return existingVariants;
  }

  const stockFallback = String(Math.max(0, Math.floor(Number(stockPerVariant) || 0)));
  const byKey = new Map(existingVariants.map((variant) => [`${variant.size}::${variant.color}`, variant]));

  const combined: VariantFormState[] = [];
  normalizedSizes.forEach((size) => {
    normalizedColors.forEach((color) => {
      const key = `${size}::${color}`;
      const existing = byKey.get(key);
      combined.push(
        existing
          ? {
              size,
              color,
              sku: existing.sku,
              stock_qty: existing.stock_qty,
              is_active: existing.is_active,
            }
          : {
              size,
              color,
              sku: "",
              stock_qty: stockFallback,
              is_active: true,
            },
      );
    });
  });

  return combined;
}

export function AdminProductNewPage() {
  const { productId } = useParams();
  const [form, setForm] = useState<ProductFormState>(initialForm);
  const [isLoading, setIsLoading] = useState(Boolean(productId));
  const [isSaving, setIsSaving] = useState(false);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [extraImageFiles, setExtraImageFiles] = useState<Array<File | null>>([null, null, null]);
  const [variants, setVariants] = useState<VariantFormState[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [sizeDraft, setSizeDraft] = useState("");
  const [colorDraft, setColorDraft] = useState("");
  const [stockPerVariant, setStockPerVariant] = useState("0");
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  const isEditMode = Boolean(productId);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const data = await listProductCategories();
        if (!isMounted) return;
        setCategories(data);
      } catch {
        if (!isMounted) return;
        setError("تعذر تحميل قائمة الفئات.");
      } finally {
        if (isMounted) {
          setIsCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!productId) return;
    const targetProductId = productId;

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    async function loadProduct() {
      try {
        const product = await getAdminProductById(targetProductId);
        if (!isMounted) return;

        setForm({
          slug: product.slug,
          name_ar: product.name_ar,
          description_ar: product.description_ar ?? "",
          category: product.category ?? "",
          material: product.material ?? "",
          price_egp: String(product.price_egp),
          sale_price_egp: product.sale_price_egp ? String(product.sale_price_egp) : "",
          is_published: product.is_published,
          is_featured: product.is_featured,
        });

        const mappedVariants = (product.variants ?? []).map((variant) => ({
            size: variant.size,
            color: variant.color,
            sku: variant.sku ?? "",
            stock_qty: String(variant.stock_qty),
            is_active: variant.is_active,
          }));

        setVariants(mappedVariants);
        setSelectedSizes(Array.from(new Set(mappedVariants.map((variant) => variant.size))).filter(Boolean));
        setSelectedColors(Array.from(new Set(mappedVariants.map((variant) => variant.color))).filter(Boolean));
        setStockPerVariant(mappedVariants[0]?.stock_qty ?? "0");

        const sortedImages = [...(product.images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
        setExistingImages(sortedImages.map((image) => image.image_path));
      } catch {
        if (!isMounted) return;
        setError("تعذر تحميل بيانات المنتج للتعديل.");
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  const title = useMemo(() => (isEditMode ? "تعديل المنتج" : "إضافة منتج جديد"), [isEditMode]);

  function updateField<Key extends keyof ProductFormState>(key: Key, value: ProductFormState[Key]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleNameChange(value: string) {
    setForm((prev) => {
      const shouldAutoGenerateSlug = !prev.slug || prev.slug === slugifyArabicFriendly(prev.name_ar);
      return {
        ...prev,
        name_ar: value,
        slug: shouldAutoGenerateSlug ? slugifyArabicFriendly(value) : prev.slug,
      };
    });
  }

  function toggleSelection(type: "size" | "color", value: string) {
    const normalized = value.trim();
    if (!normalized) return;

    if (type === "size") {
      setSelectedSizes((prev) => (prev.includes(normalized) ? prev.filter((item) => item !== normalized) : [...prev, normalized]));
      return;
    }

    setSelectedColors((prev) => (prev.includes(normalized) ? prev.filter((item) => item !== normalized) : [...prev, normalized]));
  }

  function addCustomSize() {
    const normalized = sizeDraft.trim();
    if (!normalized) return;
    setSelectedSizes((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setSizeDraft("");
  }

  function addCustomColor() {
    const normalized = colorDraft.trim();
    if (!normalized) return;
    setSelectedColors((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setColorDraft("");
  }

  function updateExtraImage(index: number, file: File | null) {
    setExtraImageFiles((prev) => prev.map((item, itemIndex) => (itemIndex === index ? file : item)));
  }

  async function handleAddCategory() {
    const normalizedName = newCategoryName.trim();
    if (!normalizedName) {
      setError("أدخل اسم الفئة أولاً.");
      return;
    }

    setIsAddingCategory(true);
    setError(null);

    try {
      const created = await createProductCategory(normalizedName);
      setCategories((prev) => {
        const alreadyExists = prev.some((item) => item.id === created.id || item.name_ar === created.name_ar);
        const next = alreadyExists ? prev : [...prev, created];
        return [...next].sort((a, b) => a.name_ar.localeCompare(b.name_ar, "ar"));
      });
      updateField("category", created.name_ar);
      setNewCategoryName("");
    } catch {
      setError("تعذر إضافة الفئة الجديدة.");
    } finally {
      setIsAddingCategory(false);
    }
  }

  function rebuildVariantsFromSelections() {
    const stock = Math.max(0, Math.floor(Number(stockPerVariant) || 0));

    if (selectedSizes.length === 0 || selectedColors.length === 0) {
      setVariants([]);
      return;
    }

    const next: VariantFormState[] = [];

    selectedSizes.forEach((size) => {
      selectedColors.forEach((color) => {
        next.push({
          size,
          color,
          sku: "",
          stock_qty: String(stock),
          is_active: true,
        });
      });
    });

    setVariants(next);
  }

  function removeVariantRow(index: number) {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }

  function updateVariantField<Key extends keyof VariantFormState>(index: number, key: Key, value: VariantFormState[Key]) {
    setVariants((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);
    setWarningMessage(null);

    try {
      const normalizedSlug = (isEditMode && form.slug ? form.slug : slugifyArabicFriendly(form.name_ar)).trim();
      const payload = {
        slug: normalizedSlug,
        name_ar: form.name_ar.trim(),
        description_ar: form.description_ar.trim() || null,
        category: form.category.trim() || null,
        material: form.material.trim() || null,
        price_egp: Number(form.price_egp),
        sale_price_egp: form.sale_price_egp.trim() ? Number(form.sale_price_egp) : null,
        is_published: form.is_published,
        is_featured: form.is_featured,
      };

      if (!payload.slug || !payload.name_ar || Number.isNaN(payload.price_egp) || payload.price_egp <= 0) {
        throw new Error("يرجى إدخال اسم المنتج وسعر صحيح.");
      }

      if (payload.sale_price_egp !== null && payload.sale_price_egp > payload.price_egp) {
        throw new Error("سعر التخفيض يجب أن يكون أقل أو يساوي السعر الأساسي.");
      }

      if (!isEditMode && !coverImageFile) {
        throw new Error("صورة الغلاف مطلوبة عند إنشاء منتج جديد.");
      }

      const targetProductId = isEditMode && productId ? productId : await createAdminProduct({ ...payload, is_published: true });
      if (isEditMode && productId) {
        await updateAdminProduct(productId, payload);
      }

      const warnings: string[] = [];
      const hasAnyNewImage = Boolean(coverImageFile || extraImageFiles.some(Boolean));

      if (hasAnyNewImage) {
        try {
          const orderedFiles = [coverImageFile, ...extraImageFiles].filter((file): file is File => Boolean(file));
          const uploadedPaths: string[] = [];

          for (const file of orderedFiles) {
            const uploaded = await uploadProductImage(targetProductId, file);
            uploadedPaths.push(uploaded.filePath);
          }

          await replaceAdminProductImages(targetProductId, uploadedPaths);
        } catch (imageError) {
          warnings.push(getFriendlyImageUploadWarning(imageError));
        }
      }

      try {
        const variantsToSave = buildVariantsFromSelections(selectedSizes, selectedColors, variants, stockPerVariant);
        const normalizedVariants = variantsToSave.map((item) => ({
          size: item.size,
          color: item.color,
          sku: item.sku || null,
          stock_qty: Number(item.stock_qty) || 0,
          is_active: item.is_active,
        }));

        await replaceAdminProductVariants(targetProductId, normalizedVariants);
      } catch (variantError) {
        const details = variantError instanceof Error ? ` (${variantError.message})` : "";
        warnings.push(`تم حفظ المنتج لكن حدثت مشكلة أثناء حفظ المقاسات/الألوان${details}.`);
      }

      setSuccessMessage(isEditMode ? "تم حفظ التعديلات بنجاح." : "تم إنشاء المنتج بنجاح.");
      if (warnings.length > 0) {
        setWarningMessage(warnings.join(" "));
      }

      if (!isEditMode) {
        setForm(initialForm);
        setCoverImageFile(null);
        setExtraImageFiles([null, null, null]);
        setSelectedSizes([]);
        setSelectedColors([]);
        setVariants([]);
        setExistingImages([]);
      }
    } catch (err) {
      setError(getFriendlySaveError(err));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p className="rounded-2xl bg-surface-container-low p-6 text-on-surface-variant">جاري تحميل المنتج...</p>;
  }

  return (
    <section className="space-y-4">
      <div className="rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-secondary">ADMIN PRODUCT</p>
            <h1 className="text-3xl font-black text-on-surface">{title}</h1>
          </div>
          <Link to="/admin/products" className="rounded-xl bg-surface px-4 py-2 text-sm font-semibold text-on-surface hover:bg-surface-container-high">
            العودة للمنتجات
          </Link>
        </div>

        <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <label className="space-y-1">
            <span className="text-sm font-semibold text-on-surface">اسم المنتج</span>
            <input
              value={form.name_ar}
              onChange={(event) => handleNameChange(event.target.value)}
              required
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
            />
          </label>

          <label className="space-y-1 md:col-span-2">
            <span className="text-sm font-semibold text-on-surface">الوصف</span>
            <textarea
              value={form.description_ar}
              onChange={(event) => updateField("description_ar", event.target.value)}
              rows={4}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-on-surface">الفئة</span>
            <select
              value={form.category}
              onChange={(event) => updateField("category", event.target.value)}
              disabled={isCategoriesLoading}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
            >
              <option value="">اختر الفئة</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name_ar}>
                  {category.name_ar}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-1">
            <span className="text-sm font-semibold text-on-surface">إضافة فئة جديدة</span>
            <div className="flex gap-2">
              <input
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
                placeholder="مثال: فساتين سهرة"
                className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
              />
              <button
                type="button"
                onClick={() => void handleAddCategory()}
                disabled={isAddingCategory}
                className="rounded-xl bg-surface px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-60"
              >
                {isAddingCategory ? "جارٍ الإضافة" : "إضافة"}
              </button>
            </div>
          </div>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-on-surface">الخامة</span>
            <input
              value={form.material}
              onChange={(event) => updateField("material", event.target.value)}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-on-surface">السعر (ج.م)</span>
            <input
              type="number"
              min={1}
              step="0.01"
              value={form.price_egp}
              onChange={(event) => updateField("price_egp", event.target.value)}
              required
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-semibold text-on-surface">سعر التخفيض (اختياري)</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.sale_price_egp}
              onChange={(event) => updateField("sale_price_egp", event.target.value)}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
            />
          </label>

          <label className="space-y-1 md:col-span-2">
            <span className="text-sm font-semibold text-on-surface">صورة الغلاف {isEditMode ? "(اختيارية)" : "(مطلوبة)"}</span>
            <input
              type="file"
              accept="image/*"
              required={!isEditMode}
              onChange={(event) => setCoverImageFile(event.target.files?.[0] ?? null)}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm text-on-surface"
            />
          </label>

          {extraImageFiles.map((_, index) => (
            <label key={`extra-image-${index}`} className="space-y-1">
              <span className="text-sm font-semibold text-on-surface">صورة إضافية {index + 1} (اختيارية)</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => updateExtraImage(index, event.target.files?.[0] ?? null)}
                className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm text-on-surface"
              />
            </label>
          ))}

          {existingImages.length > 0 ? (
            <div className="md:col-span-2 rounded-2xl bg-surface p-4">
              <p className="mb-3 text-sm font-bold text-on-surface">الصور الحالية</p>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {existingImages.slice(0, 4).map((imagePath, index) => (
                  <img key={`${imagePath}-${index}`} src={imagePath} alt={`existing-${index + 1}`} className="aspect-square rounded-xl object-cover" />
                ))}
              </div>
            </div>
          ) : null}

          <div className="md:col-span-2 rounded-2xl bg-surface p-4">
            <p className="mb-3 text-sm font-bold text-on-surface">المقاسات (اختيار متعدد)</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {PRESET_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSelection("size", size)}
                  className={`rounded-xl px-3 py-1 text-sm transition ${selectedSizes.includes(size) ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface"}`}
                >
                  {size}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={sizeDraft}
                onChange={(event) => setSizeDraft(event.target.value)}
                placeholder="أضف مقاس مخصص"
                className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
              />
              <button
                type="button"
                onClick={addCustomSize}
                className="rounded-xl bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
              >
                إضافة
              </button>
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl bg-surface p-4">
            <p className="mb-3 text-sm font-bold text-on-surface">الألوان (اختيار متعدد)</p>
            <div className="mb-3 flex flex-wrap gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleSelection("color", color)}
                  className={`rounded-xl px-3 py-1 text-sm transition ${selectedColors.includes(color) ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface"}`}
                >
                  {color}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={colorDraft}
                onChange={(event) => setColorDraft(event.target.value)}
                placeholder="أضف لون مخصص"
                className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm outline-none transition focus:border-primary"
              />
              <button
                type="button"
                onClick={addCustomColor}
                className="rounded-xl bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
              >
                إضافة
              </button>
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl bg-surface p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-on-surface">توليد الـ Variants تلقائيا</p>
              <button
                type="button"
                onClick={rebuildVariantsFromSelections}
                className="rounded-lg bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
              >
                إنشاء Variants
              </button>
            </div>

            <label className="mb-3 block space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">المخزون الافتراضي لكل Variant</span>
              <input
                type="number"
                min={0}
                value={stockPerVariant}
                onChange={(event) => setStockPerVariant(event.target.value)}
                className="w-full rounded-lg border border-outline-variant/30 bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </label>

            <div className="space-y-3">
              {variants.length === 0 ? (
                <p className="text-xs text-on-surface-variant">حدد مقاسات وألوان ثم اضغط "إنشاء Variants".</p>
              ) : (
                variants.map((variant, index) => (
                  <div key={`${variant.size}-${variant.color}-${index}`} className="grid grid-cols-1 gap-2 rounded-xl bg-surface-container-low p-3 md:grid-cols-5">
                    <input
                      value={variant.size}
                      onChange={(event) => updateVariantField(index, "size", event.target.value)}
                      placeholder="المقاس"
                      className="rounded-lg border border-outline-variant/30 bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <input
                      value={variant.color}
                      onChange={(event) => updateVariantField(index, "color", event.target.value)}
                      placeholder="اللون"
                      className="rounded-lg border border-outline-variant/30 bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <input
                      value={variant.sku}
                      onChange={(event) => updateVariantField(index, "sku", event.target.value)}
                      placeholder="SKU (اختياري)"
                      className="rounded-lg border border-outline-variant/30 bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <input
                      type="number"
                      min={0}
                      value={variant.stock_qty}
                      onChange={(event) => updateVariantField(index, "stock_qty", event.target.value)}
                      placeholder="المخزون"
                      className="rounded-lg border border-outline-variant/30 bg-surface px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1 text-xs text-on-surface">
                        <input
                          type="checkbox"
                          checked={variant.is_active}
                          onChange={(event) => updateVariantField(index, "is_active", event.target.checked)}
                        />
                        فعال
                      </label>
                      <button
                        type="button"
                        onClick={() => removeVariantRow(index)}
                        className="rounded-lg bg-red-50 px-2 py-1 text-xs font-semibold text-red-700"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-on-surface">
            <input type="checkbox" checked={form.is_featured} onChange={(event) => updateField("is_featured", event.target.checked)} />
            تمييز المنتج
          </label>

          {error ? <p className="md:col-span-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          {warningMessage ? <p className="md:col-span-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-700">{warningMessage}</p> : null}
          {successMessage ? <p className="md:col-span-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{successMessage}</p> : null}

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-2xl bg-primary px-6 py-3 text-sm font-bold text-on-primary transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "جارٍ الحفظ..." : isEditMode ? "حفظ التعديلات" : "إنشاء المنتج"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
