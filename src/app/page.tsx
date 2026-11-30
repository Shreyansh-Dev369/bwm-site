import type { Metadata } from "next";
import "@/app/rcube.css";
import { getConfiguredSiteUrl } from "@/lib/public-site-config";
import { RCubeNav } from "@/components/rcube/RCubeNav";
import { HeroMaterialsInMotion } from "@/components/rcube/HeroMaterialsInMotion";
import { ChapterOverlookedValue } from "@/components/rcube/ChapterOverlookedValue";
import { ChapterMaterialGallery } from "@/components/rcube/ChapterMaterialGallery";
import { ChapterOurApproach } from "@/components/rcube/ChapterOurApproach";
import { ChapterMaterialJourney } from "@/components/rcube/ChapterMaterialJourney";
import { ChapterContactEnquiry } from "@/components/rcube/ChapterContactEnquiry";
import { ChapterClosingFooter } from "@/components/rcube/ChapterClosingFooter";

const siteUrl = getConfiguredSiteUrl();

export const metadata: Metadata = {
  title: "R CUBE — Everything has another life.",
  description:
    "One connected material collection and recovery ecosystem. From a single recyclable item at home to bulk material requirements across businesses, R Cube connects material owners with suitable collection partners and recovery channels through one unified ecosystem. Reuse · Reduce · Recycle.",
  ...(siteUrl ? { alternates: { canonical: "/" } } : {}),
};

export default function Home() {
  return (
    <div className="rcube-site min-h-screen antialiased selection:bg-[#C8F35B] selection:text-[#0E1612]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#0E1612] focus:text-[#C8F35B] focus:font-bold focus:text-xs focus:ring-2 focus:ring-[#C8F35B]"
      >
        Skip to content
      </a>

      <RCubeNav />

      <main id="main-content">
        <HeroMaterialsInMotion />
        <ChapterOverlookedValue />
        <ChapterMaterialGallery />
        <ChapterOurApproach />
        <ChapterMaterialJourney />
        <ChapterContactEnquiry />
      </main>

      <ChapterClosingFooter />
    </div>
  );
}
