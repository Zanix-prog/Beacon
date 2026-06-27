"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Sparkles, Map, BarChart3, Menu } from "lucide-react"

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC]/80 backdrop-blur-sm dark:bg-[#0F172A]/80">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg text-[#0F172A] dark:text-white">
          <Image src="/beacon-logo.png" alt="Beacon" width={28} height={28} className="rounded-lg" />
          Beacon
        </Link>
        <nav className="ml-auto hidden items-center gap-1 sm:flex">
          <Link
            href="/simulator"
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-[#64748B] dark:text-[#94A3B8] transition-colors hover:text-[#0F172A] dark:hover:text-white"
          >
            <Sparkles className="size-3.5" />
            Simulator
          </Link>
          <Link
            href="/roadmaps"
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-[#64748B] dark:text-[#94A3B8] transition-colors hover:text-[#0F172A] dark:hover:text-white"
          >
            <Map className="size-3.5" />
            Roadmaps
          </Link>
          <Link
            href="/skills"
            className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-[#64748B] dark:text-[#94A3B8] transition-colors hover:text-[#0F172A] dark:hover:text-white"
          >
            <BarChart3 className="size-3.5" />
            Skills
          </Link>
        </nav>
        <Button variant="ghost" size="icon" className="sm:hidden">
          <Menu className="size-4 text-[#0F172A]" />
        </Button>
      </div>
    </header>
  )
}
