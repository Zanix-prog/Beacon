import type { Metadata } from "next"
import { AppLayout } from "@/components/layout/app-layout"

export const metadata: Metadata = {
  title: "Personalized Career Roadmaps for Students | BeaconCareer",
  description:
    "Generate AI-powered career roadmaps with step-by-step skill development plans. Learn what to study, in what order, and which resources to use for your dream career.",
  openGraph: {
    title: "Personalized Career Roadmaps for Students | BeaconCareer",
    description:
      "Get a personalized roadmap for any career path. Foundation skills, core competencies, projects, portfolio building, and career entry — all in one place.",
  },
}

export default function RoadmapsLayout({ children }: { children: React.ReactNode }) {
  return <AppLayout>{children}</AppLayout>
}
