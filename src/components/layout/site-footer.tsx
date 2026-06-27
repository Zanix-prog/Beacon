"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

const appRoutes = [
  "/dashboard", "/simulator", "/roadmaps", "/skills", "/goals",
  "/interviews", "/resume", "/settings", "/opportunities", "/achievements",
  "/profile", "/admin", "/onboarding",
]

const footerLinks = {
  Product: [
    { href: "/#features", label: "Features" },
    { href: "/#careers", label: "Career Paths" },
    { href: "/simulator", label: "Simulator" },
    { href: "/roadmaps", label: "Roadmaps" },
    { href: "/resume", label: "Resume" },
    { href: "/interviews", label: "Interviews" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/blog", label: "Blog" },
    { href: "/careers", label: "Careers" },
    { href: "/contact", label: "Contact" },
  ],
  Legal: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/security", label: "Security" },
  ],
}

export function SiteFooter() {
  return (
    <footer className="relative border-t border-[rgba(15,23,42,0.06)] bg-white dark:border-[rgba(255,255,255,0.06)] dark:bg-[#0B0D14]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <Image src="/beacon-logo.png" alt="Beacon" width={32} height={32} className="rounded-[10px]" />
              <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                Beacon
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8] max-w-xs">
              Your career operating system. Built for students who want clarity,
              direction, and confidence in their future.
            </p>
          </div>

          {/* Link groups */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-4">
                {group}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#64748B] transition-colors hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-[#F1F5F9]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-[rgba(15,23,42,0.06)] pt-8 dark:border-[rgba(255,255,255,0.06)]">
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] text-center">
            &copy; {new Date().getFullYear()} Beacon. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export function ConditionalFooter() {
  const pathname = usePathname()
  const isAppRoute = appRoutes.some((route) => pathname?.startsWith(route))
  const isAuthPage = pathname?.startsWith("/auth/")

  if (isAppRoute) return null

  // On auth pages (login/signup), hide footer on mobile only
  if (isAuthPage) {
    return (
      <div className="hidden md:block">
        <SiteFooter />
      </div>
    )
  }

  return <SiteFooter />
}
