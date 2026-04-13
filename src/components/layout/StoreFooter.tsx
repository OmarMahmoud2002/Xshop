import { Link } from "react-router-dom";

export function StoreFooter() {
  return (
    <footer className="mt-14 border-t border-outline-variant/20 bg-surface-container-low/80">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-4 py-10 md:grid-cols-3 md:px-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-secondary">Xshop</p>
          <h3 className="mt-2 text-xl font-black text-on-surface">أناقة مصنوعة بعناية</h3>
          <p className="mt-2 text-sm text-on-surface-variant">تصاميم كلاسيكية بروح عصرية، بخامات مختارة وتجربة شراء عربية سلسة.</p>
        </div>

        <div>
          <p className="text-sm font-bold text-on-surface">روابط سريعة</p>
          <div className="mt-3 space-y-2 text-sm text-on-surface-variant">
            <Link to="/products" className="block transition hover:text-on-surface">
              المتجر
            </Link>
            <Link to="/cart" className="block transition hover:text-on-surface">
              السلة
            </Link>
            <Link to="/checkout" className="block transition hover:text-on-surface">
              إتمام الطلب
            </Link>
          </div>
        </div>

        <div>
          <p className="text-sm font-bold text-on-surface">خدمة العملاء</p>
          <p className="mt-3 text-sm text-on-surface-variant">
            واتساب:
            <span dir="ltr" className="ml-1 inline-block font-medium tracking-wide [unicode-bidi:isolate]">
              +20 11 00520861
            </span>
          </p>
          <p className="text-sm text-on-surface-variant">جميع الأسعار بالجنيه المصري.</p>
        </div>
      </div>

      <div className="border-t border-outline-variant/20 px-4 py-4 text-center text-xs text-on-surface-variant md:px-8">
        © {new Date().getFullYear()} Xshop. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
