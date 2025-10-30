"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  UserIcon,
  BarChart3,
  Menu,
  Sun,
  Moon,
  Monitor,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { PageLoadingOverlay } from "@/components/ui/spinner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const clientNavigation = [
  { name: "Dashboard", href: "/client/dashboard", icon: LayoutDashboard },
  { name: "Invoices", href: "/client/invoices", icon: FileText },
  { name: "Payments", href: "/client/payments", icon: CreditCard },
  { name: "Reports", href: "/client/reports", icon: BarChart3 },
  { name: "My Account", href: "/client/account", icon: UserIcon },
]

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Check authentication on mount and pathname change
  useEffect(() => {
    const checkAuth = async () => {
      // Skip auth check on login page
      if (pathname === "/login" || pathname === "/client/login") {
        setLoading(false)
        return
      }

      try {
        const response = await fetch('/api/auth')
        if (response.ok) {
          const data = await response.json()
          if (data.user && data.user.role === 'client') {
            setSession(data)
            setLoading(false)
          } else if (data.user && data.user.role !== 'client') {
            // Redirect non-client users
            router.push('/admin/dashboard')
          } else {
            // Not authenticated
            router.push('/login')
          }
        } else {
          // Not authenticated
          router.push('/login')
        }
      } catch (error) {
        console.error("Auth check error:", error)
        router.push('/login')
      }
    }

    checkAuth()
  }, [pathname, router])

  const handleLogout = async () => {
    try {
      // Call the signout API
      await fetch('/api/auth/sign-out', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      
      // Clear session state
      setSession(null)
      
      // Redirect to login page
      router.push('/login')
    } catch (error) {
      console.error("Logout error:", error)
      // Still redirect to login even if logout fails
      router.push('/login')
    }
  }

  const getThemeIcon = () => {
    switch (theme) {
      case "dark":
        return <Moon className="w-5 h-5" />
      case "light":
        return <Sun className="w-5 h-5" />
      default:
        return <Monitor className="w-5 h-5" />
    }
  }

  // Show login page without layout
  if (pathname === "/login" || pathname === "/client/login") {
    return <>{children}</>
  }

  // Show loading state while checking auth
  if (loading) {
    return <PageLoadingOverlay message="Authenticating..." />
  }

  // If no session after loading, return null (redirect handled in useEffect)
  if (!session || !session.user) {
    return null
  }

  const user = session.user

  // Navigation component for reuse
  const NavigationItems = ({ onItemClick }: { onItemClick?: () => void }) => (
    <nav className="flex-1 px-4 py-6 space-y-2">
      {clientNavigation.map((item, index) => {
        const isActive = pathname === item.href
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative overflow-hidden",
              isActive
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] hover:shadow-md",
            )}
            style={{ 
              animationDelay: `${index * 50}ms`,
            }}
          >
            <div className={cn(
              "transition-transform duration-300",
              isActive ? "scale-110" : "group-hover:scale-110 group-hover:rotate-3"
            )}>
              <item.icon className="w-5 h-5" />
            </div>
            <span className="relative z-10">{item.name}</span>
            {isActive && (
              <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary-foreground/10 to-primary/0 animate-shimmer" />
            )}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-border/50 bg-card shadow-sm">
        <div className="flex items-center justify-center h-16 px-6 border-b border-border/50">
          <Image 
            src="/logo.svg" 
            alt="Garage Payment Manager" 
            width={120} 
            height={40}
            className="object-contain"
          />
        </div>
        <NavigationItems />
        
        {/* Client Badge */}
        <div className="px-4 py-4 mt-auto border-t border-border/50">
          <div className="px-3 py-2 bg-primary/10 rounded-lg text-center">
            <p className="text-xs font-semibold text-primary">CLIENT PORTAL</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 sm:h-16 border-b border-border/50 bg-card shadow-sm flex items-center justify-between px-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mobile Menu Button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetHeader className="px-6 py-4 border-b border-border/50">
                  <SheetTitle className="flex items-center justify-center">
                    <Image 
                      src="/logo.svg" 
                      alt="Garage Payment Manager" 
                      width={120} 
                      height={40}
                      className="object-contain"
                    />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col h-full">
                  <NavigationItems onItemClick={() => setMobileMenuOpen(false)} />
                  <div className="mt-auto p-4 border-t border-border/50">
                    <div className="px-3 py-2 bg-primary/10 rounded-lg text-center">
                      <p className="text-xs font-semibold text-primary">CLIENT PORTAL</p>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Brand Badge - Hidden on very small screens */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-semibold tracking-wide">
              <span>CLIENT PORTAL</span>
            </div>
            
            {/* Page Title */}
            <span className="text-base sm:text-lg font-semibold tracking-tight text-foreground truncate">
              {clientNavigation.find((item) => item.href === pathname)?.name || "Dashboard"}
            </span>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Theme Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="transition-all duration-300 hover:scale-110 hover:bg-accent hover:rotate-12 active:scale-90"
                >
                  {getThemeIcon()}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="w-4 h-4 mr-2" />
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="w-4 h-4 mr-2" />
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Monitor className="w-4 h-4 mr-2" />
                  System
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="ml-1 sm:ml-2 gap-1 sm:gap-2 transition-all duration-300 hover:scale-105 hover:bg-accent active:scale-95"
                >
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center transition-transform duration-300 hover:rotate-6 shadow-sm">
                    <UserIcon className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                  </div>
                  <span className="hidden sm:inline text-sm font-semibold">
                    {user?.name?.substring(0, 2).toUpperCase() || "U"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.name || "User"}</p>
                    <p className="text-xs text-muted-foreground">{user?.email || ""}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-3 sm:p-6 lg:p-8 bg-muted/20">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

