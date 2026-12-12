import type { ReactNode } from "react";

/**
 * Pass-through root layout. `<html>` is rendered by `[locale]/layout.tsx`
 * (with the right `lang`) and by the root redirect page and 404 page.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
