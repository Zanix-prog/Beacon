'use client'

import { useState, useEffect, use } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { RoadmapCard } from '@/components/roadmap/roadmap-card'
import { RoadmapPhases } from '@/components/discovery/roadmap-phases'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { GeneratedRoadmap } from '@/lib/recommendation'
import { Plus, Map, Search, Sparkles, Loader2, Compass, Trophy, ArrowLeft } from 'lucide-react'
import { trackAnalyticsEvent } from '@/components/analytics-tracker'

export default function RoadmapsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const generateId = searchParams.get('generate')

  const [search, setSearch] = useState('')
  const [roadmaps, setRoadmaps] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [generatedRoadmap, setGeneratedRoadmap] = useState<GeneratedRoadmap | null>(null)
  const [generating, setGenerating] = useState(false)

  // If ?generate=careerId, load the generated roadmap
  useEffect(() => {
    if (generateId) {
      setGenerating(true)
      fetch('/api/recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'roadmap', careerId: generateId }),
      })
        .then(r => r.json())
        .then(data => {
          setGeneratedRoadmap(data)
          setGenerating(false)
        })
        .catch(() => setGenerating(false))
    }
  }, [generateId])

  // Load existing user roadmaps
  useEffect(() => {
    if (!generateId) {
      fetch('/api/roadmaps')
        .then(r => r.json())
        .then(data => {
          setRoadmaps(data)
          setLoading(false)
        })
        .catch(() => setLoading(false))
    }
  }, [generateId])

  const filtered = roadmaps.filter(
    r =>
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.career_path?.title?.toLowerCase().includes(search.toLowerCase())
  )

  const completedCount = roadmaps.filter(r => r.status === 'completed').length
  const activeCount = roadmaps.filter(r => r.status === 'active').length

  // Show generated roadmap
  if (generatedRoadmap) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => router.push('/roadmaps')}
          className="inline-flex items-center gap-1 text-sm text-[#64748B] hover:text-[#333EA9]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Roadmaps
        </button>

        <RoadmapPhases roadmap={generatedRoadmap} />

        <div className="flex justify-center gap-4 pt-4">
          <Button
            variant="shader"
            className="gap-2"
            onClick={async () => {
              const res = await fetch('/api/roadmaps', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  title: generatedRoadmap.careerTitle + ' Roadmap',
                  career_path: generatedRoadmap.careerTitle,
                  stages: generatedRoadmap.phases.map((p, i) => ({
                    title: p.phaseLabel + ': ' + p.title,
                    description: p.description,
                    estimated_hours: p.estimatedHours,
                  })),
                  estimated_months: generatedRoadmap.estimatedMonths,
                }),
              })
              const data = await res.json()
              if (data.id) {
                trackAnalyticsEvent('roadmap.saved', {
                  careerId: generatedRoadmap.careerId,
                  careerTitle: generatedRoadmap.careerTitle,
                })
                router.push('/roadmaps/' + data.id)
              }
            }}
          >
            <Sparkles className="h-4 w-4" />
            Save to My Roadmaps
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/roadmaps')}
          >
            Dismiss
          </Button>
        </div>
      </div>
    )
  }

  if (generating) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
          <p className="text-sm text-[#64748B]">Generating your roadmap...</p>
        </div>
      </div>
    )
  }

  // Show list of user roadmaps
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#333EA9]" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#333EA9] to-[#99B4E4] p-8 sm:p-10">
        <div className="absolute right-0 top-0 h-full w-1/3 opacity-[0.07]">
          <Map className="h-full w-full text-white" />
        </div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">Your Career Roadmaps</h1>
          <p className="mt-2 max-w-xl text-white/80">
            Follow structured paths to your dream career. Each roadmap includes 5 phases with free resources.
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <Button
              className="gap-2 bg-white text-[#333EA9] hover:bg-white/90 font-semibold shadow-lg"
              onClick={() => router.push('/simulator')}
            >
              <Sparkles className="size-4" />
              Create New Roadmap
            </Button>
            <Button
              variant="outline"
              className="gap-2 border-white/30 text-white hover:bg-white/10"
              onClick={() => router.push('/careers')}
            >
              <Plus className="size-4" />
              Explore Careers
            </Button>
          </div>
        </div>
      </div>

      {roadmaps.length > 0 && (
        <div className="flex flex-wrap gap-4">
          <Card className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#333EA9]/10">
              <Map className="size-5 text-[#333EA9]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{roadmaps.length}</p>
              <p className="text-xs text-[#64748B]">Total Roadmaps</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#F59E0B]/10">
              <Sparkles className="size-5 text-[#F59E0B]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{activeCount}</p>
              <p className="text-xs text-[#64748B]">In Progress</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3 p-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-[#10B981]/10">
              <Trophy className="size-5 text-[#10B981]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-white">{completedCount}</p>
              <p className="text-xs text-[#64748B]">Completed</p>
            </div>
          </Card>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#64748B]" />
        <input
          placeholder="Search roadmaps..."
          className="w-full h-11 rounded-xl border border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)] pl-9 pr-3 text-sm bg-transparent focus:border-[#333EA9] focus:outline-none focus:ring-2 focus:ring-[#333EA9]/10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-20 border border-dashed border-[rgba(15,23,42,0.12)] dark:border-[rgba(255,255,255,0.12)]">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#333EA9]/10">
            <Compass className="size-8 text-[#333EA9]" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-[#0F172A] dark:text-white">
            {search ? 'No roadmaps found' : 'No roadmaps yet'}
          </h3>
          <p className="mb-6 max-w-sm text-center text-sm text-[#64748B]">
            {search
              ? 'Try a different search term.'
              : 'Use the Career Simulator to generate a personalized roadmap.'}
          </p>
          {!search && (
            <div className="flex flex-wrap gap-3">
              <a
                href="/simulator"
                className="inline-flex items-center gap-2 rounded-lg bg-[#333EA9] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#333EA9]/90"
              >
                <Sparkles className="size-4" />
                Try Career Simulator
              </a>
              <a
                href="/careers"
                className="inline-flex items-center gap-2 rounded-lg border border-[#333EA9]/20 px-4 py-2 text-sm font-medium text-[#333EA9] transition-colors hover:bg-[#333EA9]/5"
              >
                Browse Careers
              </a>
            </div>
          )}
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((roadmap) => (
            <RoadmapCard key={roadmap.id} roadmap={roadmap} />
          ))}
        </div>
      )}
    </div>
  )
}
