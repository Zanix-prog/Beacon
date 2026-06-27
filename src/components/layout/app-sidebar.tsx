"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/hooks/useAuth"
import { useTheme } from "next-themes"
import {
  LayoutDashboard, Sparkles, Map, BarChart3, Target,
  MessageSquare, FileText, Briefcase, Trophy, Home,
  Settings, LogOut, Moon, Sun,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/simulator", label: "Simulator", icon: Sparkles },
  { href: "/roadmaps", label: "Roadmaps", icon: Map },
  { href: "/skills", label: "Skills", icon: BarChart3 },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/interviews", label: "Interviews", icon: MessageSquare },
  { href: "/resume", label: "Resume", icon: FileText },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/achievements", label: "Achievements", icon: Trophy },
]

const bottomItems = [
  { href: "/settings", label: "Settings", icon: Settings },
]

export function AppSidebar({ open, onOpenChange }: { open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const pathname = usePathname()
  const { user, profile, signOut } = useAuth()
  const { theme, setTheme } = useTheme()

  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  const isActive = (href: string) => {
    if (href === "/") return pathname === href
    if (href === "/dashboard") return pathname === href
    return pathname?.startsWith(href)
  }

  const nav = (
    <div className="flex h-full flex-col py-4">
      <Link href="/dashboard" className="flex items-center gap-2 px-4 pb-6">
        <Image src="/beacon-logo.png" alt="Beacon" width={32} height={32} className="rounded-lg" />
        <span className="text-base font-bold text-[#0F172A] dark:text-white">Beacon</span>
      </Link>

      <nav className="flex-1 space-y-0.5 px-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => onOpenChange?.(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive(item.href)
                ? "bg-[#333EA9]/10 text-[#333EA9] dark:bg-[#333EA9]/20 dark:text-[#99B4E4]"
                : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
            )}
          >
            <item.icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <Separator className="mx-2 my-2" />

      <div className="space-y-0.5 px-2">
        {bottomItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => onOpenChange?.(false)}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive(item.href)
                ? "bg-[#333EA9]/10 text-[#333EA9] dark:bg-[#333EA9]/20 dark:text-[#99B4E4]"
                : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
            )}
          >
            <item.icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        ))}
      </div>

      <Separator className="mx-2 my-2" />

      <div className="px-3">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
        >
          {mounted && theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {mounted && theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      <div className="mt-2 px-3">
        <button
          onClick={signOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-white"
        >
          <LogOut className="size-4" />
          Sign Out
        </button>
      </div>

      <div className="mt-auto px-3 pt-3">
        <Link
          href="/profile"
          onClick={() => onOpenChange?.(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-[#333EA9]/10 text-xs font-semibold text-[#333EA9]">
              {profile?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#0F172A] dark:text-white">
              {profile?.full_name || "User"}
            </p>
            <p className="truncate text-xs text-[#64748B]">{user?.email || ""}</p>
          </div>
        </Link>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 border-r border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-[#0F172A]">
        {nav}
      </aside>

      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-60 p-0 border-r border-[rgba(255,255,255,0.06)]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Beacon app navigation sidebar</SheetDescription>
          {nav}
        </SheetContent>
      </Sheet>
    </>
  )
}
