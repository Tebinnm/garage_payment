import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Public paths that don't require authentication
  const publicPaths = ['/login', '/register']
  const isPublicPath = publicPaths.includes(path)

  // Get session from cookies (BetterAuth uses cookies)
  const sessionToken = request.cookies.get('better-auth.session_token')?.value

  // Allow API routes (they handle their own auth)
  if (path.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Redirect to login if no session and trying to access protected route
  if (!sessionToken && !isPublicPath) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // If logged in and trying to access login page, redirect to appropriate dashboard
  if (sessionToken && isPublicPath) {
    // Fetch user session to determine role
    try {
      const response = await fetch(new URL('/api/auth/session', request.url), {
        headers: {
          cookie: request.headers.get('cookie') || '',
        },
      })

      if (response.ok) {
        const session = await response.json()
        if (session?.user?.role === 'admin') {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        } else {
          return NextResponse.redirect(new URL('/client/dashboard', request.url))
        }
      }
    } catch (error) {
      console.error('Error fetching session:', error)
    }
    
    // Default redirect if session fetch fails
    return NextResponse.redirect(new URL('/', request.url))
  }

  // Role-based route protection
  if (sessionToken) {
    try {
      const response = await fetch(new URL('/api/auth/session', request.url), {
        headers: {
          cookie: request.headers.get('cookie') || '',
        },
      })

      if (response.ok) {
        const session = await response.json()
        const userRole = session?.user?.role

        // Protect admin routes
        if (path.startsWith('/admin/') && userRole !== 'admin') {
          return NextResponse.redirect(new URL('/client/dashboard', request.url))
        }

        // Protect client routes (optional - remove if clients should access everything)
        if (path.startsWith('/client/') && userRole === 'admin') {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        }
      }
    } catch (error) {
      console.error('Error checking user role:', error)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (auth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*|public).*)',
  ],
}
