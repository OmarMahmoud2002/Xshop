import { Link, NavLink } from "react-router-dom";
import { useCart } from "../../features/cart/hooks/useCart";

const links = [
  { to: "/products", label: "المتجر" },
  { to: "/checkout", label: "إتمام الطلب" },
];

export function TopNav() {
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant/20 bg-surface/80 backdrop-blur-xl fade-in">
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 py-4 md:px-8">
        <Link className="text-xl font-black tracking-tight text-on-surface transition-transform duration-300 hover:scale-[1.02]" to="/">
          Xshop
        </Link>
        <nav className="hidden items-center gap-5 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-1 text-sm font-semibold transition-all ${isActive ? "bg-surface-container-high text-on-surface" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/cart" className="relative inline-flex items-center gap-2 rounded-full bg-surface-container-high px-3 py-1 text-sm font-semibold text-on-surface">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M6 8h12l-1 11H7L6 8Z" strokeLinejoin="round" />
              <path d="M9 8V7a3 3 0 0 1 6 0v1" strokeLinecap="round" />
            </svg>
            حقيبة التسوق
            {totalItems > 0 ? (
              <span className="absolute -left-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-on-primary">
                {totalItems}
              </span>
            ) : null}
          </Link>
        </nav>
      </div>
    </header>
  );
}
