import type { Metadata } from "next";
import "@fontsource/manrope/300.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "./globals.css";
export const metadata: Metadata = {
  title: "ORBIT — Intelligence, in a new form.",
  description:
    "An exploration of modular wearables and personal intelligence. Discover the ORBIT concept.",
};
export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* Browser extensions add attributes to <body> before React loads; don't flag that as a mismatch. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
