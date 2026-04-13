import { useMemo, useState } from "react";
import { buildWhatsappChatLink } from "../../services/whatsapp/whatsapp";

export function WhatsAppChatWidget() {
  const phoneNumber = import.meta.env.VITE_WHATSAPP_NUMBER ?? "";
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");

  const formattedPhone = useMemo(() => {
    const raw = String(phoneNumber).replace(/\D/g, "");
    if (!raw) return "";

    if (raw.startsWith("20") && raw.length >= 12) {
      return `+${raw.slice(0, 2)} ${raw.slice(2, 4)} ${raw.slice(4)}`;
    }

    return `+${raw}`;
  }, [phoneNumber]);

  function handleSend() {
    const trimmed = message.trim();
    if (!trimmed || !phoneNumber) return;

    const href = buildWhatsappChatLink({
      phoneNumber,
      message: trimmed,
    });

    window.open(href, "_blank", "noopener,noreferrer");
    setMessage("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="mb-3 w-[320px] overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl" dir="rtl">
          <div className="flex items-center justify-between bg-[#128C7E] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">فريق Xshop</p>
              <p className="text-xs opacity-90">متاح الآن</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-white/90 transition hover:bg-white/15"
              aria-label="إغلاق الشات"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="bg-[#E5DDD5] p-3">
            <div className="mb-3 max-w-[90%] rounded-2xl rounded-tr-sm bg-[#DCF8C6] px-3 py-2 text-sm text-slate-800 shadow-sm">
              <p>مرحبا 👋 كيف يمكننا مساعدتك؟</p>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 p-3">
            <button
              type="button"
              onClick={handleSend}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white disabled:opacity-50"
              disabled={!message.trim() || !phoneNumber}
              aria-label="إرسال رسالة واتساب"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                <path d="M3 20 21 12 3 4v6l12 2-12 2v6Z" />
              </svg>
            </button>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSend();
                }
              }}
              placeholder="اكتب رسالتك..."
              className="h-10 w-full rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none focus:border-emerald-400"
            />
          </div>

          {formattedPhone ? (
            <p className="border-t border-slate-200 bg-white px-3 py-2 text-center text-xs text-slate-500">
              رقم الخدمة:
              <span dir="ltr" className="ml-1 inline-block [unicode-bidi:isolate]">
                {formattedPhone}
              </span>
            </p>
          ) : null}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:brightness-95"
        aria-label="فتح واتساب"
      >
        <span className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/50 animate-ping" aria-hidden />
        <svg viewBox="0 0 24 24" className="relative z-10 h-7 w-7" fill="currentColor" aria-hidden>
          <path d="M20.52 3.48A11.82 11.82 0 0 0 12.12 0C5.5 0 .12 5.38.12 12c0 2.1.55 4.17 1.59 5.99L0 24l6.19-1.63A11.9 11.9 0 0 0 12.12 24C18.74 24 24.12 18.62 24.12 12c0-3.17-1.23-6.15-3.6-8.52Zm-8.4 18.5a9.95 9.95 0 0 1-5.08-1.39l-.36-.21-3.68.97.98-3.59-.23-.37A9.93 9.93 0 0 1 2.12 12c0-5.51 4.49-10 10-10s10 4.49 10 10-4.49 9.98-10 9.98Zm5.48-7.47c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.47s1.07 2.86 1.22 3.06c.15.2 2.1 3.2 5.1 4.49.71.31 1.27.5 1.7.64.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
        </svg>
      </button>
    </div>
  );
}
