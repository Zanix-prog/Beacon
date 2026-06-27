import type { Metadata } from "next"
import Link from "next/link"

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

const careerCategories = [
  {
    title: "Engineering & Technology",
    careers: [
      "Software Engineer", "Data Scientist", "AI/ML Engineer", "Civil Engineer",
      "Mechanical Engineer", "Electrical Engineer", "Cloud Architect", "Cybersecurity Analyst",
    ],
  },
  {
    title: "Medical & Healthcare",
    careers: [
      "Doctor (MBBS)", "Nurse", "Pharmacist", "Biotechnologist",
      "Psychologist", "Physiotherapist", "Medical Researcher", "Public Health Specialist",
    ],
  },
  {
    title: "Business & Finance",
    careers: [
      "Business Analyst", "Investment Banker", "Chartered Accountant", "Marketing Manager",
      "Entrepreneur", "Management Consultant", "HR Manager", "Financial Planner",
    ],
  },
  {
    title: "Creative & Design",
    careers: [
      "UI/UX Designer", "Graphic Designer", "Content Writer", "Video Editor",
      "Animator", "Game Designer", "Photographer", "Art Director",
    ],
  },
  {
    title: "Science & Research",
    careers: [
      "Research Scientist", "Astronomer", "Environmental Scientist", "Physicist",
      "Chemist", "Marine Biologist", "Data Analyst", "Geologist",
    ],
  },
  {
    title: "Law & Public Service",
    careers: [
      "Lawyer", "Civil Services (IAS/IPS)", "Judge", "Legal Advisor",
      "Policy Analyst", "Diplomat", "Human Rights Advocate", "Corporate Lawyer",
    ],
  },
]

export default function CareersPage() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 py-16">
        {/* Hero */}
        <div className="mb-16 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Explore Careers Based on Skills & Interests
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Browse 150+ career paths across every field. Use the{" "}
            <Link href="/simulator" className="text-cyan-500 hover:text-cyan-400 underline underline-offset-2">
              Career Simulator
            </Link>{" "}
            to get AI-powered recommendations, or explore{" "}
            <Link href="/roadmaps" className="text-cyan-500 hover:text-cyan-400 underline underline-offset-2">
              personalized roadmaps
            </Link>{" "}
            for step-by-step guidance.
          </p>
        </div>

        {/* Career categories grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {careerCategories.map((category) => (
            <div
              key={category.title}
              className="rounded-lg border border-border bg-surface p-6"
            >
              <h2 className="text-lg font-semibold text-foreground mb-4">{category.title}</h2>
              <ul className="space-y-2">
                {category.careers.map((career) => (
                  <li key={career}>
                    <Link
                      href={`/roadmaps?career=${encodeURIComponent(career)}`}
                      className="text-sm text-muted-foreground hover:text-cyan-500 transition-colors"
                    >
                      {career}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-lg border border-border bg-surface p-8 text-center">
          <h2 className="text-2xl font-bold text-foreground">Not sure where to start?</h2>
          <p className="mt-2 text-muted-foreground">
            Take the AI Career Simulator to discover careers tailored to your stream, interests, and goals.
          </p>
          <Link
            href="/simulator"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-md bg-cyan-600 px-8 text-sm font-medium text-white hover:bg-cyan-500 transition-colors"
          >
            Try Career Simulator
          </Link>
        </div>
      </div>
    </div>
  )
}
