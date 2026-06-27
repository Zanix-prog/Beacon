import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
          <span className="text-sm font-bold text-white">B</span>
        </div>
        <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Loading Beacon...</p>
    </div>
  )
}
