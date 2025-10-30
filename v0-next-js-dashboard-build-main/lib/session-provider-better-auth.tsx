"use client"

import { ReactNode, createContext, useContext, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession as useBetterAuthSession } from "@/lib/auth-client"

interface User {
  id: number
  email: string
  name: string
  role: string
  branchId?: number
}

interface Session {
  user: User | null
  isLoading: boolean
  error: string | null
}

const SessionContext = createContext<Session>({
  user: null,
  isLoading: true,
  error: null,
})

export function BetterAuthSessionProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending, error } = useBetterAuthSession()

  return (
    <SessionContext.Provider 
      value={{ 
        user: session?.user || null, 
        isLoading: isPending, 
        error: error?.message || null 
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const context = useContext(SessionContext)
  if (context === undefined) {
    throw new Error("useSession must be used within BetterAuthSessionProvider")
  }
  return context
}

export function useRequireAuth(requiredRole?: "admin" | "client") {
  const { user, isLoading } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/login")
      } else if (requiredRole && user.role !== requiredRole) {
        // Redirect to appropriate dashboard based on user role
        if (user.role === "admin") {
          router.push("/admin/dashboard")
        } else {
          router.push("/client/dashboard")
        }
      }
    }
  }, [user, isLoading, requiredRole, router])

  return { user, isLoading }
}

