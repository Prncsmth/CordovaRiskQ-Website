import { AppGuideSection } from "@/components/app-guide";
import { FeatureTour } from "@/components/feature-tour";
import { DownloadSection } from "@/components/download-section";
import { HorrorDivider } from "@/components/halloween/decor";
import { HalloweenLayer } from "@/components/halloween/halloween-layer";
import { Hero } from "@/components/hero";
import { MotionGuard } from "@/components/motion-guard";
import { PageBackground } from "@/components/page-background";
import {
  AboutSection,
  FaqSection,
  GeofenceSection,
  GlanceBand,
  HowItWorksSection,
  InstallGuideSection,
  RespondersSection,
  ReviewsSection,
  ShowcaseSection,
  TickerBand,
} from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <>
      <PageBackground />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* Section order set by the owner (see the redesign spec). */}
        <Hero />
        <TickerBand />
        <FeatureTour />
        <AppGuideSection />
        <HorrorDivider />
        <GeofenceSection />
        <HorrorDivider eyes="left" />
        <RespondersSection />
        <GlanceBand />
        <HowItWorksSection />
        <HorrorDivider />
        <ShowcaseSection />
        <DownloadSection />
        <InstallGuideSection />
        <HorrorDivider eyes="left" />
        <AboutSection />
        <ReviewsSection />
        <HorrorDivider />
        <FaqSection />
      </main>
      <SiteFooter />
      <MotionGuard />
      <HalloweenLayer />
    </>
  );
}
