import type { PropsWithChildren } from "react";

export function PageContainer({ children }: PropsWithChildren) {
  return <main className="mx-auto w-full max-w-[1280px] px-4 py-8 md:px-8">{children}</main>;
}
