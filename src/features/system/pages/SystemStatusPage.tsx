import { useEffect, useState } from "react";
import { pingSupabaseHealth } from "../../../services/supabase/health";

export function SystemStatusPage() {
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("جار التحقق من اتصال Supabase...");

  useEffect(() => {
    let mounted = true;

    async function check() {
      try {
        await pingSupabaseHealth();
        if (!mounted) return;
        setStatus("ok");
        setMessage("الاتصال بقاعدة البيانات يعمل بنجاح.");
      } catch {
        if (!mounted) return;
        setStatus("error");
        setMessage("تعذر الوصول لقاعدة البيانات. راجع env أو سياسات RLS.");
      }
    }

    check();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="reveal-up rounded-3xl bg-surface-container-low p-8 shadow-soft">
      <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-secondary">SYSTEM HEALTH</p>
      <h1 className="mb-4 text-3xl font-black text-on-surface md:text-4xl">حالة النظام</h1>
      <div className="rounded-2xl bg-surface p-6">
        <div className="mb-3 flex items-center gap-3">
          <span
            className={`inline-block h-3 w-3 rounded-full ${
              status === "ok" ? "bg-green-600" : status === "error" ? "bg-red-600" : "bg-amber-500"
            }`}
          />
          <strong className="text-on-surface">{status === "ok" ? "جاهز" : status === "error" ? "يوجد خطأ" : "جاري الفحص"}</strong>
        </div>
        <p className="text-on-surface-variant">{message}</p>
      </div>
    </section>
  );
}
