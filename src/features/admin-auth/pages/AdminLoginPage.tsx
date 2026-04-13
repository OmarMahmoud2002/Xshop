import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { adminSignIn, assertAdminAfterSignIn } from "../../../services/supabase/auth";

type LocationState = {
  from?: {
    pathname?: string;
  };
};

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const redirectTo = useMemo(() => {
    const state = (location.state as LocationState | null) ?? null;
    return state?.from?.pathname && state.from.pathname.startsWith("/admin") ? state.from.pathname : "/admin";
  }, [location.state]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await adminSignIn(email.trim(), password);
      await assertAdminAfterSignIn();
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "تعذر تسجيل الدخول. حاول مرة أخرى.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-screen w-full max-w-xl items-center py-12">
      <div className="w-full rounded-3xl border border-outline-variant/20 bg-surface-container p-6 shadow-glow sm:p-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-sand-700">LUXE NILE ADMIN</p>
        <h1 className="mt-3 text-2xl font-black text-on-surface">تسجيل دخول الإدارة</h1>
        <p className="mt-2 text-sm text-on-surface-variant">الدخول متاح فقط للحسابات المضافة داخل جدول admin_profiles.</p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-1">
            <span className="text-sm font-semibold text-on-surface">البريد الإلكتروني</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:border-primary"
              placeholder="admin@example.com"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-semibold text-on-surface">كلمة المرور</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-2xl border border-outline-variant/30 bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:border-primary"
              placeholder="••••••••"
            />
          </label>

          {errorMessage ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-primary px-5 py-3 text-sm font-bold text-on-primary transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "جارٍ تسجيل الدخول..." : "دخول لوحة الإدارة"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/" className="text-sm font-semibold text-sand-700 transition hover:text-on-surface">
            العودة إلى المتجر
          </Link>
        </div>
      </div>
    </section>
  );
}
