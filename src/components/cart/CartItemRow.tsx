import type { CartItem } from "../../features/cart/types";

type CartItemRowProps = {
  item: CartItem;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

export function CartItemRow({ item, onIncrease, onDecrease, onRemove }: CartItemRowProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-surface p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <img src={item.image} alt={item.name} className="h-24 w-20 rounded-xl object-cover" />
        <div>
          <h3 className="font-bold text-on-surface">{item.name}</h3>
          <p className="mt-1 text-sm text-on-surface-variant">
            {item.size ? `المقاس: ${item.size}` : ""}
            {item.size && item.color ? " | " : ""}
            {item.color ? `اللون: ${item.color}` : ""}
          </p>
          <p className="mt-2 text-sm text-on-surface-variant">{formatPrice(item.price)} ج.م</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={onIncrease} className="rounded-lg bg-surface-container-high px-3 py-1 text-on-surface" type="button">+</button>
        <span className="min-w-8 text-center font-semibold text-on-surface">{item.quantity}</span>
        <button onClick={onDecrease} className="rounded-lg bg-surface-container-high px-3 py-1 text-on-surface" type="button">-</button>
        <button onClick={onRemove} className="rounded-lg bg-red-50 px-3 py-1 text-red-700" type="button">حذف</button>
      </div>
    </article>
  );
}
