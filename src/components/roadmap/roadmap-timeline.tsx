"use client"

import { cn } from "@/lib/utils"
import { CheckCircle2, Circle, Clock, Loader2 } from "lucide-react"
import { motion } from "framer-motion"

interface Stage {
  id: string
  title: string
  description: string
  order: number
  is_completed: boolean
  estimated_hours?: number
  resources?: any[]
}

interface RoadmapTimelineProps {
  stages: Stage[]
  currentStageIndex: number
}

export function RoadmapTimeline({ stages, currentStageIndex }: RoadmapTimelineProps) {
  return (
    <div className="relative">
      <div className="absolute left-[19px] top-0 h-full w-0.5 bg-muted-foreground/20" />

      <div className="space-y-0">
        {stages.map((stage, index) => {
          const isCompleted = stage.is_completed
          const isCurrent = index === currentStageIndex
          const isUpcoming = index > currentStageIndex

          return (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "relative flex gap-4 pb-8 last:pb-0",
                isUpcoming && "opacity-50"
              )}
            >
              <div className="relative z-10 flex shrink-0 items-start pt-0.5">
                {isCompleted ? (
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#10B981]/10">
                    <CheckCircle2 className="size-5 text-[#10B981]" />
                  </div>
                ) : isCurrent ? (
                  <div className="flex size-10 items-center justify-center rounded-full bg-[#2563EB]/10 ring-2 ring-[#2563EB]/30">
                    <Loader2 className="size-5 animate-spin text-[#2563EB]" />
                  </div>
                ) : (
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <Circle className="size-5 text-muted-foreground" />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-1.5 pt-1.5">
                <div className="flex items-center gap-2">
                  <h4
                    className={cn(
                      "font-semibold text-sm",
                      isCompleted && "text-[#10B981]",
                      isCurrent && "text-[#2563EB]",
                      isUpcoming && "text-muted-foreground"
                    )}
                  >
                    {stage.title}
                  </h4>
                  {isCompleted && (
                    <span className="rounded-full bg-[#10B981]/10 px-2 py-0.5 text-[10px] font-medium text-[#10B981]">
                      Done
                    </span>
                  )}
                  {isCurrent && (
                    <span className="rounded-full bg-[#2563EB]/10 px-2 py-0.5 text-[10px] font-medium text-[#2563EB]">
                      In Progress
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{stage.description}</p>
                {stage.estimated_hours && (
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="size-3" />
                    ~{stage.estimated_hours} hours
                  </div>
                )}
                {stage.resources && stage.resources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {stage.resources.slice(0, 3).map((resource: any) => (
                      <a
                        key={resource.id || resource.title}
                        href={resource.url || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[10px] text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {resource.platform === "YouTube" && (
                          <svg viewBox="0 0 24 24" className="size-3 fill-current"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
                        )}
                        {resource.title}
                      </a>
                    ))}
                    {stage.resources.length > 3 && (
                      <span className="text-[10px] text-muted-foreground">
                        +{stage.resources.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
