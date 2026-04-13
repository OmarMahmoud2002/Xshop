import { NavLink, useNavigate } from "react-router-dom";
import { adminSignOut } from "../../services/supabase/auth";

const adminLinks = [
  { to: "/admin", label: "نظرة عامة" },
  { to: "/admin/products", label: "إدارة المنتجات" },
  { to: "/admin/products/new", label: "منتج جديد" },
  { to: "/admin/orders", label: "الطلبات" },
  { to: "/admin/shipping", label: "شحن المحافظات" },
];

export function AdminSidebar() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await adminSignOut();
    navigate("/admin/login", { replace: true });
  }

  return (
    <aside className="hidden w-64 shrink-0 rounded-3xl bg-surface-container-low p-4 xl:block">
      <p className="mb-3 px-2 text-xs font-semibold tracking-[0.2em] text-secondary">ADMIN</p>
      <ul className="space-y-1">
        {adminLinks.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              end={link.to === "/admin"}
              className={({ isActive }) =>
                `block rounded-xl px-3 py-2 text-sm font-semibold ${isActive ? "bg-surface-container-high text-on-surface" : "text-on-surface-variant hover:bg-surface-container"}`
              }
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        className="mt-4 w-full rounded-xl bg-surface px-3 py-2 text-sm font-semibold text-on-surface transition hover:bg-surface-container-high"
      >
        تسجيل الخروج
      </button>
    </aside>
  );
}
