import { Link, NavLink } from "react-router-dom";

const adminTopLinks = [
  { to: "/admin", label: "لوحة التحكم" },
  { to: "/admin/products", label: "المنتجات" },
  { to: "/admin/orders", label: "الطلبات" },
  { to: "/admin/shipping", label: "الشحن" },
];

export function AdminTopNav() {
  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant/20 bg-surface/80 backdrop-blur-xl fade-in">
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between px-4 py-4 md:px-8">
        <Link className="text-xl font-black tracking-tight text-on-surface transition-transform duration-300 hover:scale-[1.02]" to="/admin">
          Xshop Admin
        </Link>

        <nav className="hidden items-center gap-3 md:flex">
          {adminTopLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/admin"}
              className={({ isActive }) =>
                `rounded-full px-3 py-1 text-sm font-semibold transition-all ${isActive ? "bg-surface-container-high text-on-surface" : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"}`
              }
            >
              {link.label}
            </NavLink>
          ))}

          <Link to="/products" className="rounded-full bg-surface-container-high px-3 py-1 text-sm font-semibold text-on-surface">
            عرض المتجر
          </Link>
        </nav>
      </div>
    </header>
  );
}