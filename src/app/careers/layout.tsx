import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Explore Careers Based on Skills & Interests | BeaconCareer",
  description:
    "Browse 150+ career paths. Discover which careers match your stream, interests, and skills. Get AI-powered recommendations and personalized roadmaps.",
  openGraph: {
    title: "Explore Careers Based on Skills & Interests | BeaconCareer",
    description:
      "Browse 150+ career paths matched to your stream, interests, and skills with AI-powered recommendations and roadmaps.",
  },
}

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
