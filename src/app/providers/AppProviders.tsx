import type { PropsWithChildren } from "react";
import { CartProvider } from "../../features/cart/hooks/useCart";

export function AppProviders({ children }: PropsWithChildren) {
  return <CartProvider>{children}</CartProvider>;
}
