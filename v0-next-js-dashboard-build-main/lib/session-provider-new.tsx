"use client"

import { ReactNode } from "react"

// BetterAuth doesn't need a provider at the root level
// The session is managed automatically through cookies
// This is a placeholder for compatibility with existing code
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}

