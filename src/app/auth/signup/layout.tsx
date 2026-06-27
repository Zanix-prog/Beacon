import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Account — Beacon Career Platform",
  description:
    "Create your free Beacon account to discover AI-matched career paths, build personalized roadmaps, and track your skill development journey.",
  robots: { index: false, follow: false },
}

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
