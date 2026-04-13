# PROJECT PLAN - Arabic RTL E-commerce MVP (React + Supabase)

## 1) Executive Summary

هذا المشروع سيعيد استخدام واجهات Stitch الحالية (بدون إعادة تصميم من الصفر) مع إعادة هيكلة احترافية فوق React + Supabase لبناء MVP جاهز للإنتاج بشكل بسيط.

التركيز في MVP:
- واجهة متجر عربية RTL متسقة مع الهوية الحالية.
- Cart في localStorage فقط (بدون backend cart).
- Guest checkout فقط للعملاء.
- Admin login فقط عبر Supabase Auth.
- تخزين الطلبات في قاعدة البيانات.
- دمج WhatsApp بعد إنشاء الطلب.

---

## 2) Analysis of Existing Stitch UI (Important)

## 2.1 Files analyzed

- stitch/stitch/premium_shop_4_col_grid/code.html
- stitch/stitch/product_details_luxe_nile/code.html
- stitch/stitch/cart_checkout_luxe_nile/code.html
- stitch/stitch/admin_dashboard_luxe_nile/code.html
- stitch/stitch/admin_orders_management/code.html
- stitch/stitch/admin_add_new_product/code.html
- stitch/stitch/luxe_nile/DESIGN.md

## 2.2 UI patterns already available (to be reused)

- RTL-first layout in all main screens.
- Consistent visual tokens (surface tiers, primary black, muted gold secondary).
- Typography stack: IBM Plex Sans Arabic + Manrope + Inter.
- Repeated global shells:
  - Top navigation (shop + admin variants)
  - Mobile bottom nav
  - Sidebar filters/admin navigation
- Repeated commerce blocks:
  - Product cards/grid
  - Product gallery + selectors (sizes/colors)
  - Cart item row + order summary
  - Checkout form blocks
- Repeated admin blocks:
  - KPI cards
  - Orders table + status chips
  - Product form + media uploader states

## 2.3 Design system constraints extracted from DESIGN.md

- "No-line rule": الاعتماد على tonal separation بدل borders الصلبة.
- Layering عبر درجات surface وليس كثافة shadows.
- Glass/blur لعناصر التنقل الثابتة.
- Arabic editorial rhythm + asymmetry محسوبة.
- اللون secondary يستخدم كـaccent فقط وليس لون أساسي واسع.

## 2.4 Refactor mapping: Stitch -> React routes/modules

- premium_shop_4_col_grid -> / (Home), /products (Catalog)
- product_details_luxe_nile -> /products/:slug (Product details)
- cart_checkout_luxe_nile -> /cart, /checkout, /order/success
- admin_dashboard_luxe_nile -> /admin (Dashboard)
- admin_orders_management -> /admin/orders
- admin_add_new_product -> /admin/products/new

## 2.5 Reuse strategy (no rebuild)

- نقل التصميم كما هو بصريًا، ثم تفكيكه لمكونات React قابلة لإعادة الاستخدام.
- استخراج tokens والألوان والخطوط في theme موحد (Tailwind config أو CSS variables).
- تحويل كل section متكرر إلى component مستقل مع props واضحة.
- فصل منطق البيانات (hooks/services) عن العرض (presentational components).

---

## 3) Target System Architecture

## 3.1 High-level architecture

- Frontend: React + Vite + TypeScript + Tailwind (RTL enabled).
- Backend-as-a-service: Supabase (Postgres + Auth + Storage + RLS).
- Client state:
  - Server state via Supabase queries.
  - Local UI state عبر React hooks.
  - Cart state في localStorage.
- Admin security:
  - Supabase Auth (email/password) لمدير المتجر فقط.
  - حماية صفحات /admin عبر route guard.
  - RLS policies تمنع أي وصول إداري بدون مستخدم مصرح.

## 3.2 Runtime flows

- Public storefront (anonymous):
  - يقرأ products من Supabase.
  - يضيف عناصر cart محليًا فقط.
  - يرسل checkout كـ order إلى DB.
- Admin area (authenticated):
  - login/logout.
  - CRUD للمنتجات والصور.
  - إدارة حالات الطلب.

---

## 4) Recommended Project Structure

