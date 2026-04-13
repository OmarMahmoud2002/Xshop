import { useProducts } from "../hooks/useProducts";
import { ProductGrid } from "../../../components/product/ProductGrid";

export function CatalogPage() {
  const {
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
  } = useProducts();

  const safeMin = Math.min(minPrice, maxPrice);
  const safeMax = Math.max(minPrice, maxPrice);

  return (
    <div className="space-y-10">
      <section className="reveal-up rounded-3xl bg-surface-container-low p-8 shadow-soft">
        <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-secondary">NEW SEASON</p>
        <h1 className="mb-4 text-4xl font-black leading-tight text-on-surface md:text-6xl">التشكيلة الجديدة</h1>
      </section>

      {error ? <p className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-800">{error}</p> : null}

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="reveal-up h-fit rounded-3xl bg-surface-container-low p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-on-surface">Refine Selection</h2>
            <button type="button" onClick={resetFilters} className="rounded-lg bg-surface px-3 py-1 text-xs font-semibold text-on-surface hover:bg-surface-container-high">
              إعادة ضبط
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">بحث</span>
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="ابحث باسم المنتج"
                className="w-full rounded-xl border-0 bg-surface px-3 py-2 text-on-surface outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">الفئة</span>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="w-full rounded-xl border-0 bg-surface px-3 py-2 text-on-surface outline-none"
              >
                <option value="all">كل الفئات</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">المقاس</span>
              <select value={sizeFilter} onChange={(event) => setSizeFilter(event.target.value)} className="w-full rounded-xl border-0 bg-surface px-3 py-2 text-on-surface outline-none">
                <option value="all">كل المقاسات</option>
                {sizeOptions.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2 rounded-xl bg-surface p-3">
              <p className="text-xs font-semibold text-on-surface-variant">نطاق السعر</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[11px] text-on-surface-variant">الحد الأدنى</span>
                  <input
                    type="number"
                    min={priceBounds.min}
                    max={safeMax}
                    value={safeMin}
                    onChange={(event) => setMinPrice(Number(event.target.value) || 0)}
                    className="w-full rounded-lg border-0 bg-surface-container-low px-2 py-1 text-sm text-on-surface outline-none"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-on-surface-variant">الحد الأقصى</span>
                  <input
                    type="number"
                    min={safeMin}
                    max={priceBounds.max}
                    value={safeMax}
                    onChange={(event) => setMaxPrice(Number(event.target.value) || 0)}
                    className="w-full rounded-lg border-0 bg-surface-container-low px-2 py-1 text-sm text-on-surface outline-none"
                  />
                </label>
              </div>
              <input
                type="range"
                min={priceBounds.min}
                max={priceBounds.max}
                value={safeMin}
                onChange={(event) => setMinPrice(Number(event.target.value))}
                className="w-full"
              />
              <input
                type="range"
                min={priceBounds.min}
                max={priceBounds.max}
                value={safeMax}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </aside>

        <ProductGrid products={products} isLoading={isLoading} />
      </section>
    </div>
  );
}
