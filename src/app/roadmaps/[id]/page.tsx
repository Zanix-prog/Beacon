"use client"

import { use, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress, ProgressIndicator } from "@/components/ui/progress"
import { CheckCircle2, ArrowLeft, Map, Clock, Check, Search, ExternalLink, Sparkles, Loader2 } from "lucide-react"

function resourceUrl(type: string, skill: string) {
  const q = encodeURIComponent(skill)
  if (type === "youtube") return `https://www.youtube.com/results?search_query=${q}+tutorial+full+course`
  if (type === "google") return `https://www.google.com/search?q=${q}+roadmap+learn+free+2026`
  if (type === "github") return `https://github.com/search?q=${q}+projects+beginner`
  return "#"
}

function YouTubeIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
}

function GitHubIcon({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" /></svg>
}

function ResourceBar({ skill }: { skill: string }) {
  const links = [
    { icon: YouTubeIcon, label: "YouTube", type: "youtube", color: "text-red-500 hover:bg-red-50 dark:hover:bg-red-950" },
    { icon: Search, label: "Google", type: "google", color: "text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950" },
    { icon: GitHubIcon, label: "GitHub", type: "github", color: "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800" },
  ]
  return (
    <div className="flex items-center gap-1.5">
      {links.map((l) => (
        <a
          key={l.type}
          href={resourceUrl(l.type, skill)}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${l.color}`}
          title={`Search ${l.label} for ${skill}`}
        >
          <l.icon className="size-3.5" />
          {l.label}
        </a>
      ))}
    </div>
  )
}

export default function RoadmapDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [roadmap, setRoadmap] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/roadmaps/${id}`).then(r => r.json()).then(data => {
      if (data) setRoadmap(data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

  const toggleStage = async (stageId: string) => {
    if (!roadmap) return
    const stage = roadmap.stages.find((s: any) => s.id === stageId)
    if (!stage) return
    const newCompleted = !stage.is_completed

    const updated = await fetch(`/api/roadmaps/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage_id: stageId, is_completed: newCompleted }),
    }).then(r => r.json())

    if (updated) setRoadmap(updated)
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
      </div>
    )
  }

  if (!roadmap) {
    return (
      <div className="space-y-6">
        <a href="/roadmaps" className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-foreground/60 transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" />
          Back to Roadmaps
        </a>
        <div className="flex flex-col items-center justify-center py-20">
          <Map className="h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Roadmap not found</h2>
          <p className="text-sm text-muted-foreground">This roadmap doesn't exist or has been deleted.</p>
        </div>
      </div>
    )
  }

  const stages = roadmap.stages || []
  const completedCount = stages.filter((s: any) => s.is_completed).length
  const progress = stages.length > 0 ? Math.round((completedCount / stages.length) * 100) : 0
  const currentStageIndex = stages.findIndex((s: any) => !s.is_completed)

  return (
    <div className="space-y-6">
      <div>
        <a href="/roadmaps" className="mb-3 inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-foreground/60 transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" />
          Back to Roadmaps
        </a>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-[#0F172A] dark:text-[#F1F5F9] sm:text-3xl">{roadmap.title}</h1>
              {progress === 100 && <Badge className="bg-[#10B981] text-white gap-1"><CheckCircle2 className="size-3.5" />Completed</Badge>}
            </div>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
              <Map className="size-4" />
              {roadmap.career_path?.title || 'Custom'}
              <span className="mx-1.5 text-muted-foreground/40">|</span>
              <Clock className="size-4" />
              {stages.length} stages
            </p>
          </div>
          <Badge variant="outline" className="gap-1 px-3 py-1.5"><Sparkles className="size-3.5 text-[#F59E0B]" />{progress}% complete</Badge>
        </div>
      </div>

      <Card>
        <CardContent className="p-5">
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">Overall Progress</span>
            <span className="text-muted-foreground">{completedCount}/{stages.length} stages</span>
          </div>
          <Progress value={progress}>
            <ProgressIndicator className="bg-gradient-to-r from-[#333EA9] to-[#10B981]" />
          </Progress>
        </CardContent>
      </Card>

      {stages.length === 0 ? (
        <Card className="p-12 text-center">
          <Map className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No stages yet</h3>
          <p className="text-sm text-muted-foreground">This roadmap has no stages defined.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Stage Timeline</h2>
          {stages.map((stage: any, index: number) => {
            const isCompleted = stage.is_completed
            const isCurrent = index === currentStageIndex

            return (
              <Card key={stage.id} className={`border-l-4 ${isCompleted ? "border-l-[#10B981]" : isCurrent ? "border-l-[#333EA9]" : "border-l-[#E2E8F0] dark:border-l-[#1E2235]"}`}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-semibold text-sm ${isCompleted ? "text-[#10B981]" : isCurrent ? "text-[#333EA9]" : "text-[#0F172A] dark:text-[#F1F5F9]"}`}>
                          {stage.title}
                        </h3>
                        {isCompleted && <Badge className="bg-[#10B981]/10 text-[#10B981] text-[10px] border-0">Done</Badge>}
                        {isCurrent && <Badge className="bg-[#333EA9]/10 text-[#333EA9] text-[10px] border-0">In Progress</Badge>}
                      </div>
                      {stage.description && <p className="text-xs text-muted-foreground mb-2">{stage.description}</p>}
                      {stage.estimated_hours && (
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground mb-2">
                          <Clock className="size-3" />~{stage.estimated_hours} hours
                        </div>
                      )}
                      <ResourceBar skill={stage.title} />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant={isCompleted ? "outline" : "shader"}
                        onClick={() => toggleStage(stage.id)}
                      >
                        <Check className="size-3.5 mr-1" />
                        {isCompleted ? "Undo" : "Mark Complete"}
                      </Button>
                      {isCurrent && (
                        <Button size="sm" variant="outline" onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(stage.title)}+tutorial+free+2026`, '_blank')}>
                          <ExternalLink className="size-3.5 mr-1" />
                          Start
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
