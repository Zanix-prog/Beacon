import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "About BeaconCareer - AI Career Roadmap & Education Planning System",
  description:
    "BeaconCareer is an AI-powered career guidance platform that helps students and professionals discover career paths, generate personalized roadmaps, and close skill gaps.",
  openGraph: {
    title: "About BeaconCareer - AI Career Roadmap & Education Planning System",
    description:
      "Learn about BeaconCareer — the AI-powered platform for career discovery, personalized roadmaps, and skill development planning.",
  },
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
