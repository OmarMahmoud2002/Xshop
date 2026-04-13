import { Suspense, lazy } from "react";
import type { ReactNode } from "react";
import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import { AdminGuard } from "./guards";
import { TopNav } from "../../components/layout/TopNav";
import { MobileBottomNav } from "../../components/layout/MobileBottomNav";
import { PageContainer } from "../../components/layout/PageContainer";
import { AdminSidebar } from "../../components/layout/AdminSidebar";
import { AdminTopNav } from "../../components/layout/AdminTopNav";
import { StoreFooter } from "../../components/layout/StoreFooter";
import { WhatsAppChatWidget } from "../../components/common/WhatsAppChatWidget";

const CatalogPage = lazy(() => import("../../features/catalog/pages/CatalogPage").then((module) => ({ default: module.CatalogPage })));
const ProductDetailsPage = lazy(() => import("../../features/product-details/pages/ProductDetailsPage").then((module) => ({ default: module.ProductDetailsPage })));
const CartPage = lazy(() => import("../../features/cart/pages/CartPage").then((module) => ({ default: module.CartPage })));
const CheckoutPage = lazy(() => import("../../features/checkout/pages/CheckoutPage").then((module) => ({ default: module.CheckoutPage })));
const OrderSuccessPage = lazy(() => import("../../features/checkout/pages/OrderSuccessPage").then((module) => ({ default: module.OrderSuccessPage })));
const AdminLoginPage = lazy(() => import("../../features/admin-auth/pages/AdminLoginPage").then((module) => ({ default: module.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import("../../features/admin-dashboard/pages/AdminDashboardPage").then((module) => ({ default: module.AdminDashboardPage })));
const AdminProductNewPage = lazy(() => import("../../features/admin-products/pages/AdminProductNewPage").then((module) => ({ default: module.AdminProductNewPage })));
const AdminProductsPage = lazy(() => import("../../features/admin-products/pages/AdminProductsPage").then((module) => ({ default: module.AdminProductsPage })));
const AdminOrdersPage = lazy(() => import("../../features/admin-orders/pages/AdminOrdersPage").then((module) => ({ default: module.AdminOrdersPage })));
const AdminShippingPage = lazy(() => import("../../features/admin-shipping/pages/AdminShippingPage").then((module) => ({ default: module.AdminShippingPage })));
const SystemStatusPage = lazy(() => import("../../features/system/pages/SystemStatusPage").then((module) => ({ default: module.SystemStatusPage })));

function withSuspense(element: ReactNode) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[45vh] w-full items-center justify-center rounded-2xl bg-surface-container-low px-4 text-sm text-on-surface-variant">
          جاري تحميل الصفحة...
        </div>
      }
    >
      {element}
    </Suspense>
  );
}

function StoreLayout() {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      <TopNav />
      <PageContainer>
        <Outlet />
      </PageContainer>
      <StoreFooter />
      <WhatsAppChatWidget />
      <MobileBottomNav />
      <div className="h-16 md:hidden" aria-hidden />
    </div>
  );
}

function AdminLayout() {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      <AdminTopNav />
      <PageContainer>
        <div className="flex items-start gap-6">
          <AdminSidebar />
          <div className="min-w-0 flex-1">
            <Outlet />
          </div>
        </div>
      </PageContainer>
    </div>
  );
}

export const appRouter = createBrowserRouter([
  {
    path: "/",
    element: <StoreLayout />,
    children: [
      { index: true, element: withSuspense(<CatalogPage />) },
      { path: "products", element: withSuspense(<CatalogPage />) },
      { path: "products/:slug", element: withSuspense(<ProductDetailsPage />) },
      { path: "cart", element: withSuspense(<CartPage />) },
      { path: "checkout", element: withSuspense(<CheckoutPage />) },
      { path: "order/success", element: withSuspense(<OrderSuccessPage />) },
      { path: "system/status", element: withSuspense(<SystemStatusPage />) },
    ],
  },
  {
    path: "/admin/login",
    element: (
      <div className="min-h-screen bg-background text-on-surface">
        <PageContainer>
          {withSuspense(<AdminLoginPage />)}
        </PageContainer>
      </div>
    ),
  },
  {
    path: "/admin",
    element: <AdminGuard />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: withSuspense(<AdminDashboardPage />) },
          { path: "products", element: withSuspense(<AdminProductsPage />) },
          { path: "products/new", element: withSuspense(<AdminProductNewPage />) },
          { path: "products/:productId/edit", element: withSuspense(<AdminProductNewPage />) },
          { path: "orders", element: withSuspense(<AdminOrdersPage />) },
          { path: "shipping", element: withSuspense(<AdminShippingPage />) },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
