"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { X, Info, Users, DollarSign } from "lucide-react"
import { PaymentGatewayModal } from "./payment-gateway-modal"

// Helper function to create payment history directly
const createPaymentHistoryDirectly = async (paymentData: any, userId?: string, branchId?: string) => {
  try {
    const response = await fetch('/api/payment-history', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentId: paymentData.id || Date.now(),
        userId: userId,
        branchId: branchId,
        previousStatus: null,
        currentStatus: 'completed',
        statusChangeReason: 'Payment processed successfully',
        amount: paymentData.amount || 0,
        currency: paymentData.currency || 'AED',
        paymentMethod: paymentData.method || 'stripe',
        gatewayName: paymentData.gateway || 'Stripe',
        gatewayTransactionId: paymentData.transactionId || `TXN_${Date.now()}`,
        gatewayResponseCode: '200',
        gatewayResponseMessage: 'Payment processed successfully',
        gatewayFee: paymentData.fee || 0,
        processingTimeMs: paymentData.processingTime || 1000,
        retryCount: 0,
        failureReason: null,
        errorCode: null,
        ipAddress: paymentData.ipAddress || '127.0.0.1',
        userAgent: paymentData.userAgent || 'Unknown',
        deviceInfo: paymentData.deviceInfo || {},
        locationData: paymentData.locationData || {}
      }),
    })

    if (response.ok) {
      console.log('Payment history created successfully')
    } else {
      console.error('Failed to create payment history:', response.status, response.statusText)
    }
  } catch (error) {
    console.error('Error creating payment history:', error)
  }
}

interface User {
  id: string
  name: string
  email: string
  role: string
  status: string
  branchId?: string
  branchName?: string
  createdAt: string
  updatedAt?: string
  bandConfig?: Array<{
    band_id: string
    band_name: string
    reserved_seats: number
    price_per_seat: number
    is_selected: boolean
  }>
  billingConfig?: {
    individual_users: number
    additional_branches: number
    billing_type: string
    total_cost: number
  }
}

interface EditUserModalProps {
  user: User | null
  onClose: () => void
  onUserUpdated: (user: User) => void
  isAddMode?: boolean
}

interface BandConfig {
  id: string
  name: string
  reservedSeats: number
  price: number
  selected: boolean
}

interface BillingConfig {
  selectedBands: BandConfig[]
  individualUsers: number
  additionalBranches: number
  totalCost: number
  baseUsers: number
}

