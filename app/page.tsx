import { MarketingNav } from '@/components/marketing/nav';
import { HeroSection } from '@/components/marketing/hero';
import { StatsTicker } from '@/components/marketing/stats-ticker';
import { PlatformSection } from '@/components/marketing/platform-section';
import { FeaturesSection } from '@/components/marketing/features-section';
import { TestimonialsSection } from '@/components/marketing/testimonials-section';
import { PricingSection } from '@/components/marketing/pricing-section';
import { BundleSection } from '@/components/marketing/bundle-section';
import { AboutSection } from '@/components/marketing/about-section';
import { FounderStorySection } from '@/components/marketing/founder-story-section';
import { CTASection } from '@/components/marketing/cta-section';
import { MarketingFooter } from '@/components/marketing/footer';

export default function HomePage() {
  return (
    <main className="bg-[#040d1a]">
      <MarketingNav />
      <HeroSection />
      <StatsTicker />
      <PlatformSection />
      <FeaturesSection />
      <TestimonialsSection />
      <PricingSection />
      <BundleSection />
      <AboutSection />
      <FounderStorySection />
      <CTASection />
      <MarketingFooter />
    </main>
  );
}
