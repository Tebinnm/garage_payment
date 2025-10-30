"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { User, Building2, CreditCard, Calendar, MapPin, Mail, Shield } from "lucide-react"
import { format } from "date-fns"

interface BandConfig {
  bandId: string
  bandName: string
  reservedSeats: number
  pricePerSeat: number
  isSelected: boolean
  createdAt: string
}

interface BillingConfig {
  individualUsers: number
  additionalBranches: number
  billingType: string
  totalCost: number
}

interface Subscription {
  monthlyCost: number
  activeBands: number
  totalReservedSeats: number
  billingType: string
  nextBillingDate: string
}

interface UserData {
  id: number
  email: string
  name: string
  role: string
  status: string
  branchId?: number
  branchName?: string
  branchLocation?: string
  createdAt: string
}

export default function ClientAccountPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [accountData, setAccountData] = useState<{
    user: UserData | null
    bandConfigs: BandConfig[]
    billingConfig: BillingConfig | null
    subscription: Subscription | null
  }>({
    user: null,
    bandConfigs: [],
    billingConfig: null,
    subscription: null
  })

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await fetch("/api/auth")
        if (response.ok) {
          const data = await response.json()
          if (data.user) {
            fetchAccountData()
          } else {
            router.push("/login")
          }
        } else {
          router.push("/login")
        }
      } catch (error) {
        console.error("Error fetching session:", error)
        router.push("/login")
      }
    }

    fetchSession()
  }, [router])

  const fetchAccountData = async () => {
    try {
      const response = await fetch("/api/client/account")
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setAccountData(result.data)
        }
      }
    } catch (error) {
      console.error("Error fetching account data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  }

  const { user, bandConfigs, billingConfig, subscription } = accountData

  return (
    <div className="mobile-space-y section-spacing animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mobile-gap animate-in fade-in slide-in-from-top-2 duration-500">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <User className="w-6 h-6 text-primary" />
            <h1 className="mobile-heading font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              My Account
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            View your subscription, branch, and band information
          </p>
        </div>
        <Button variant="outline">
          Edit Profile
        </Button>
      </div>

      {/* User Information */}
      <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription className="text-lg">
            Your personal details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-semibold">{user?.name || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Email Address</p>
                <p className="font-semibold">{user?.email || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Role</p>
                <Badge variant="outline">{user?.role || 'client'}</Badge>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="font-semibold">
                  {user?.createdAt ? format(new Date(user.createdAt), "MMM dd, yyyy") : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Branch Information */}
      {user?.branchName && (
        <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-150">
          <CardHeader>
            <CardTitle>Branch Information</CardTitle>
            <CardDescription className="text-lg">
              Your assigned branch
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Branch Name</p>
                  <p className="font-semibold">{user.branchName}</p>
                </div>
              </div>
              {user.branchLocation && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-semibold">{user.branchLocation}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription Details */}
      {subscription && (
        <Card className="animate-in fade-in slide-in-from-top-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Subscription Details</CardTitle>
            <CardDescription className="text-lg">
              Your current subscription plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Cost</p>
                <p className="text-2xl font-bold text-primary">
                  AED {(Number(subscription.monthlyCost) || 0).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Bands</p>
                <p className="text-2xl font-bold">{subscription.activeBands}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Reserved Seats</p>
                <p className="text-2xl font-bold">{subscription.totalReservedSeats}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Billing Type</p>
                <Badge className="mt-1">{subscription.billingType}</Badge>
              </div>
            </div>
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Next Billing Date</p>
                  <p className="font-semibold">
                    {format(new Date(subscription.nextBillingDate), "MMMM dd, yyyy")}
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Update Payment Method
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Band Configurations */}
      {bandConfigs.length > 0 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-250">
          <CardHeader>
            <CardTitle>Active Bands</CardTitle>
            <CardDescription className="text-lg">
              Your configured band selections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bandConfigs.map((band) => {
                const pricePerSeat = Number(band.pricePerSeat) || 0
                const reservedSeats = Number(band.reservedSeats) || 0
                const totalCost = reservedSeats * pricePerSeat
                
                return (
                  <div
                    key={band.bandId}
                    className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{band.bandName}</h4>
                      <div className="flex gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Reserved Seats: <span className="font-medium text-foreground">{reservedSeats}</span></span>
                        <span>Price per Seat: <span className="font-medium text-foreground">AED {pricePerSeat.toFixed(2)}</span></span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">
                        AED {totalCost.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">per month</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Configuration */}
      {billingConfig && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
          <CardHeader>
            <CardTitle>Billing Configuration</CardTitle>
            <CardDescription className="text-lg">
              Additional billing details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Individual Users</p>
                <p className="text-xl font-semibold">{billingConfig.individualUsers}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Additional Branches</p>
                <p className="text-xl font-semibold">{billingConfig.additionalBranches}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Cost</p>
                <p className="text-xl font-semibold text-primary">
                  AED {(Number(billingConfig.totalCost) || 0).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

