"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { RevenueChart } from "@/components/dashboard/revenue-chart"
import { BandUsageChart } from "@/components/dashboard/band-usage-chart"
import { PaymentHistoryWidget } from "@/components/dashboard/payment-history-widget"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, Users, Building2, BarChart3, Settings, FileText } from "lucide-react"
import Link from "next/link"

export default function AdminDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user?.role === "admin") {
            setUser(data.user)
          } else {
            router.push("/client/dashboard")
          }
        } else {
          router.push("/login")
        }
      } catch (error) {
        console.error("Error fetching session:", error)
        router.push("/login")
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="mobile-space-y section-spacing animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mobile-gap animate-in fade-in slide-in-from-top-2 duration-500">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="mobile-heading font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Admin Dashboard
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Welcome back, {user?.name || 'Admin'}! You have full system access.
          </p>
        </div>
      </div>

      {/* Admin Quick Actions - HIDDEN */}
      {/* <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription className="text-lg">
            Manage your garage payment system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link href="/users">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <Users className="w-8 h-8 text-primary" />
                <span className="font-semibold">Manage Users</span>
                <span className="text-xs text-muted-foreground">Add, edit, or remove users</span>
              </Button>
            </Link>

            <Link href="/branches">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <Building2 className="w-8 h-8 text-primary" />
                <span className="font-semibold">Manage Branches</span>
                <span className="text-xs text-muted-foreground">Configure branch locations</span>
              </Button>
            </Link>

            <Link href="/reports">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <BarChart3 className="w-8 h-8 text-primary" />
                <span className="font-semibold">View Reports</span>
                <span className="text-xs text-muted-foreground">Comprehensive analytics</span>
              </Button>
            </Link>

            <Link href="/invoices">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <FileText className="w-8 h-8 text-primary" />
                <span className="font-semibold">Invoices</span>
                <span className="text-xs text-muted-foreground">Manage billing and invoices</span>
              </Button>
            </Link>

            <Link href="/settings">
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col gap-2 hover:bg-primary/5 transition-all">
                <Settings className="w-8 h-8 text-primary" />
                <span className="font-semibold">Settings</span>
                <span className="text-xs text-muted-foreground">System configuration</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card> */}

      {/* Dashboard Stats */}
      <DashboardStats />

      {/* Charts */}
      <div className="mobile-grid grid-spacing gap-6">
        <div className="animate-in fade-in slide-in-from-left-4 duration-500 delay-200">
          <RevenueChart />
        </div>
        <div className="animate-in fade-in slide-in-from-right-4 duration-500 delay-250">
          <BandUsageChart />
        </div>
      </div>

      {/* Payment History */}
      <div className="grid grid-cols-1 gap-6">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
          <PaymentHistoryWidget />
        </div>
      </div>
    </div>
  )
}

