'use client'

import { motion } from 'framer-motion'
import type { CareerClusterWithConfidence } from '@/lib/recommendation'
import { CAREER_CLUSTERS } from '@/lib/recommendation'

interface ClusterBarsProps {
  clusters: CareerClusterWithConfidence[]
}

export function ClusterBars({ clusters }: ClusterBarsProps) {
  const maxConfidence = Math.max(...clusters.map(c => c.confidence), 1)

  return (
    <div className="space-y-2">
      {clusters.map((item, i) => {
        const cluster = CAREER_CLUSTERS[item.cluster.id]
        const width = (item.confidence / maxConfidence) * 100
        return (
          <div key={item.cluster.id}>
            <div className="mb-0.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-sm" style={{ backgroundColor: cluster.color }} />
                <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">{cluster.name}</span>
              </div>
              <span className="text-[10px] font-medium" style={{ color: cluster.color }}>{item.confidence}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-[#1E2235]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(width, 2)}%` }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                className="h-full rounded-full"
                style={{ backgroundColor: cluster.color }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
