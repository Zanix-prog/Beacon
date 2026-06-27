"use client"

import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Map, Clock, CheckCircle2, Play, Trophy } from "lucide-react"

interface RoadmapCardProps {
  roadmap: {
    id: string
    title: string
    career_path?: { title: string }
    progress: number
    status: "active" | "completed" | "paused" | "not_started"
    stages?: any[]
    estimated_months?: number
  }
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  active: { label: "In Progress", color: "bg-[#333EA9] text-white", icon: Play },
  completed: { label: "Completed", color: "bg-[#10B981] text-white", icon: Trophy },
  paused: { label: "Paused", color: "bg-[#F59E0B] text-white", icon: Clock },
  not_started: { label: "Not Started", color: "bg-[#64748B] text-white", icon: Play },
}

export function RoadmapCard({ roadmap }: RoadmapCardProps) {
  const status = statusConfig[roadmap.status] || statusConfig.not_started
  const stages = roadmap.stages || []
  const total = stages.length
  const completed = stages.filter((s: any) => s.is_completed).length
  const estimatedMonths = roadmap.estimated_months || 8

  return (
    <Card className="group overflow-hidden border border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className={`h-1.5 w-full ${roadmap.status === 'completed' ? 'bg-[#10B981]' : 'bg-gradient-to-r from-[#333EA9] to-[#99B4E4]'}`} />
      <CardContent className="p-5">
        <div className="mb-3 flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[#0F172A] dark:text-white truncate">{roadmap.title}</h3>
              {roadmap.status === 'completed' && <Trophy className="size-4 shrink-0 text-[#F59E0B]" />}
            </div>
            {roadmap.career_path && (
              <p className="flex items-center gap-1 text-xs text-[#64748B] mt-0.5">
                <Map className="size-3" />
                {roadmap.career_path.title}
              </p>
            )}
          </div>
          <Badge className={`${status.color} border-0 shrink-0 ml-2`}>
            <status.icon className="size-3 mr-1" />
            {status.label}
          </Badge>
        </div>

        <div className="mb-3">
          <Progress value={roadmap.progress} className="h-2" />
          <div className="mt-1 flex items-center justify-between text-xs text-[#64748B]">
            <span>{roadmap.progress}% complete</span>
            <span>{completed}/{total} stages</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#64748B]">
          <div className="flex items-center gap-1">
            <Map className="size-3.5" />
            <span>{total} stage{total !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="size-3.5 text-[#10B981]" />
            <span>{completed} done</span>
          </div>
          {roadmap.status !== 'completed' && (
            <div className="flex items-center gap-1">
              <Clock className="size-3.5" />
              <span>~{estimatedMonths} mo</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="border-t border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] bg-[#F8FAFC] dark:bg-[#0B0D14]/50 px-5 py-3">
        <a
          href={`/roadmaps/${roadmap.id}`}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            roadmap.status === 'completed'
              ? 'bg-[#10B981]/10 text-[#10B981] hover:bg-[#10B981]/20'
              : 'bg-[#333EA9] text-white hover:bg-[#333EA9]/90'
          }`}
        >
          {roadmap.status === 'completed' ? (
            <><CheckCircle2 className="size-3.5" /> Review</>
          ) : roadmap.status === 'not_started' ? (
            <><Play className="size-3.5" /> Start</>
          ) : (
            <><Play className="size-3.5" /> Continue</>
          )}
        </a>
      </CardFooter>
    </Card>
  )
}