export function EditUserModal({ user, onClose, onUserUpdated, isAddMode = false }: EditUserModalProps) {
  // Guard clause for null user when not in add mode
  if (!user && !isAddMode) {
    return null
  }

  const [formData, setFormData] = useState({
    firstName: user?.name?.split(' ')[0] || "",
    lastName: user?.name?.split(' ').slice(1).join(' ') || "",
    email: user?.email || "",
    role: user?.role || "user",
    status: user?.status || "active",
    branchId: "",
    password: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [branches, setBranches] = useState<Array<{id: string, name: string}>>([])
  const [showPaymentGateway, setShowPaymentGateway] = useState(false)
  const [paymentData, setPaymentData] = useState<any>(null)

  // Billing state
  const [billingConfig, setBillingConfig] = useState<BillingConfig>({
    selectedBands: [],
    individualUsers: 5,
    additionalBranches: 0,
    totalCost: 0,
    baseUsers: 5,
  })

  // Available band configurations matching the image
  const bandOptions: BandConfig[] = [
    { id: "band1", name: "Band 1", reservedSeats: 5, price: 100, selected: true },
    { id: "band2", name: "Band 2", reservedSeats: 10, price: 95, selected: false },
    { id: "band3", name: "Band 3", reservedSeats: 15, price: 90, selected: true },
    { id: "band4", name: "Band 4", reservedSeats: 20, price: 85, selected: false },
    { id: "band5", name: "Band 5", reservedSeats: 25, price: 80, selected: false },
    { id: "band6", name: "Band 6", reservedSeats: 30, price: 75, selected: false },
  ]

  // Update form data when user prop changes
  useEffect(() => {
    if (user) {
      const nameParts = user.name?.split(' ') || []
      setFormData({
        firstName: nameParts[0] || "",
        lastName: nameParts.slice(1).join(' ') || "",
        email: user.email || "",
        role: user.role || "user",
        status: user.status || "active",
        branchId: user.branchId || "",
        password: "",
      })

      // Load existing band configuration if available
      if (user.bandConfig && Array.isArray(user.bandConfig)) {
        const existingBands = user.bandConfig.map(config => ({
          id: config.band_id,
          name: config.band_name,
          reservedSeats: config.reserved_seats,
          price: config.price_per_seat,
          selected: config.is_selected
        }))
        
        setBillingConfig(prev => ({
          ...prev,
          selectedBands: existingBands,
          individualUsers: user.billingConfig?.individual_users || 5,
          additionalBranches: user.billingConfig?.additional_branches || 0,
          totalCost: user.billingConfig?.total_cost || 0
        }))
      } else {
        // Set default billing configuration to match image (Band 1 and Band 3 selected, 5 individual users)
        const defaultSelectedBands = bandOptions.filter(band => band.selected)
        setBillingConfig(prev => ({
          ...prev,
          selectedBands: defaultSelectedBands,
          individualUsers: 5,
          additionalBranches: 0,
          totalCost: calculateTotalCost(defaultSelectedBands, 5, 0)
        }))
      }
    } else if (isAddMode) {
      // Reset form for new user
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        role: "user",
        status: "active",
        branchId: "",
        password: "",
      })

      // Reset billing configuration with default values
      const defaultSelectedBands = bandOptions.filter(band => band.selected)
      setBillingConfig({
        selectedBands: defaultSelectedBands,
        individualUsers: 5,
        additionalBranches: 0,
        totalCost: calculateTotalCost(defaultSelectedBands, 5, 0),
        baseUsers: 5,
      })
    }
  }, [user, isAddMode])

  // Fetch branches for selection
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await fetch('/api/branches')
        const data = await response.json()
        if (data.success) {
          setBranches(data.data)
        }
      } catch (err) {
        console.error('Error fetching branches:', err)
      }
    }
    fetchBranches()
  }, [])

  const calculateTotalCost = (selectedBands: BandConfig[], individualUsers: number, additionalBranches: number) => {
    const bandCost = selectedBands.reduce((total, band) => total + (band.price * band.reservedSeats), 0)
    const userCost = Math.max(0, individualUsers - 5) * 45 // AED per additional user
    const branchCost = additionalBranches * 200 // AED per additional branch
    return bandCost + userCost + branchCost
  }

  const handleBandToggle = (band: BandConfig) => {
    setBillingConfig(prev => {
      const newSelectedBands = prev.selectedBands.find(b => b.id === band.id)
        ? prev.selectedBands.filter(b => b.id !== band.id)
        : [...prev.selectedBands, band]

      const newTotalCost = calculateTotalCost(newSelectedBands, prev.individualUsers, prev.additionalBranches)

      return {
        ...prev,
        selectedBands: newSelectedBands,
        totalCost: newTotalCost,
      }
    })
  }

  const handleIndividualUsersChange = (value: number) => {
    setBillingConfig(prev => ({
      ...prev,
      individualUsers: value,
      totalCost: calculateTotalCost(prev.selectedBands, value, prev.additionalBranches),
    }))
  }

  const handleAdditionalBranchesChange = (value: number) => {
    setBillingConfig(prev => ({
      ...prev,
      additionalBranches: value,
      totalCost: calculateTotalCost(prev.selectedBands, prev.individualUsers, value),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const fullName = `${formData.firstName} ${formData.lastName}`.trim()

      if (isAddMode) {
        // Create new user
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            email: formData.email,
            password: formData.password,
            role: formData.role,
            branchId: formData.branchId === "none" ? null : formData.branchId || null,
            status: 'active',
            bandConfig: billingConfig.selectedBands.map(band => ({
              band_id: band.id,
              band_name: band.name,
              reserved_seats: band.reservedSeats,
              price_per_seat: band.price,
              is_selected: true
            })),
            billingConfig: {
              individual_users: billingConfig.individualUsers,
              additional_branches: billingConfig.additionalBranches,
              billing_type: 'monthly',
              total_cost: billingConfig.totalCost
            }
          }),
        })

        const data = await response.json()

        if (data.success) {
          // Show success state
          setSuccess(true)
          // Show payment gateway if there's a cost
          if (billingConfig.totalCost > 0) {
            setTimeout(() => {
              setShowPaymentGateway(true)
            }, 1000)
          } else {
            // No cost, proceed directly
            setTimeout(() => {
              onUserUpdated(data.data)
            }, 500)
          }
        } else {
          setError(data.error || 'Failed to create user')
        }
      } else if (user) {
        // Update existing user
        const response = await fetch(`/api/users/${user.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: fullName,
            email: formData.email,
            role: formData.role,
            branchId: formData.branchId === "none" ? null : formData.branchId || null,
            status: 'active',
            bandConfig: billingConfig.selectedBands.map(band => ({
              band_id: band.id,
              band_name: band.name,
              reserved_seats: band.reservedSeats,
              price_per_seat: band.price,
              is_selected: true
            })),
            billingConfig: {
              individual_users: billingConfig.individualUsers,
              additional_branches: billingConfig.additionalBranches,
              billing_type: 'monthly',
              total_cost: billingConfig.totalCost
            }
          }),
        })

        const data = await response.json()

        if (data.success) {
          // Show success state
          setSuccess(true)
          console.log('User updated successfully:', data.data)
          // Show payment gateway if there's a cost
          if (billingConfig.totalCost > 0) {
            setTimeout(() => {
              setShowPaymentGateway(true)
            }, 1000)
          } else {
            // No cost, proceed directly
            setTimeout(() => {
              onUserUpdated(data.data)
            }, 500)
          }
        } else {
          setError(data.error || 'Failed to update user')
        }
      }
    } catch (err) {
      setError(isAddMode ? 'Failed to create user' : 'Failed to update user')
      console.error(`Error ${isAddMode ? 'creating' : 'updating'} user:`, err)
    } finally {
      setLoading(false)
    }
  }

  const selectedBandsCount = billingConfig.selectedBands.length
  const totalReservedSeats = billingConfig.selectedBands.reduce((total, band) => total + band.reservedSeats, 0)
  const totalAvailableUsers = billingConfig.baseUsers + totalReservedSeats

  const handlePaymentSuccess = async (paymentData: any) => {
    setPaymentData(paymentData)
    setShowPaymentGateway(false)
    
    try {
      // Save the user data after successful payment
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: formData.role,
        status: formData.status,
        branchId: formData.branchId,
        bandConfig: billingConfig.selectedBands,
        billingConfig: {
          individualUsers: billingConfig.individualUsers,
          additionalBranches: billingConfig.additionalBranches,
          billingType: 'monthly',
          totalCost: billingConfig.totalCost
        }
      }

      // Prepare the request data
      const requestData = {
        ...userData,
        id: user?.id,
        paymentData: paymentData
      }
      
      console.log('Sending user update request:', {
        method: isAddMode ? 'POST' : 'PUT',
        isAddMode,
        userId: user?.id,
        userData,
        paymentData
      })

      // Call the dedicated payment processing API
      const response = await fetch('/api/process-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userData: requestData,
          paymentData: paymentData,
          isAddMode: isAddMode
        }),
      })

      console.log('API Response status:', response.status, response.statusText)
      
      if (response.ok) {
        const updatedUser = await response.json()
        console.log('User update successful:', updatedUser)
        onUserUpdated(updatedUser.data)
        
        // Show success message
        console.log('User updated successfully with payment:', paymentData)
      } else {
        let errorData = {}
        try {
          errorData = await response.json()
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError)
        }
        
        console.error('Failed to update user after payment:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
          url: response.url
        })
        
        // Try to create payment history directly if user update fails
        try {
          await createPaymentHistoryDirectly(paymentData, user?.id, formData.branchId)
        } catch (paymentHistoryError) {
          console.error('Failed to create payment history directly:', paymentHistoryError)
        }
        
        // Still trigger the success callback to close the modal
        onUserUpdated({
          id: user?.id || Date.now().toString(),
          name: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          role: formData.role,
          status: formData.status,
          branchId: formData.branchId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      }
    } catch (error) {
      console.error('Error updating user after payment:', error)
      
      // Fallback: Create payment history and trigger success callback
      try {
        await createPaymentHistoryDirectly(paymentData, user?.id, formData.branchId)
      } catch (paymentHistoryError) {
        console.error('Failed to create payment history in fallback:', paymentHistoryError)
      }
      
      // Trigger success callback to close modal
      onUserUpdated({
        id: user?.id || Date.now().toString(),
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        role: formData.role,
        status: formData.status,
        branchId: formData.branchId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
    }
    
    // Close the modal after a short delay
    setTimeout(() => {
      onClose()
    }, 1000)
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl sm:max-w-none  max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isAddMode ? "Add New User" : "Edit User"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - User Information */}
            <div className="space-y-6">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {success && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-600">
                    {isAddMode ? 'User created successfully!' : 'User updated successfully!'}
                  </p>
                </div>
              )}

              {/* User Basic Information */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Select
                    value={formData.branchId}
                    onValueChange={(value) => setFormData({ ...formData, branchId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a branch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Branch</SelectItem>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {isAddMode && (
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required={isAddMode}
                      placeholder="Enter password for new user"
                    />
                  </div>
                )}
              </div>

              {/* Member Since Info - Only show for existing users */}
              {user && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                      <Info className="h-4 w-4" />
                      <span>Member Since</span>
                    </div>
                    <p className="font-semibold text-lg">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      User joined the system
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Base Plan Included */}
              <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-green-800 dark:text-green-100 text-lg">Base Plan Included</h3>
                  </div>
                  <div className="space-y-1 text-lg text-green-700 dark:text-green-200">
                    <p>• 2 branches included</p>
                    <p>• 5 users included</p>
                    <p>• No additional cost for base plan</p>
                  </div>
                </CardContent>
              </Card>

              {/* Reserve User Seats (Bands) */}
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-3">Reserve User Seats (Bands)</h3>
                  <div className="space-y-2 text-lg text-muted-foreground mb-4">
                    <p><strong>How it works</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li>Select bands to reserve seats upfront (payment regardless of usage)</li>
                      <li>Each band reserves a fixed number of seats</li>
                      <li>Add individual users to your chosen band for extra capacity</li>
                      <li>All users (reserved + individual) can access your selected bands</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>

              {/* Billing Type */}
              <div className="space-y-2">
                <Label htmlFor="billingType">Billing Type</Label>
                <Select defaultValue="monthly">
                  <SelectTrigger>
                    <SelectValue placeholder="Monthly Billing" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly Billing</SelectItem>
                    <SelectItem value="yearly">Yearly Billing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Select Bands to Reserve Seats */}
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Select Bands to Reserve Seats</h3>
                <div className="space-y-2">
                  {bandOptions.map((band) => (
                    <div key={band.id} className="flex items-center space-x-3 p-3 border border-border rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 transition-colors">
                      <Checkbox
                        id={band.id}
                        checked={billingConfig.selectedBands.some(b => b.id === band.id)}
                        onCheckedChange={() => handleBandToggle(band)}
                      />
                      <div className="flex-1">
                        <label htmlFor={band.id} className="font-medium cursor-pointer text-foreground text-lg">
                          {band.name}: {band.reservedSeats} reserved seats - {band.price} AED/seat
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Individual Users */}
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Individual Users (Added to Chosen Band)</h3>
                <Input
                  type="number"
                  min="0"
                  value={billingConfig.individualUsers}
                  onChange={(e) => handleIndividualUsersChange(parseInt(e.target.value) || 0)}
                  className="text-center"
                />
                <p className="text-lg text-muted-foreground">
                  Add individual users to your selected band at 45 AED per user per month
                </p>
              </div>

              {/* Additional Branches */}
              <div className="space-y-2">
                <h3 className="font-semibold text-lg">Additional Branches (Beyond Base 2)</h3>
                <Input
                  type="number"
                  min="0"
                  value={billingConfig.additionalBranches}
                  onChange={(e) => handleAdditionalBranchesChange(parseInt(e.target.value) || 0)}
                  className="text-center"
                />
                <p className="text-lg text-muted-foreground">
                  Additional branches at 200 AED per branch per month
                </p>
              </div>
            </div>

            {/* Right Column - Cost Calculator */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cost Calculator</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Base Plan */}
                  <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-green-900 dark:text-green-100">Base Plan (2 branches, 5 users):</span>
                      <Badge variant="secondary" className="bg-green-200 dark:bg-green-800 text-green-900 dark:text-green-100">
                        FREE
                      </Badge>
                    </div>
                  </div>

                  {/* Reserved Seats (Bands) */}
                  <div>
                    <h3 className="font-semibold mb-3 text-lg">Reserved Seats (Bands):</h3>
                    <div className="space-y-2">
                      {billingConfig.selectedBands.map((band) => (
                        <div key={band.id} className="flex items-center justify-between p-2 bg-primary/10 dark:bg-primary/20 rounded border border-primary/20 dark:border-primary/30">
                          <span className="text-lg text-foreground">
                            {band.name} ({band.reservedSeats} reserved seats)
                          </span>
                          <span className="font-semibold text-foreground text-lg">{band.price * band.reservedSeats} AED</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Individual Users */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <span className="text-lg text-blue-900 dark:text-blue-100">Individual Users (Added to Band):</span>
                      <span className="font-semibold text-blue-900 dark:text-blue-100 text-lg">
                        {billingConfig.individualUsers} individual users added to selected bands
                      </span>
                    </div>
                    <div className="text-right mt-1">
                      <span className="font-semibold text-blue-900 dark:text-blue-100 text-lg">{Math.max(0, billingConfig.individualUsers - 5) * 45} AED</span>
                    </div>
                  </div>

                  {/* Current Configuration */}
                  <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                    <h3 className="font-semibold mb-2 text-amber-900 dark:text-amber-100 text-lg">Current Configuration:</h3>
                    <div className="space-y-1 text-lg text-amber-900 dark:text-amber-100">
                      <div className="flex justify-between">
                        <span>Selected Bands:</span>
                        <span className="font-semibold">{billingConfig.selectedBands.map(b => b.name).join(', ') || 'None'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Individual Users (in bands):</span>
                        <span className="font-semibold">{billingConfig.individualUsers}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Additional Branches:</span>
                        <span className="font-semibold">{billingConfig.additionalBranches}</span>
                      </div>
                      <div className="flex justify-between font-semibold border-t border-amber-300 dark:border-amber-700 pt-1 mt-2">
                        <span>Current Cost:</span>
                        <span>{billingConfig.totalCost} AED (monthly)</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary of Users */}
                  <div className="bg-muted/50 dark:bg-muted/30 p-4 rounded-lg border border-border">
                    <h3 className="font-semibold mb-2 text-foreground text-lg">Summary of Users:</h3>
                    <div className="space-y-1 text-lg text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Base Users:</span>
                        <span className="font-semibold text-foreground">{billingConfig.baseUsers} (included)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reserved Seats (Bands):</span>
                        <span className="font-semibold text-foreground">{totalReservedSeats} seats</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Individual Users (in bands):</span>
                        <span className="font-semibold text-foreground">+{billingConfig.individualUsers} users</span>
                      </div>
                      <div className="flex justify-between font-semibold border-t border-border pt-1 mt-2 text-foreground">
                        <span>Total Available Users:</span>
                        <span>{totalAvailableUsers} users</span>
                      </div>
                    </div>
                  </div>

                  {/* Total Cost */}
                  <div className="bg-primary/10 dark:bg-primary/20 p-6 rounded-lg border-2 border-primary/30 dark:border-primary/40">
                    <div className="text-center">
                      <h3 className="font-semibold text-lg mb-1 text-foreground">Total Cost</h3>
                      <div className="text-3xl font-bold text-primary">
                        {billingConfig.totalCost.toLocaleString()} AED
                      </div>
                      <p className="text-lg text-muted-foreground mt-1">Per month</p>
                    </div>
                  </div>

                  {/* Quick Band Selection (Legacy) */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Quick Band Selection (Legacy)</h3>
                    <Select defaultValue="band1">
                      <SelectTrigger>
                        <SelectValue placeholder="5 reserved seats - Band 1" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="band1">5 reserved seats - Band 1</SelectItem>
                        <SelectItem value="band2">10 reserved seats - Band 2</SelectItem>
                        <SelectItem value="band3">15 reserved seats - Band 3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex justify-end space-x-2 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || success}
              className={success ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {loading && <Spinner size="sm" className="mr-2" />}
              {success ? (
                isAddMode ? "✓ User Created!" : "✓ User Updated!"
              ) : loading ? (
                isAddMode ? "Creating..." : "Updating..."
              ) : (
                isAddMode ? "Create User" : "Update User"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>

      {/* Payment Gateway Modal */}
      <PaymentGatewayModal
        open={showPaymentGateway}
        onOpenChange={setShowPaymentGateway}
        onPaymentSuccess={handlePaymentSuccess}
        billingData={{
          totalCost: billingConfig.totalCost,
          selectedBands: billingConfig.selectedBands,
          individualUsers: billingConfig.individualUsers,
          additionalBranches: billingConfig.additionalBranches,
          billingType: 'monthly',
          baseUsers: billingConfig.baseUsers
        }}
        context="user"
        entityName={formData.firstName ? `${formData.firstName} ${formData.lastName}`.trim() : undefined}
      />
    </Dialog>
  )
}