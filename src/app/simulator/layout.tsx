import type { Metadata } from "next"
import { AppLayout } from "@/components/layout/app-layout"

export const metadata: Metadata = {
  title: "Career Simulator | AI-Powered Career Guidance | BeaconCareer",
  description:
    "Discover your ideal career path with our AI-powered recommendation engine. Based on your stream, interests, and goals, get personalized career matches and skill roadmaps.",
  openGraph: {
    title: "Career Simulator | AI-Powered Career Guidance | BeaconCareer",
    description:
      "Answer a few questions about your stream, interests, and goals to get AI-powered career recommendations instantly.",
  },
}

export default function SimulatorLayout({ children }: { children: React.ReactNode }) {
  return <AppLayout>{children}</AppLayout>
}
