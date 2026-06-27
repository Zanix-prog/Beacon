import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center px-4">
      <h1 className="text-8xl font-bold font-heading text-[#2563EB]">404</h1>
      <h2 className="mt-4 text-2xl font-bold font-heading">Page not found</h2>
      <p className="mt-2 text-muted-foreground max-w-md">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
      <div className="mt-6 flex gap-4">
        <Link href="/"><Button className="bg-[#2563EB]">Go Home</Button></Link>
        <Link href="/dashboard"><Button variant="outline">Go to Dashboard</Button></Link>
      </div>
    </div>
  )
}
