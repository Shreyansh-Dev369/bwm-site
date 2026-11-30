import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import { getConfiguredSiteUrl } from "@/lib/public-site-config";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const siteUrl = getConfiguredSiteUrl();

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: siteUrl } : {}),
  title: {
    default: "R CUBE — Everything has another life.",
    template: "%s | R CUBE",
  },
  description:
    "One connected material collection and recovery ecosystem. From a single recyclable item at home to bulk material requirements across businesses, R Cube connects material owners with suitable collection partners and recovery channels through one unified ecosystem. Reuse · Reduce · Recycle.",
  openGraph: {
    title: "R CUBE — Everything has another life.",
    description:
      "From a single recyclable item at home to bulk material requirements across businesses, R Cube connects material owners with suitable collection partners and recovery channels through one unified ecosystem. Reuse · Reduce · Recycle.",
    ...(siteUrl ? { url: "/" } : {}),
    siteName: "R CUBE",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "R CUBE — Everything has another life.",
    description:
      "From a single recyclable item at home to bulk material requirements across businesses, R Cube connects material owners with suitable collection partners and recovery channels through one unified ecosystem. Reuse · Reduce · Recycle.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "R CUBE",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#0F1613",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        {children}
      </body>
    </html>
  );
}
