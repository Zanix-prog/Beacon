"use client"

import { useEffect, useRef } from "react"
import { motion, useSpring, useMotionValue } from "framer-motion"

export function BackgroundSystem() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0.5)
  const mouseY = useMotionValue(0.5)

  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 })
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect()
      if (rect) {
        mouseX.set((e.clientX - rect.left) / rect.width)
        mouseY.set((e.clientY - rect.top) / rect.height)
      }
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [mouseX, mouseY])

  return (
    <div ref={containerRef} className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Base background */}
      <div className="absolute inset-0 bg-[#F8FAFC] dark:bg-[#0B0D14]" />

      {/* Mesh gradient layers */}
      <div className="absolute inset-0 mesh-bg" />

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-overlay" />

      {/* Cursor-reactive orbs */}
      <motion.div
        className="absolute h-[600px] w-[600px] rounded-full opacity-20 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(51, 62, 169, 0.25), transparent 70%)",
          left: springX.get() * 100 + "%",
          top: springY.get() * 100 + "%",
          x: "-50%",
          y: "-50%",
        }}
      />
      <motion.div
        className="absolute h-[400px] w-[400px] rounded-full opacity-15 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(0, 180, 216, 0.2), transparent 70%)",
          left: `${100 - springX.get() * 100}%`,
          top: `${100 - springY.get() * 100}%`,
          x: "-50%",
          y: "-50%",
        }}
      />

      {/* Ambient beam */}
      <div className="absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#333EA9]/20 to-transparent animate-beam" />

      {/* Subtle top glow */}
      <div className="absolute top-0 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#333EA9]/5 blur-3xl" />
    </div>
  )
}