```text
/
  src/
    app/
      router/
        routes.tsx
        guards.tsx
      providers/
        AppProviders.tsx
    assets/
      fonts/
      icons/
    components/
      common/
        Button.tsx
        Input.tsx
        Modal.tsx
        SectionHeader.tsx
      layout/
        TopNav.tsx
        MobileBottomNav.tsx
        AdminSidebar.tsx
        PageContainer.tsx
      product/
        ProductCard.tsx
        ProductGrid.tsx
        ProductGallery.tsx
        ProductPrice.tsx
      cart/
        CartItemRow.tsx
        CartSummaryCard.tsx
      admin/
        KpiCard.tsx
        OrdersTable.tsx
        ProductForm.tsx
        ImageUploader.tsx
    features/
      catalog/
        pages/CatalogPage.tsx
        hooks/useProducts.ts
      product-details/
        pages/ProductDetailsPage.tsx
      cart/
        pages/CartPage.tsx
        hooks/useCart.ts
        storage/cartStorage.ts
        types.ts
      checkout/
        pages/CheckoutPage.tsx
        pages/OrderSuccessPage.tsx
        hooks/useCheckout.ts
        validation.ts
      admin-auth/
        pages/AdminLoginPage.tsx
        hooks/useAdminAuth.ts
      admin-dashboard/
        pages/AdminDashboardPage.tsx
      admin-products/
        pages/AdminProductsPage.tsx
        pages/AdminProductNewPage.tsx
        hooks/useAdminProducts.ts
      admin-orders/
        pages/AdminOrdersPage.tsx
        hooks/useAdminOrders.ts
    services/
      supabase/
        client.ts
        auth.ts
        products.ts
        orders.ts
        storage.ts
      whatsapp/
        whatsapp.ts
    styles/
      globals.css
      theme.css
    types/
      db.ts
      domain.ts
    utils/
      formatters.ts
      rtl.ts
      constants.ts
  supabase/
    migrations/
    seed/
  PROJECT_PLAN.md
  SUPABASE_SETUP.md
  .env.example
```

---

## 5) Feature Breakdown (MVP Scope)

## 5.1 Storefront

- Product listing with filters/sorting (basic).
- Product details page (gallery, sizes/colors, add-to-cart).
- Cart page (update quantity, remove items).
- Checkout page (name, WhatsApp, address, governorate).
- Order success state + WhatsApp CTA.

## 5.2 Admin

- Admin login page.
- Dashboard KPIs (basic counts/sales summary).
- Products management:
  - Add product
  - Edit basic fields
  - Toggle published/featured
  - Upload images to storage
- Orders management:
  - List/search/filter
  - Update order status

## 5.3 Non-functional essentials

- Arabic RTL correctness across all pages.
- Responsive behavior (mobile + desktop).
- Basic error states and empty states.
- Basic logging and user-safe error messages.

---

## 6) Data Model (Business-driven)

Core entities:
- products
- product_images
- product_variants
- orders
- order_items
- shipping_governorates
- admin_profiles (mapping auth users to admin role)

Business rules:
- Cart not persisted in DB.
- Order is persisted only when user confirms checkout.
- Orders can be created by anonymous users.
- Admin-only operations guarded by auth + RLS.

---

## 7) Data Flow Explanation

## 7.1 Product browsing flow

1. Catalog page loads.
2. `services/supabase/products.ts` fetches published products.
3. UI components (`ProductGrid`, `ProductCard`) render mapped data.

## 7.2 Cart flow (localStorage)

1. User clicks add-to-cart.
2. `useCart` updates in-memory state.
3. `cartStorage.ts` persists full cart snapshot in localStorage.
4. Cart page reads from localStorage on app boot.

## 7.3 Checkout -> Order flow

1. User fills guest checkout form.
2. Validation runs client-side.
3. Create order row in `orders`.
4. Insert order items in `order_items`.
5. On success:
   - clear local cart
   - navigate to success page
   - generate WhatsApp deep-link with order reference

## 7.4 Admin flow

1. Admin login via Supabase Auth.
2. Route guard verifies session + admin profile.
3. Admin pages call service layer for CRUD and updates.
4. RLS ensures only admins can mutate catalog/orders.

---

## 8) Implementation Strategy (Phased, no big-bang)

## Phase 1: Setup project structure

