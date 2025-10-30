import { NextRequest, NextResponse } from "next/server"
import { FallbackAuth } from "@/lib/fallback-auth"
import { verify } from "jsonwebtoken"

// Type guard to check if result is an error
function isErrorResult(result: any): result is { error: string } {
  return result && 'error' in result
}

// Helper to set session cookie in response
function setSessionCookie(response: NextResponse, sessionToken: string) {
  const isProduction = process.env.NODE_ENV === "production"
  const maxAge = 60 * 60 * 24 * 7 // 7 days
  
  response.cookies.set("better-auth.session_token", sessionToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge,
    path: "/",
  })
  
  return response
}

// Helper to get session from request
export async function getSessionFromRequest(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("better-auth.session_token")?.value

    if (!sessionToken) {
      return { user: null, session: null }
    }

    const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-key"
    const decoded = verify(sessionToken, secret) as {
      userId: number
      email: string
      role: string
      branchId?: number
      name: string
    }

    return {
      user: {
        id: decoded.userId,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
        branchId: decoded.branchId,
      },
      session: {
        token: sessionToken,
      },
    }
  } catch (error) {
    console.error("Session verification error:", error)
    return { user: null, session: null }
  }
}

// Fallback authentication handler that works independently
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const path = url.pathname
    
    // Handle /api/auth/session endpoint (used by middleware)
    if (path.includes('/session')) {
      const session = await getSessionFromRequest(request)
      return NextResponse.json(session)
    }
    
    // Handle /api/auth endpoint (used by client layout)
    const session = await getSessionFromRequest(request)
    return NextResponse.json(session)
  } catch (error) {
    console.error("Auth GET error:", error)
    return NextResponse.json({ user: null, session: null }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { all?: string[] } }) {
  try {
    const url = new URL(request.url)
    const pathname = url.pathname
    
    // Determine which action based on the path
    const isSignIn = pathname.includes('/sign-in') || url.searchParams.has('sign-in')
    const isSignUp = pathname.includes('/sign-up') || url.searchParams.has('sign-up')
    const isSignOut = pathname.includes('/sign-out') || url.searchParams.has('sign-out')
    
    if (isSignIn) {
      const { email, password } = await request.json()
      const result = await FallbackAuth.signIn(email, password)
      
      // Type guard check for error
      if (isErrorResult(result)) {
        return NextResponse.json({ error: result.error }, { status: 401 })
      }
      
      // Set session cookie using NextResponse
      const response = NextResponse.json(result)
      return setSessionCookie(response, result.sessionToken)
    }
    
    if (isSignUp) {
      const { email, password, name } = await request.json()
      const result = await FallbackAuth.signUp(email, password, name)
      
      // Type guard check for error
      if (isErrorResult(result)) {
        return NextResponse.json({ error: result.error }, { status: 400 })
      }
      
      // Set session cookie using NextResponse
      const response = NextResponse.json(result)
      return setSessionCookie(response, result.sessionToken)
    }
    
    if (isSignOut) {
      // Clear session cookie
      const response = NextResponse.json({ success: true })
      response.cookies.delete("better-auth.session_token")
      return response
    }
    
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  } catch (error) {
    console.error("Auth POST error:", error)
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 })
  }
}