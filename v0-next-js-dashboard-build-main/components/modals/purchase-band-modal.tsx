"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/lib/hooks/use-toast"
import { CreditCard, ShoppingCart, CheckCircle, Loader2 } from "lucide-react"

interface BandType {
  id: number
  name: string
  description: string
  price: number | string
  status: string
}

interface PurchaseBandModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPurchaseSuccess?: () => void
}

export function PurchaseBandModal({ open, onOpenChange, onPurchaseSuccess }: PurchaseBandModalProps) {
  const [bandTypes, setBandTypes] = useState<BandType[]>([])
  const [selectedBand, setSelectedBand] = useState<BandType | null>(null)
  const [seats, setSeats] = useState<number>(1)
  const [paymentMethod, setPaymentMethod] = useState<string>("stripe")
  const [loading, setLoading] = useState(false)
  const [loadingBands, setLoadingBands] = useState(false)
  const { success, error } = useToast()

  // Fetch available band types
  useEffect(() => {
    if (open) {
      fetchBandTypes()
    }
  }, [open])

  const fetchBandTypes = async () => {
    setLoadingBands(true)
    try {
      const response = await fetch('/api/band-types', {
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setBandTypes(data.data)
        }
      }
    } catch (err) {
      console.error('Error fetching band types:', err)
    } finally {
      setLoadingBands(false)
    }
  }

  const calculateTotal = () => {
    if (!selectedBand) return 0
    return (Number(selectedBand.price) || 0) * seats
  }

  const handlePurchase = async () => {
    if (!selectedBand) {
      error("Validation Error", "Please select a band type")
      return
    }

    if (seats < 1) {
      error("Validation Error", "Please enter a valid number of seats")
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/client/purchase-band', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          bandTypeId: selectedBand.id,
          bandName: selectedBand.name,
          seats: seats,
          paymentMethod: paymentMethod,
          amount: calculateTotal(),
        }),
      })

      const data = await response.json()

      if (data.success) {
        success("Purchase Successful", `Successfully purchased ${seats} seats of ${selectedBand.name} band`)
        onPurchaseSuccess?.()
        onOpenChange(false)
        // Reset form
        setSelectedBand(null)
        setSeats(1)
        setPaymentMethod("stripe")
      } else {
        error("Purchase Failed", data.message || "Failed to purchase band")
      }
    } catch (err) {
      error("Error", "An error occurred while processing your purchase")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Purchase New Band
          </DialogTitle>
          <DialogDescription>
            Select a band type and configure your purchase. This will be added to your account.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Band Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Select Band Type</Label>
            {loadingBands ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="ml-2">Loading band types...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bandTypes.map((band) => (
                  <Card
                    key={band.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedBand?.id === band.id
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedBand(band)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{band.name}</CardTitle>
                        <Badge variant="outline" className="text-primary">
                          AED {(Number(band.price) || 0).toFixed(2)}
                        </Badge>
                      </div>
                      <CardDescription className="text-sm">
                        {band.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Per seat</span>
                        <span className="font-semibold">AED {(Number(band.price) || 0).toFixed(2)}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Configuration */}
          {selectedBand && (
            <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
              <h3 className="font-semibold text-lg">Configuration</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="seats">Number of Seats</Label>
                  <Input
                    id="seats"
                    type="number"
                    min="1"
                    max="100"
                    value={seats}
                    onChange={(e) => setSeats(parseInt(e.target.value) || 1)}
                    className="text-base"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment-method">Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="stripe">Credit Card (Stripe)</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="apple_pay">Apple Pay</SelectItem>
                      <SelectItem value="google_pay">Google Pay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Cost Summary */}
              <div className="p-4 bg-card rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Band Type:</span>
                  <span>{selectedBand.name}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Seats:</span>
                  <span>{seats}</span>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Price per seat:</span>
                  <span>AED {(Number(selectedBand.price) || 0).toFixed(2)}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-xl font-bold text-primary">
                      AED {calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Purchase Button */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePurchase}
              disabled={!selectedBand || loading}
              className="min-w-[140px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Purchase Band
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
