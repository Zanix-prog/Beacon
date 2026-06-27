'use client'

import { Component, useState, type ErrorInfo, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from '@/hooks/useAuth'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          <AuthBoundary fallback={children}>
            <AuthProvider>
              {children}
            </AuthProvider>
          </AuthBoundary>
          <Toaster position="bottom-right" richColors closeButton />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

/** Catches auth crashes so the rest of the app keeps working */
class AuthBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { crashed: false }

  static getDerivedStateFromError() {
    return { crashed: true }
  }

  componentDidCatch(error: Error) {
    console.warn('[Auth] Provider crashed, showing unauthenticated UI:', error.message)
  }

  render() {
    if (this.state.crashed) {
      return this.props.fallback
    }
    return this.props.children
  }
}
