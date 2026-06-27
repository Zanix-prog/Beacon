import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

const HIDDEN_ADMIN_ROUTE = '/internal/beacon-core'

const protectedRoutes = [
  '/dashboard', '/simulator', '/roadmaps', '/skills', '/goals',
  '/interviews', '/resume', '/settings', '/opportunities', '/achievements',
  '/profile', '/onboarding',
]

export async function middleware(request: NextRequest) {
  const { user, supabaseResponse } = await updateSession(request)

  const pathname = request.nextUrl.pathname

  // ── Hidden admin route protection (auth check only; admin verification is server-side in each page) ──
  if (pathname.startsWith(HIDDEN_ADMIN_ROUTE) || pathname.startsWith('/api/internal/beacon-core')) {
    if (!user) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // ── Regular auth protection ──
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))

  if (isProtected && !user) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Redirect logged-in users away from auth pages
  if (user && (pathname.startsWith('/auth/login') || pathname.startsWith('/auth/signup'))) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|beacon-logo.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
