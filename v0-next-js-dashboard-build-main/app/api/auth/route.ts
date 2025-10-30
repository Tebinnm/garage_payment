import { NextRequest, NextResponse } from "next/server"
import { getSessionFromRequest } from "./[...all]/route"

// Handle GET /api/auth → return current session (user may be null)
export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request)
    return NextResponse.json(session)
  } catch (error) {
    console.error("Auth base GET error:", error)
    return NextResponse.json({ user: null, session: null }, { status: 500 })
  }
}

// Optionally handle OPTIONS to be safe for preflight
export async function OPTIONS() {
  return NextResponse.json({}, { status: 204 })
}

// For POST on base path, return 404; sign-in/out handled by /api/auth/[...all]
export async function POST() {
  return NextResponse.json({ error: "Not found" }, { status: 404 })
}


