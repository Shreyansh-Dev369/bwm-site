import type { Metadata, Viewport } from "next";
import { SitePreloader } from "@/components/site-preloader";
import "./globals.css";

export const metadata: Metadata = {
  title: "BWM by R-Cube (R3) — Give your old materials a new purpose",
  description: "BWM by R-Cube (R3): Reduce, Reuse, Recycle — doorstep B2C recycling marketplace with instant indicative estimates and verified physical inspection.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "BWM · R-Cube",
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

