import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign In — Beacon Career Platform",
  description:
    "Sign in to your Beacon account to access your personalized career roadmaps, skill assessments, and AI-powered career recommendations.",
  robots: { index: false, follow: false },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
