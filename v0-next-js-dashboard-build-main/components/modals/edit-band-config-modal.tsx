"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { X, CreditCard, CheckCircle2 } from "lucide-react"
import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { useBandConfig, useSaveBandConfig } from "@/lib/hooks/use-band-config"
import { PaymentGatewayModal } from "./payment-gateway-modal"

interface EditBandConfigModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  branch?: {
    id?: string | number
    name: string
    bandConfig?: {
      bands: Array<{ name: string; users: number; costPerUser: number; total: number }>
      additionalUsers?: { count: number; costPerUser: number; total: number }
      totalCost: number
    }
  }
}

const availableBands = [
  { id: 1, name: "Band 1", seats: 100, costPerSeat: 100 },
  { id: 2, name: "Band 2", seats: 80, costPerSeat: 90 },
  { id: 3, name: "Band 3", seats: 15, costPerSeat: 90 },
  { id: 4, name: "Band 4", seats: 20, costPerSeat: 85 },
  { id: 5, name: "Band 5", seats: 75, costPerSeat: 80 },
  { id: 6, name: "Band 6", seats: 50, costPerSeat: 75 },
]

export function EditBandConfigModal({ open, onOpenChange, branch }: EditBandConfigModalProps) {
  const [selectedBands, setSelectedBands] = useState<number[]>([1, 3])
  const [additionalUsers, setAdditionalUsers] = useState(5)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showPaymentGateway, setShowPaymentGateway] = useState(false)
  const [paymentData, setPaymentData] = useState<any>(null)

  // Use React Query to fetch band configuration
  const { data: bandConfig, isLoading: loading } = useBandConfig(branch?.id)
  const saveBandConfig = useSaveBandConfig()

  // Update local state when data is loaded
  useEffect(() => {
    if (bandConfig && open) {
      setSelectedBands(bandConfig.selectedBands || [1, 3])
      setAdditionalUsers(bandConfig.additionalUsers || 5)
      console.log('✅ Loaded band configuration from database:', bandConfig)
    }
  }, [bandConfig, open])

  // Reset success message when modal closes
  useEffect(() => {
    if (!open) {
      setShowSuccess(false)
    }
  }, [open])

  const toggleBand = (bandId: number) => {
    setSelectedBands((prev) => (prev.includes(bandId) ? prev.filter((id) => id !== bandId) : [...prev, bandId]))
  }

  const calculateTotal = () => {
    const bandsTotal = selectedBands.reduce((sum, bandId) => {
      const band = availableBands.find((b) => b.id === bandId)
      return sum + (band ? band.seats * band.costPerSeat : 0)
    }, 0)
    const additionalTotal = additionalUsers * 45
    return bandsTotal + additionalTotal
  }

  const handlePaymentSuccess = (paymentData: any) => {
    setPaymentData(paymentData)
    setShowPaymentGateway(false)
    // Close the modal after successful payment
    setTimeout(() => {
      onOpenChange(false)
    }, 500)
  }

  const handleSave = async () => {
    if (!branch?.id) {
      console.error('❌ No branch ID provided:', branch)
      alert('Error: Branch ID is missing. Please try again.')
      return
    }

    console.log('💾 Saving band configuration for branch ID:', branch.id)
    
    saveBandConfig.mutate(
      {
        branchId: branch.id,
        config: { selectedBands, additionalUsers },
      },
      {
        onSuccess: () => {
          console.log('✅ Band configuration saved successfully!')
          setShowSuccess(true)
          // Show payment gateway if there's a cost
          const totalCost = calculateTotalCost()
          if (totalCost > 0) {
            setTimeout(() => {
              setShowPaymentGateway(true)
            }, 1000)
          } else {
            // No cost, proceed directly
            setTimeout(() => {
              onOpenChange(false)
            }, 1500)
          }
        },
        onError: (error: Error) => {
          console.error('❌ Failed to save band configuration:', error)
          alert(`Failed to save band configuration: ${error.message}`)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Edit Band Configuration - {branch?.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <Label className="text-sm font-semibold mb-3 block">Select Bands to Reserve Seats</Label>
            <div className="grid grid-cols-2 gap-3">
              {availableBands.map((band) => (
                <div
                  key={band.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                    selectedBands.includes(band.id)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => toggleBand(band.id)}
                >
                  <Checkbox checked={selectedBands.includes(band.id)} onCheckedChange={() => toggleBand(band.id)} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        {band.name}
                      </Badge>
                    </div>
                    <div className="text-lg text-muted-foreground">
                      {band.seats} reserved seats · {band.costPerSeat} AED/seat
                    </div>
                    <div className="text-sm font-semibold text-primary mt-1">
                      {(band.seats * band.costPerSeat).toLocaleString()} AED
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="additionalUsers" className="text-sm font-semibold mb-2 block">
              Individual Users (Added to Chosen Band)
            </Label>
            <div className="flex items-center gap-3">
              <Input
                id="additionalUsers"
                type="number"
                min="0"
                value={additionalUsers}
                onChange={(e) => setAdditionalUsers(Number.parseInt(e.target.value) || 0)}
                className="max-w-[200px]"
              />
              <span className="text-lg text-muted-foreground">users @ 45 AED/user per month</span>
            </div>
            <div className="text-sm font-semibold text-orange-600 mt-2">
              {(additionalUsers * 45).toLocaleString()} AED
            </div>
          </div>

          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Total Monthly Cost</div>
                <div className="text-lg text-muted-foreground">
                  {selectedBands.length} bands + {additionalUsers} individual users
                </div>
              </div>
              <div className="text-2xl font-bold text-primary">{calculateTotal().toLocaleString()} AED</div>
            </div>
          </div>

          {showSuccess && (
            <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">Configuration saved successfully!</span>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saveBandConfig.isPending}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saveBandConfig.isPending || loading}>
              {saveBandConfig.isPending ? "Saving..." : loading ? "Loading..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>

      {/* Payment Gateway Modal */}
      <PaymentGatewayModal
        open={showPaymentGateway}
        onOpenChange={setShowPaymentGateway}
        onPaymentSuccess={handlePaymentSuccess}
        billingData={{
          totalCost: calculateTotal(),
          selectedBands: selectedBands.map(id => {
            const band = availableBands.find(b => b.id === id)
            return {
              id: id.toString(),
              name: band?.name || '',
              reservedSeats: band?.seats || 0,
              price: band?.costPerSeat || 0
            }
          }),
          individualUsers: additionalUsers,
          additionalBranches: 0,
          billingType: 'monthly',
          baseUsers: 5
        }}
        context="band"
        entityName={branch?.name}
      />
    </Dialog>
  )
}
