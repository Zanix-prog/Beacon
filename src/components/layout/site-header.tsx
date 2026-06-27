'use client'

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useTheme } from "next-themes"
import { useAuth } from "@/hooks/useAuth"
import { Menu, Moon, Sun, Sparkles, LayoutDashboard, LogOut, ChevronDown, Bug, Home, BarChart3, Map, Target, MessageSquare, FileText, Briefcase, Trophy, Settings } from "lucide-react"
import { useState, useEffect } from "react"
import { motion, useScroll, useMotionValueEvent } from "framer-motion"
import { BugReportModal } from "@/components/ui/bug-report-modal"

const marketingLinks = [
  { href: "/#features", label: "Features" },
  { href: "/#careers", label: "Career Paths" },
  { href: "/simulator", label: "Simulator" },
  { href: "/roadmaps", label: "Roadmaps" },
  { href: "/careers", label: "Careers" },
  { href: "/about", label: "About" },
]

const appNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/simulator", label: "Simulator", icon: Sparkles },
  { href: "/roadmaps", label: "Roadmaps", icon: Map },
  { href: "/skills", label: "Skills", icon: BarChart3 },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/interviews", label: "Interviews", icon: MessageSquare },
  { href: "/resume", label: "Resume", icon: FileText },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/achievements", label: "Achievements", icon: Trophy },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function SiteHeader() {
  const pathname = usePathname()
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [bugOpen, setBugOpen] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 40)
  })

  const isAuthPage = pathname?.startsWith("/auth/")
  const isLandingPage = pathname === "/" || isAuthPage
  const isAppPage = !isLandingPage && user

  if (isAppPage) return null

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      animate={{
        backgroundColor: scrolled
          ? resolvedTheme === "dark"
            ? "rgba(11, 13, 20, 0.85)"
            : "rgba(248, 250, 252, 0.8)"
          : "transparent",
        borderBottom: scrolled
          ? resolvedTheme === "dark"
            ? "1px solid rgba(255, 255, 255, 0.06)"
            : "1px solid rgba(15, 23, 42, 0.06)"
          : "1px solid transparent",
      }}
    >
      <div className="absolute inset-0 backdrop-blur-xl -z-10"
        style={{ WebkitBackdropFilter: "blur(24px)" }}
      />
      <div
        className="mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 max-w-7xl"
      >
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 shrink-0 group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <Image src="/beacon-logo.png" alt="Beacon" width={32} height={32} className="rounded-[10px]" />
          </motion.div>
          <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-white">Beacon</span>
        </Link>

        {isLandingPage && (
          <nav className="hidden md:flex items-center gap-8">
            {marketingLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className="relative text-sm font-medium text-[#64748B] transition-colors hover:text-[#0F172A] dark:hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {/* Report a Bug */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setBugOpen(true)}
            className="hidden md:flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white/50 text-[#64748B] transition-colors hover:bg-white hover:text-[#0F172A] dark:border-[rgba(255,255,255,0.06)] dark:bg-white/5 dark:hover:bg-white/10"
            title="Report a Bug"
          >
            <Bug className="h-4 w-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hidden md:flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white/50 text-[#64748B] transition-colors hover:bg-white hover:text-[#0F172A] dark:border-[rgba(255,255,255,0.06)] dark:bg-white/5 dark:hover:bg-white/10"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </motion.button>

          {user ? (
            <>
              {isLandingPage && (
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="flex gap-2 rounded-xl text-[#64748B]">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                size="sm"
                className="hidden md:flex gap-2 rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B]"
                onClick={signOut}
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </Button>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button variant="ghost" size="sm" className="hidden md:flex rounded-xl text-[#64748B]">
                  Sign In
                </Button>
              </Link>
              <Link href="/auth/signup">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button size="sm" variant="shader" className="flex rounded-xl gap-1.5 px-4 md:px-5 shadow-sm hover:shadow-md hover:shadow-[#333EA9]/20 transition-all duration-200 text-sm md:text-base">
                    Get Started <Sparkles className="h-3.5 w-3.5" />
                  </Button>
                </motion.div>
              </Link>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#333EA9] to-[#00B4D8] text-white shadow-lg shadow-[#333EA9]/25 transition-all duration-300 hover:shadow-xl hover:shadow-[#333EA9]/35 active:scale-95">
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] p-0 border-l border-[rgba(255,255,255,0.06)]">
              <div className="flex h-full flex-col bg-white dark:bg-[#0B0D14]">
                {/* Header */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 px-6 pt-8 pb-6 border-b border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)]"
                >
                  <Image src="/beacon-logo.png" alt="Beacon" width={32} height={32} className="rounded-lg" />
                  <span className="text-lg font-bold text-[#0F172A] dark:text-white">Beacon</span>
                </motion.div>

                {/* Nav links */}
                <nav className="flex-1 px-4 pt-6 overflow-y-auto">
                  <div className="flex flex-col gap-1">
                    {(isLandingPage ? marketingLinks : appNavItems).map((link: any, i: number) => (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 + i * 0.04, type: "spring", stiffness: 200, damping: 20 }}
                      >
                        <Link
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className="group relative flex w-full items-center justify-center gap-3 rounded-xl px-4 py-3.5 text-base font-bold text-[#64748B] dark:text-[#94A3B8] transition-all duration-300 hover:bg-gradient-to-r hover:from-[#333EA9]/10 hover:to-[#00B4D8]/5 hover:text-[#333EA9] dark:hover:text-white hover:shadow-sm"
                        >
                          {link.icon && <link.icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />}
                          <span className="relative">
                            {link.label}
                            <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-gradient-to-r from-[#333EA9] to-[#00B4D8] scale-x-0 transition-transform duration-300 group-hover:scale-x-100 rounded-full" />
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </nav>

                {/* Bottom actions */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="border-t border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] px-4 py-5 space-y-2"
                >
                  {user ? (
                    <div className="flex flex-col gap-2">
                      <Link href="/dashboard" onClick={() => setOpen(false)} className="w-full">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button variant="shader" className="w-full rounded-xl gap-2 text-base font-bold py-5">
                            <LayoutDashboard className="h-4 w-4" /> Dashboard
                          </Button>
                        </motion.div>
                      </Link>
                      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        <Button
                          variant="outline"
                          className="w-full rounded-xl gap-2 text-base font-semibold py-5 text-[#64748B] border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]"
                          onClick={() => { signOut(); setOpen(false) }}
                        >
                          <LogOut className="h-4 w-4" /> Sign Out
                        </Button>
                      </motion.div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Link href="/auth/signup" onClick={() => setOpen(false)} className="w-full">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button variant="shader" className="w-full rounded-xl gap-1.5 text-base font-bold py-5">
                            Get Started <Sparkles className="h-3.5 w-3.5" />
                          </Button>
                        </motion.div>
                      </Link>
                      <Link href="/auth/login" onClick={() => setOpen(false)} className="w-full">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button variant="outline" className="w-full rounded-xl text-base font-semibold py-5 text-[#64748B] border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)]">
                            Sign In
                          </Button>
                        </motion.div>
                      </Link>
                    </div>
                  )}

                  {/* Report a Bug */}
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setBugOpen(true); setOpen(false) }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[#64748B] dark:text-[#94A3B8] transition-all duration-300 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 dark:hover:text-red-400"
                  >
                    <Bug className="h-4 w-4" />
                    Report a Bug
                  </motion.button>
                </motion.div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <BugReportModal open={bugOpen} onClose={() => setBugOpen(false)} />
    </motion.header>
  )
}
