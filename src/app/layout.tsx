import type { Metadata, Viewport } from "next";
import { SitePreloader } from "@/components/site-preloader";
import "./globals.css";

export const metadata: Metadata = {
  title: "BWM — Resources renewed, responsibly",
  description: "A considered digital experience for Bhangarwala Waste Management.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "BWM",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#173630",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body><SitePreloader />{children}</body>
    </html>
  );
}

