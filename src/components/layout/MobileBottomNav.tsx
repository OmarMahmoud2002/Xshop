import { NavLink } from "react-router-dom";
import { useCart } from "../../features/cart/hooks/useCart";

const mobileLinks = [
  { to: "/", label: "الرئيسية" },
  { to: "/products", label: "المتجر" },
  { to: "/cart", label: "السلة" },
];

export function MobileBottomNav() {
  const { totalItems } = useCart();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-outline-variant/20 bg-surface/85 backdrop-blur-xl md:hidden">
      <ul className="grid grid-cols-3 px-3 py-2 text-center">
        {mobileLinks.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              className={({ isActive }) =>
                `block rounded-xl px-2 py-2 text-xs font-semibold ${isActive ? "bg-surface-container-high text-on-surface" : "text-on-surface-variant"}`
              }
            >
              {link.label}
              {link.to === "/cart" && totalItems > 0 ? (
                <span className="mr-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-on-primary">
                  {totalItems}
                </span>
              ) : null}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
