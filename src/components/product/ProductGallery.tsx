import { useEffect, useMemo, useState } from "react";
import type { ProductImage } from "../../types/domain";

type ProductGalleryProps = {
  name: string;
  images?: ProductImage[];
};

export function ProductGallery({ name, images = [] }: ProductGalleryProps) {
  const sorted = useMemo(
    () => [...images].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order),
    [images],
  );
  const sources = useMemo(() => sorted.map((img) => img.image_path).filter(Boolean).slice(0, 4), [sorted]);
  const fallback = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1400&auto=format&fit=crop";
  const [selected, setSelected] = useState(sources[0] ?? "");

  useEffect(() => {
    if (sources.length === 0) {
      setSelected("");
      return;
    }

    if (!selected || !sources.includes(selected)) {
      setSelected(sources[0]);
    }
  }, [selected, sources]);

  if (sources.length === 0) {
    return (
      <div className="space-y-4">
        <div className="overflow-hidden rounded-3xl bg-surface-container-low p-3 shadow-soft">
          <div className="aspect-[4/5] w-full rounded-2xl bg-surface-container-high" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-[110px_1fr]">
      <div className="order-2 grid grid-cols-4 gap-3 md:order-1 md:grid-cols-1 md:content-start">
        {sources.map((src, index) => (
          <button
            key={`${src}-${index}`}
            onClick={() => setSelected(src)}
            className={`overflow-hidden rounded-xl border bg-surface transition ${selected === src ? "border-primary ring-1 ring-primary/40" : "border-outline-variant/25"}`}
            aria-label={`image-${index + 1}`}
            type="button"
          >
            <img src={src} alt={`${name}-${index + 1}`} className="aspect-[3/4] w-full object-cover" onError={(event) => (event.currentTarget.src = fallback)} />
          </button>
        ))}
      </div>

      <div className="order-1 overflow-hidden rounded-3xl bg-surface-container-low p-3 shadow-soft md:order-2">
        <img
          src={selected}
          alt={name}
          className="aspect-[4/5] w-full rounded-2xl object-cover transition duration-700 hover:scale-[1.01]"
          onError={() => setSelected(fallback)}
        />
      </div>
    </div>
  );
}
