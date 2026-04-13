import { Link } from "react-router-dom";
import { ProductPrice } from "../../../components/product/ProductPrice";
import { useAdminProducts } from "../hooks/useAdminProducts";

export function AdminProductsPage() {
  const { products, isLoading, isSaving, error, search, setSearch, togglePublish, toggleFeatured, refresh } = useAdminProducts();

  return (
    <section className="space-y-4">
      <div className="reveal-up rounded-3xl bg-surface-container-low p-6 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-secondary">ADMIN PRODUCTS</p>
            <h1 className="text-3xl font-black text-on-surface">إدارة المنتجات</h1>
          </div>
          <Link to="/admin/products/new" className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-on-primary">
            منتج جديد
          </Link>
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث بالاسم أو slug أو الفئة"
            className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-2 text-sm text-on-surface outline-none transition focus:border-primary sm:max-w-md"
          />
          <button
            type="button"
            onClick={() => void refresh()}
            className="rounded-xl bg-surface px-4 py-2 text-sm font-semibold text-on-surface transition hover:bg-surface-container-high"
          >
            تحديث القائمة
          </button>
        </div>

        {error ? <p className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <div className="overflow-hidden rounded-2xl bg-surface">
          <table className="w-full text-right text-sm">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="px-4 py-3">المنتج</th>
                <th className="px-4 py-3">الفئة</th>
                <th className="px-4 py-3">السعر</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {(isLoading ? [] : products).map((product) => (
                <tr key={product.id} className="border-t border-outline-variant/20">
                  <td className="px-4 py-3">
                    <Link to={`/products/${product.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-on-surface underline-offset-4 hover:underline">
                      {product.name_ar}
                    </Link>
                    <p className="text-xs text-on-surface-variant">/{product.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">{product.category ?? "-"}</td>
                  <td className="px-4 py-3">
                    <ProductPrice price={product.price_egp} salePrice={product.sale_price_egp} />
                  </td>
                  <td className="px-4 py-3">
                    <span className={`me-2 rounded-full px-3 py-1 text-xs ${product.is_published ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                      {product.is_published ? "منشور" : "مسودة"}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs ${product.is_featured ? "bg-blue-100 text-blue-700" : "bg-zinc-100 text-zinc-700"}`}>
                      {product.is_featured ? "مميز" : "عادي"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/admin/products/${product.id}/edit`} className="rounded-lg bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-high">
                        تعديل
                      </Link>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void togglePublish(product)}
                        className="rounded-lg bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-60"
                      >
                        {product.is_published ? "إلغاء النشر" : "نشر"}
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void toggleFeatured(product)}
                        className="rounded-lg bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-60"
                      >
                        {product.is_featured ? "إلغاء التمييز" : "تمييز"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-on-surface-variant">
                    جاري تحميل المنتجات...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-on-surface-variant">
                    لا توجد منتجات مطابقة للبحث.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
