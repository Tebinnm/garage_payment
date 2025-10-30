"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Check user role and redirect
    const checkRole = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            // Redirect based on role
            if (data.user.role === "admin") {
              router.push("/admin/dashboard")
            } else {
              router.push("/client/dashboard")
            }
          } else {
            // Not logged in, go to login
            router.push("/login")
          }
        } else {
          router.push("/login")
        }
      } catch (error) {
        console.error("Error checking role:", error)
        router.push("/login")
      }
    }

    checkRole()
  }, [router])

  // Show loading while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}
