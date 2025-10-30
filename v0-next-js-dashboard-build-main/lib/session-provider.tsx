"use client"

import { ReactNode } from "react"
import { authClient } from "@/lib/auth-client"

interface AuthSessionProviderProps {
  children: ReactNode
}

export function AuthSessionProvider({ children }: AuthSessionProviderProps) {
  // BetterAuth handles session management automatically
  // No need for additional session providers
  return <>{children}</>
}
