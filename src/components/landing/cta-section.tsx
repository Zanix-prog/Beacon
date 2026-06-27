"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ScrollReveal } from "@/components/animations/scroll-reveal"

export function CTASection() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={50}>
          <div className="relative overflow-hidden rounded-3xl border border-[#333EA9]/15 bg-gradient-to-br from-[#333EA9] via-[#333EA9] to-[#1A237E] px-8 py-16 sm:px-16 sm:py-20 text-center">
            {/* Animated background glow */}
            <motion.div
              className="absolute inset-0"
              animate={{
                background: [
                  "radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.15),transparent 60%)",
                  "radial-gradient(ellipse at 60% 10%,rgba(255,255,255,0.12),transparent 60%)",
                  "radial-gradient(ellipse at 50% 0%,rgba(255,255,255,0.15),transparent 60%)",
                ],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="absolute top-0 left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <motion.div
              className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/5 blur-3xl"
              animate={{ x: [0, -10, 5, 0], y: [0, 5, -5, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-white/5 blur-3xl"
              animate={{ x: [0, 10, -5, 0], y: [0, -5, 10, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                  Ready to find your
                  <br />
                  <span className="text-[#00B4D8]">direction?</span>
                </h2>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-4 text-lg text-white/70 max-w-md mx-auto"
              >
                Build clarity, direction, and confidence in your career journey.
                It&apos;s free for students.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
              >
                <Link href="/auth/signup">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      size="lg"
                      className="rounded-xl bg-white px-8 py-6 text-base font-medium text-[#333EA9] shadow-xl transition-all hover:bg-white/90 hover:shadow-2xl"
                    >
                      Get Started Free
                      <Sparkles className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/simulator">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      variant="outline"
                      size="lg"
                      className="rounded-xl border-white/20 px-8 py-6 text-base font-medium text-white transition-all hover:bg-white/10"
                    >
                      Try The Simulator
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
