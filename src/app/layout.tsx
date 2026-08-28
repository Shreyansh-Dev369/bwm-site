import type { Metadata } from "next";
import { SitePreloader } from "@/components/site-preloader";
import "./globals.css";

export const metadata: Metadata = {
  title: "BWM — Resources renewed, responsibly",
  description: "A considered digital experience for Bhangarwala Waste Management.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body><SitePreloader />{children}</body>
    </html>
  );
}