Deliverables:
- React + TypeScript + Tailwind + RTL bootstrap.
- Theme tokens extracted from Stitch design.
- Shared layout components and base routing skeleton.

Acceptance criteria:
- All base routes render placeholder pages in RTL.
- Fonts and color tokens match Stitch baseline.

## Phase 2: Setup Supabase

Deliverables:
- Supabase project configured.
- Tables + relations + indexes + RLS applied.
- Auth and storage buckets configured.

Acceptance criteria:
- Public product read works.
- Admin write operations secured by RLS.

## Phase 3: Products module

Deliverables:
- Catalog page + product details page wired to DB.
- Product card/gallery components reused from Stitch patterns.

Acceptance criteria:
- Published products appear correctly with images and price.

## Phase 4: Cart system (localStorage)

Deliverables:
- `useCart` hook + storage adapter.
- Add/remove/update quantity.
- Cart summary totals.

Acceptance criteria:
- Cart survives page refresh.
- No cart data stored in backend.

## Phase 5: Checkout

Deliverables:
- Guest checkout form + validation.
- Create order + order items transaction flow.
- Success page with WhatsApp CTA.

Acceptance criteria:
- Successful checkout persists order and empties cart.

## Phase 6: Orders

Deliverables:
- Admin orders list with filters and status transitions.
- Basic KPI counts from orders table.

Acceptance criteria:
- Admin can update order status end-to-end.

## Phase 7: Admin dashboard

Deliverables:
- Admin authentication guard.
- Product create/edit + image uploads.
- Dashboard overview cards.

Acceptance criteria:
- Non-admin cannot access admin routes.
- Admin can manage products and see order metrics.

---

## 9) Coding Rules (Team Guidelines)

- Clean, readable code with consistent naming.
- Reusable components first; no duplicated page-specific blocks.
- Separate UI from logic:
  - UI in `components/*`
  - business logic in `features/*/hooks`
  - API calls in `services/supabase/*`
- Keep hooks focused (single responsibility).
- Strong typing for domain models and API responses.
- Centralized constants for statuses and config values.
- Defensive error handling with user-friendly messages.

---

## 10) Business Logic Checklist (Explicit)

- Cart in localStorage only: REQUIRED.
- Guest checkout only: REQUIRED.
- Admin login only via Supabase Auth: REQUIRED.
- Orders stored in database: REQUIRED.
- WhatsApp integration after order: REQUIRED.

---

## 11) Risks and Mitigation

- Risk: Anonymous order creation may allow spam.
  - Mitigation: rate limiting (edge), honeypot field, optional captcha later.
- Risk: Stitch HTML has duplicated static snippets.
  - Mitigation: extract component primitives and avoid direct copy-paste pages.
- Risk: Admin privilege misconfiguration.
  - Mitigation: strict RLS + explicit admin_profiles check.

---

## 12) Questions / Clarifications

Resolved decisions:
1. العملة: الجنيه المصري فقط.
2. حالات الطلب: `pending`, `shipped`, `completed`, `cancelled`.
3. الشحن: حسب المحافظة.
4. WhatsApp: `+20 11 00520861`.
5. تنسيق رقم الطلب: بسيط (مثل `LN-000001`).
6. Variants مطلوبة في MVP: أحجام + ألوان.
7. الأدمن في البداية: مستخدم واحد.

---

## 13) Delivery Mode Before Implementation

هذا المستند هو blueprint تسليم لفريق التطوير، والقرارات الأساسية مثبتة، ويمكن البدء بالتنفيذ المرحلي مباشرة.

---

## 14) Implementation Status (Verified)

- Phase 1: Completed.
- Phase 2: Completed.
- Phase 3: Completed.
- Phase 4: Completed.
- Phase 5: Completed.
- Phase 6: Completed.
- Phase 7: Completed.

Current verification snapshot:
- Admin guard + admin auth integrated with Supabase session and admin_profiles checks.
- Orders dashboard/management live with status transitions and KPI cards.
- Product admin flow supports create/edit, publish/feature toggles, image upload, and variants (size/color/stock).
- Storefront, cart (localStorage), checkout persistence, and WhatsApp success flow are connected end-to-end.
- Build passes successfully with route-level code splitting via lazy loading.
