"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AppSidebar } from "./app-sidebar"
import { Menu } from "lucide-react"

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen">
      <AppSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 lg:hidden border-b border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white/90 dark:bg-[#0B0D14]/90 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <Image src="/beacon-logo.png" alt="Beacon" width={28} height={28} className="rounded-lg" />
            <span className="text-base font-bold text-[#0F172A] dark:text-white">Beacon</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-white dark:bg-white/5 text-[#64748B]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="lg:pl-60">
        <main>
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
