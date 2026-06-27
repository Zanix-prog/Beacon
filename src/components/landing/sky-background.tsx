'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const MeshGradient = dynamic(
  () => import('@paper-design/shaders-react').then((m) => ({ default: m.MeshGradient })),
  { ssr: false }
)

// Sky-like gradient colors — deep blue to light blue to white
const SKY_COLORS = ['#0B1120', '#121B30', '#1E2A4A', '#333EA9', '#6B9BE3', '#99B4E4', '#C5D8F0', '#F8FAFC']

export function SkyBackground() {
  const [mounted, setMounted] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    setMounted(true)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Dark base fallback */}
      <div className="absolute inset-0 bg-[#0B1120]" />
      {mounted && (
        <MeshGradient
          colors={SKY_COLORS}
          distortion={1.2}
          swirl={0.7}
          speed={reduced ? 0 : 0.25}
          offsetX={0.08}
          style={{ width: '100%', height: '100%' }}
        />
      )}
      {/* Veil for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1120]/40 via-[#0B1120]/25 to-[#0B1120]/50" />
      {/* Subtle top glow */}
      <div className="absolute top-0 left-1/2 h-96 w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#333EA9]/10 blur-3xl" />
      {/* Subtle beam */}
      <div className="absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#99B4E4]/15 to-transparent" />
    </div>
  )
}
