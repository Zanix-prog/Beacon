'use client'

import { useState } from "react"
import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Users, BarChart3, FileText, TrendingUp, Search, MoreHorizontal, ArrowUp, ArrowDown, Activity } from "lucide-react"

const mockUsers = [
  { id: 1, name: "Alex Johnson", email: "alex@example.com", role: "User", status: "Active", joined: "Jun 5, 2026", avatar: "AJ" },
  { id: 2, name: "Sarah Chen", email: "sarah@example.com", role: "User", status: "Active", joined: "Jun 7, 2026", avatar: "SC" },
  { id: 3, name: "Mike Rivera", email: "mike@example.com", role: "Premium", status: "Active", joined: "Jun 8, 2026", avatar: "MR" },
  { id: 4, name: "Emily Watson", email: "emily@example.com", role: "User", status: "Suspended", joined: "Jun 9, 2026", avatar: "EW" },
  { id: 5, name: "David Kim", email: "david@example.com", role: "Admin", status: "Active", joined: "Jun 2, 2026", avatar: "DK" },
  { id: 6, name: "Lisa Park", email: "lisa@example.com", role: "Moderator", status: "Active", joined: "Jun 3, 2026", avatar: "LP" },
  { id: 7, name: "James Wilson", email: "james@example.com", role: "User", status: "Active", joined: "Jun 10, 2026", avatar: "JW" },
  { id: 8, name: "Anna Martinez", email: "anna@example.com", role: "Premium", status: "Inactive", joined: "Jun 1, 2026", avatar: "AM" },
]

const statCards = [
  { label: "Total Users", value: "2,847", change: "+12%", up: true, icon: Users, color: "bg-blue-50 text-blue-600 dark:bg-blue-950" },
  { label: "Active Today", value: "1,203", change: "+5%", up: true, icon: Activity, color: "bg-green-50 text-green-600 dark:bg-green-950" },
  { label: "Roadmaps Created", value: "4,621", change: "+18%", up: true, icon: TrendingUp, color: "bg-purple-50 text-purple-600 dark:bg-purple-950" },
  { label: "Bounce Rate", value: "28%", change: "-3%", up: false, icon: BarChart3, color: "bg-amber-50 text-amber-600 dark:bg-amber-950" },
]

export default function AdminPage() {
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")

  const filtered = mockUsers.filter((u) => {
    if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false
    if (roleFilter !== "all" && u.role.toLowerCase() !== roleFilter) return false
    return true
  })

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-heading tracking-tight">Admin Panel</h1>
        <p className="mt-1 text-muted-foreground">Manage your platform</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((s) => (
              <Card key={s.label} className="p-5">
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg p-2.5 ${s.color}`}><s.icon className="h-5 w-5" /></div>
                  <Badge variant="outline" className={`gap-1 ${s.up ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                    {s.up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}{s.change}
                  </Badge>
                </div>
                <p className="mt-4 text-2xl font-bold font-heading">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </Card>
            ))}
          </div>
          <Card className="p-6">
            <h2 className="text-lg font-semibold font-heading">Platform Overview</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Career Paths</p><p className="text-2xl font-bold font-heading">36</p></div>
              <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Completed Roadmaps</p><p className="text-2xl font-bold font-heading">1,847</p></div>
              <div className="rounded-lg border p-4"><p className="text-sm text-muted-foreground">Interviews Conducted</p><p className="text-2xl font-bold font-heading">3,291</p></div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card className="p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
              {["all", "user", "premium", "admin", "moderator"].map((r) => (
                <Button key={r} size="sm" variant={roleFilter === r ? "default" : "outline"}
                  onClick={() => setRoleFilter(r)} className={roleFilter === r ? "bg-[#2563EB]" : ""}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </Button>
              ))}
            </div>
          </Card>
          <Card>
            <div className="divide-y">
              {filtered.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9"><AvatarFallback className="text-xs bg-[#2563EB] text-white">{u.avatar}</AvatarFallback></Avatar>
                    <div><p className="font-medium text-sm">{u.name}</p><p className="text-xs text-muted-foreground">{u.email}</p></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={u.role === "Admin" ? "default" : u.role === "Premium" ? "secondary" : "outline"}>{u.role}</Badge>
                    <Badge variant={u.status === "Active" ? "default" : "outline"} className={u.status === "Active" ? "bg-[#10B981]" : ""}>{u.status}</Badge>
                    <span className="text-xs text-muted-foreground">{u.joined}</span>
                    <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="content">
          <Card className="p-6 text-center">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold font-heading">Content Management</h3>
            <p className="text-sm text-muted-foreground">Manage roadmaps, career paths, and resources</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {["Data Analyst Roadmap", "Software Engineer Track", "UI/UX Design Path"].map((r) => (
                <Card key={r} className="p-4 text-left">
                  <p className="font-medium">{r}</p>
                  <p className="text-xs text-muted-foreground">Last updated 3 days ago</p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={() => alert('Content editor coming soon')}>Edit</Button>
                </Card>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card className="p-6 text-center">
            <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold font-heading">Analytics Dashboard</h3>
            <p className="text-sm text-muted-foreground">View detailed platform analytics with PostHog integration</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Card className="p-4 border-dashed">
                <p className="font-medium">User Growth</p>
                <div className="mt-2 h-32 rounded bg-gradient-to-t from-[#2563EB]/20 to-transparent flex items-end">
                  {[40, 55, 45, 70, 60, 80, 75, 90, 85, 95, 88, 100].map((h, i) => (
                    <div key={i} className="flex-1 mx-0.5">
                      <div className="w-full rounded-t bg-[#2563EB]" style={{ height: `${h}%` }}></div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className="p-4 border-dashed">
                <p className="font-medium">Feature Usage</p>
                <div className="mt-4 space-y-3">
                  {[["Roadmaps", 85], ["Simulator", 62], ["Resume", 45], ["Interviews", 38]].map(([name, pct]) => (
                    <div key={name as string}>
                      <div className="flex justify-between text-sm"><span>{name as string}</span><span>{pct}%</span></div>
                      <div className="mt-1 h-2 rounded-full bg-gray-100 dark:bg-gray-800">
                        <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
