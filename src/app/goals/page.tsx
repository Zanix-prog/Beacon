'use client'

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Target, Trash2, CheckCircle2, Clock, Loader2, Trophy, Zap, Flag } from "lucide-react"

const categoryColors: Record<string, string> = {
  Skills: "bg-[#333EA9]/10 text-[#333EA9]",
  Career: "bg-[#10B981]/10 text-[#10B981]",
  Education: "bg-[#99B4E4]/20 text-[#333EA9]",
  "Job Search": "bg-[#F59E0B]/10 text-[#F59E0B]",
  Networking: "bg-[#EF4444]/10 text-[#EF4444]",
  Personal: "bg-[#64748B]/20 text-[#64748B]",
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newGoal, setNewGoal] = useState({ title: "", description: "", category: "Skills", deadline: "", priority: "medium" })

  useEffect(() => {
    fetch('/api/goals').then(r => r.json()).then(data => {
      setGoals(data || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const stats = [
    { label: "Total Goals", value: goals.length, icon: Target, color: "text-[#333EA9]" },
    { label: "Active", value: goals.filter((g) => g.status === "active").length, icon: Zap, color: "text-[#F59E0B]" },
    { label: "Completed", value: goals.filter((g) => g.status === "completed").length, icon: Trophy, color: "text-[#10B981]" },
    { label: "Due Soon", value: goals.filter((g) => g.status === "active" && g.deadline).length, icon: Clock, color: "text-[#EF4444]" },
  ]

  const handleCreate = async () => {
    if (!newGoal.title) return
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newGoal),
    })
    const data = await res.json()
    if (data.goal) {
      setGoals([...goals, data.goal])
    }
    setNewGoal({ title: "", description: "", category: "Skills", deadline: "", priority: "medium" })
    setShowCreate(false)
  }

  const toggleComplete = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "active" : "completed"
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    if (res.ok) {
      setGoals(goals.map((g) => g.id === id ? { ...g, status: newStatus, progress: newStatus === "completed" ? 100 : 0 } : g))
    }
  }

  const deleteGoal = async (id: string) => {
    const res = await fetch(`/api/goals/${id}`, { method: 'DELETE' })
    if (res.ok) setGoals(goals.filter((g) => g.id !== id))
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight text-[#0F172A] dark:text-white">Goal Tracker</h1>
          <p className="mt-1 text-[#64748B]">Track and manage your career goals</p>
        </div>
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogTrigger className="inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-[#333EA9] text-white shadow hover:bg-[#333EA9]/90 h-9 px-4 py-2 gap-2">
            <Plus className="h-4 w-4" />Create Goal
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Create New Goal</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><label className="text-sm font-medium text-[#0F172A] dark:text-white">Title</label><Input value={newGoal.title} onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })} placeholder="Learn SQL" /></div>
              <div><label className="text-sm font-medium text-[#0F172A] dark:text-white">Description</label><Textarea value={newGoal.description} onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-[#0F172A] dark:text-white">Category</label>
                  <Select value={newGoal.category} onValueChange={(v) => setNewGoal({ ...newGoal, category: v ?? "Skills" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["Skills", "Career", "Education", "Job Search", "Networking", "Personal"].map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div><label className="text-sm font-medium text-[#0F172A] dark:text-white">Priority</label>
                  <Select value={newGoal.priority} onValueChange={(v) => setNewGoal({ ...newGoal, priority: v ?? "medium" })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><label className="text-sm font-medium text-[#0F172A] dark:text-white">Deadline</label><Input type="date" value={newGoal.deadline} onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })} /></div>
              <Button onClick={handleCreate} variant="shader" className="w-full">Create Goal</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-4 border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#1E2235]">
              <s.icon className={`size-5 ${s.color}`} />
            </div>
            <div>
              <p className={`text-2xl font-bold font-heading text-[#0F172A] dark:text-white ${s.value === 0 && s.label !== 'Total Goals' ? 'opacity-50' : ''}`}>{s.value}</p>
              <p className="text-xs text-[#64748B]">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {goals.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 border border-dashed border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)]">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#333EA9]/10">
            <Flag className="size-8 text-[#333EA9]" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-[#0F172A] dark:text-white">No goals yet</h3>
          <p className="mb-6 text-sm text-[#64748B]">Create your first goal to start tracking your career progress.</p>
          <Button onClick={() => setShowCreate(true)} variant="shader" className="gap-2">
            <Plus className="h-4 w-4" />Create Goal
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <Card key={goal.id} className="group relative overflow-hidden border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
              <div className={`h-1 w-full ${goal.status === 'completed' ? 'bg-[#10B981]' : goal.priority === 'high' ? 'bg-[#EF4444]' : 'bg-[#333EA9]'}`} />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={`font-semibold text-[#0F172A] dark:text-white ${goal.status === "completed" ? "line-through text-[#64748B]" : ""}`}>{goal.title}</h3>
                      {goal.category && <Badge className={`${categoryColors[goal.category] || ""} border-0 text-[10px]`}>{goal.category}</Badge>}
                      {goal.priority === "high" && goal.status === "active" && (
                        <Badge className="bg-[#EF4444]/10 text-[#EF4444] border-0 text-[10px]">High</Badge>
                      )}
                    </div>
                    {goal.description && <p className="mt-1 text-sm text-[#64748B] line-clamp-1">{goal.description}</p>}
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-4 text-xs text-[#64748B]">
                  <span className="flex items-center gap-1"><Target className="size-3" />{goal.progress || 0}%</span>
                  {goal.deadline && (
                    <span className="flex items-center gap-1"><Clock className="size-3" />{goal.deadline}</span>
                  )}
                </div>
                <Progress value={goal.progress || 0} className="mt-2 h-1.5" />
                <div className="mt-4 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={goal.status === "completed" ? undefined : "shader"}
                    className={`flex-1 ${goal.status === "completed" ? "bg-[#10B981]/10 text-[#10B981] hover:bg-[#10B981]/20" : ""}`}
                    onClick={() => toggleComplete(goal.id, goal.status)}
                  >
                    <CheckCircle2 className="size-3.5 mr-1" />
                    {goal.status === "completed" ? "Completed" : "Mark Done"}
                  </Button>
                  <Button variant="ghost" size="icon" className="text-[#64748B] hover:text-[#EF4444]" onClick={() => deleteGoal(goal.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
