import { SkyBackground } from "@/components/landing/sky-background"
import { HeroSection } from "@/components/landing/hero-section"
import { FeaturesSection } from "@/components/landing/features-section"
import { HowItWorksSection } from "@/components/landing/how-it-works-section"
import { CareerPathsSection } from "@/components/landing/career-paths-section"
import { FAQSection } from "@/components/landing/faq-section"
import { CTASection } from "@/components/landing/cta-section"

export default function HomePage() {
  return (
    <>
      <SkyBackground />
      <HeroSection />
      <FeaturesSection />
      <CareerPathsSection />
      <HowItWorksSection />
      <FAQSection />
      <CTASection />
    </>
  )
}
