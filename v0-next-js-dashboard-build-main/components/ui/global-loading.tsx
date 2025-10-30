"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { Spinner } from "@/components/ui/spinner"

interface GlobalLoadingProviderProps {
  children: React.ReactNode
}

export function GlobalLoadingProvider({ children }: GlobalLoadingProviderProps) {
  const [isLoading, setIsLoading] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    // Show loading when pathname changes
    setIsLoading(true)
    
    // Hide loading after a short delay to ensure smooth transition
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [pathname])

  return (
    <>
      {children}
      {isLoading && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-card border rounded-lg p-6 shadow-lg">
            <div className="flex flex-col items-center space-y-4">
              <Spinner size="lg" className="text-primary" />
              <p className="text-lg text-muted-foreground">Loading...</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// Hook for manual loading control
export function useGlobalLoading() {
  const [isLoading, setIsLoading] = useState(false)

  const startLoading = () => setIsLoading(true)
  const stopLoading = () => setIsLoading(false)

  return {
    isLoading,
    startLoading,
    stopLoading
  }
}

// Global loading overlay component for manual control
export function GlobalLoadingOverlay({ isLoading, message = "Loading..." }: { 
  isLoading: boolean
  message?: string 
}) {
  if (!isLoading) return null

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-card border rounded-lg p-6 shadow-lg">
        <div className="flex flex-col items-center space-y-4">
          <Spinner size="lg" className="text-primary" />
          <p className="text-lg text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  )
}

// Loading overlay for specific sections
export function SectionLoadingOverlay({ isLoading, message = "Loading..." }: { 
  isLoading: boolean
  message?: string 
}) {
  if (!isLoading) return null

  return (
    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg">
      <div className="bg-card border rounded-lg p-4 shadow-lg">
        <div className="flex flex-col items-center space-y-3">
          <Spinner size="md" className="text-primary" />
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
      </div>
    </div>
  )
}
