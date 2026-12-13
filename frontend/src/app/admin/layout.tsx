import type { Metadata } from "next";
import type { ReactNode } from "react";
import { archivo, jetbrainsMono } from "../fonts";
import "../globals.css";

/** The owner's private page: never indexed, never in the sitemap, English only. */
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
