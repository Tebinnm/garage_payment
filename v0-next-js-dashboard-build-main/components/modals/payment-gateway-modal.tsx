"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { 
  CreditCard, 
  Shield, 
  CheckCircle2, 
  AlertCircle, 
  Lock,
  Calendar,
  DollarSign,
  Users,
  Building2
} from "lucide-react"

interface PaymentGatewayModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPaymentSuccess: (paymentData: PaymentData) => void
  billingData: {
    totalCost: number
    selectedBands: Array<{
      id: string
      name: string
      reservedSeats: number
      price: number
    }>
    individualUsers: number
    additionalBranches: number
    billingType: 'monthly' | 'yearly'
    baseUsers: number
  }
  context: 'user' | 'band' | 'branch'
  entityName?: string
}

interface PaymentData {
  transactionId: string
  amount: number
  currency: string
  paymentMethod: string
  status: 'success' | 'pending' | 'failed'
  timestamp: string
}

interface PaymentMethod {
  id: string
  name: string
  type: 'card' | 'bank' | 'digital'
  icon: string
  description: string
  processingFee: number
}

const paymentMethods: PaymentMethod[] = [
  {
    id: 'stripe',
    name: 'Credit/Debit Card',
    type: 'card',
    icon: '💳',
    description: 'Visa, Mastercard, American Express',
    processingFee: 2.9
  },
  {
    id: 'bank_transfer',
    name: 'Bank Transfer',
    type: 'bank',
    icon: '🏦',
    description: 'Direct bank transfer (AED only)',
    processingFee: 0
  },
  {
    id: 'apple_pay',
    name: 'Apple Pay',
    type: 'digital',
    icon: '📱',
    description: 'Pay with Apple Pay',
    processingFee: 2.9
  },
  {
    id: 'google_pay',
    name: 'Google Pay',
    type: 'digital',
    icon: '📱',
    description: 'Pay with Google Pay',
    processingFee: 2.9
  }
]

export function PaymentGatewayModal({ 
  open, 
  onOpenChange, 
  onPaymentSuccess, 
  billingData, 
  context,
  entityName 
}: PaymentGatewayModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>('stripe')
  const [paymentStep, setPaymentStep] = useState<'method' | 'details' | 'processing' | 'success'>('method')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  })

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      setPaymentStep('method')
      setError(null)
      setCardDetails({ number: '', expiry: '', cvv: '', name: '' })
    }
  }, [open])

  const handlePaymentMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId)
    setError(null)
  }

  const handleProceedToPayment = () => {
    if (selectedMethod === 'stripe' || selectedMethod === 'apple_pay' || selectedMethod === 'google_pay') {
      setPaymentStep('details')
    } else {
      // For bank transfer, go directly to processing
      handleProcessPayment()
    }
  }

  const handleProcessPayment = async () => {
    setLoading(true)
    setError(null)
    setPaymentStep('processing')

    try {
      // Call the payment API
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: totalWithFees,
          currency: 'AED',
          paymentMethod: selectedMethod,
          billingData,
          context,
          entityName
        }),
      })

      // Check if the response is ok
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (data.success && data.paymentData) {
        setPaymentStep('success')
        
        // Trigger global refresh for payments
        if (typeof window !== 'undefined') {
          // Dispatch a custom event to refresh payments across the app
          window.dispatchEvent(new CustomEvent('paymentSuccess', { 
            detail: data.paymentData 
          }))
        }
        
        // Call success callback after a short delay
        setTimeout(() => {
          onPaymentSuccess(data.paymentData)
          onOpenChange(false)
        }, 2000)
      } else {
        throw new Error(data.error || 'Payment processing failed')
      }

    } catch (err) {
      console.error('Payment error:', err)
      
      // Provide more specific error messages
      let errorMessage = 'Payment processing failed. Please try again.'
      
      if (err instanceof Error) {
        if (err.message.includes('Failed to store payment in database')) {
          errorMessage = 'Payment processed but failed to save. Please contact support.'
        } else if (err.message.includes('Unauthorized')) {
          errorMessage = 'Please log in again to continue.'
        } else if (err.message.includes('Invalid amount')) {
          errorMessage = 'Invalid payment amount. Please check your billing details.'
        } else if (err.message.includes('Payment method is required')) {
          errorMessage = 'Please select a payment method.'
        } else {
          errorMessage = err.message
        }
      }
      
      setError(errorMessage)
      setPaymentStep('details')
    } finally {
      setLoading(false)
    }
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4)
    }
    return v
  }

  const calculateProcessingFee = () => {
    const method = paymentMethods.find(m => m.id === selectedMethod)
    return method ? (billingData.totalCost * method.processingFee / 100) : 0
  }

  const totalWithFees = billingData.totalCost + calculateProcessingFee()

  const getContextTitle = () => {
    switch (context) {
      case 'user':
        return `Payment for User: ${entityName || 'New User'}`
      case 'band':
        return `Payment for Band Configuration`
      case 'branch':
        return `Payment for Branch: ${entityName || 'Branch Configuration'}`
      default:
        return 'Payment Gateway'
    }
  }

  const getContextDescription = () => {
    switch (context) {
      case 'user':
        return 'Complete payment to activate user account with selected band configuration'
      case 'band':
        return 'Complete payment to activate band configuration for this branch'
      case 'branch':
        return 'Complete payment to activate branch configuration'
      default:
        return 'Complete your payment to proceed'
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <CreditCard className="w-5 h-5 text-primary" />
            {getContextTitle()}
          </DialogTitle>
          <p className="text-lg text-muted-foreground">
            {getContextDescription()}
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Summary */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Selected Bands */}
              {billingData.selectedBands.length > 0 && (
                <div>
                  <h4 className="font-semibold text-lg mb-2">Selected Bands:</h4>
                  <div className="space-y-2">
                    {billingData.selectedBands.map((band) => (
                      <div key={band.id} className="flex justify-between items-center p-2 bg-muted/50 rounded">
                        <span className="text-lg">
                          {band.name} ({band.reservedSeats} seats)
                        </span>
                        <span className="font-semibold text-lg">
                          {band.price * band.reservedSeats} AED
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Individual Users */}
              {billingData.individualUsers > 0 && (
                <div className="flex justify-between items-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                  <span className="text-lg flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Individual Users: {billingData.individualUsers}
                  </span>
                  <span className="font-semibold text-lg">
                    {Math.max(0, billingData.individualUsers - billingData.baseUsers) * 45} AED
                  </span>
                </div>
              )}

              {/* Additional Branches */}
              {billingData.additionalBranches > 0 && (
                <div className="flex justify-between items-center p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
                  <span className="text-lg flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Additional Branches: {billingData.additionalBranches}
                  </span>
                  <span className="font-semibold text-lg">
                    {billingData.additionalBranches * 200} AED
                  </span>
                </div>
              )}

              <Separator />

              {/* Total Cost */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg">Subtotal:</span>
                  <span className="font-semibold text-lg">{billingData.totalCost} AED</span>
                </div>
                {calculateProcessingFee() > 0 && (
                  <div className="flex justify-between items-center text-muted-foreground">
                    <span className="text-lg">Processing Fee:</span>
                    <span className="text-lg">{calculateProcessingFee().toFixed(2)} AED</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-xl font-bold border-t pt-2">
                  <span>Total:</span>
                  <span className="text-primary">{totalWithFees.toFixed(2)} AED</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Billing: {billingData.billingType === 'monthly' ? 'Monthly' : 'Yearly'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method Selection */}
          {paymentStep === 'method' && (
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Select Payment Method</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedMethod === method.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => handlePaymentMethodSelect(method.id)}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{method.icon}</span>
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{method.name}</h4>
                        <p className="text-lg text-muted-foreground">{method.description}</p>
                        {method.processingFee > 0 && (
                          <p className="text-sm text-muted-foreground">
                            Fee: {method.processingFee}%
                          </p>
                        )}
                      </div>
                      {selectedMethod === method.id && (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <Button onClick={handleProceedToPayment} className="w-full md:w-auto">
                  Proceed to Payment
                </Button>
              </div>
            </div>
          )}

          {/* Payment Details */}
          {paymentStep === 'details' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-green-600" />
                <span className="font-semibold text-lg">Secure Payment</span>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  <Lock className="w-3 h-3 mr-1" />
                  SSL Encrypted
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails({...cardDetails, number: formatCardNumber(e.target.value)})}
                    maxLength={19}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardName">Cardholder Name</Label>
                  <Input
                    id="cardName"
                    placeholder="John Doe"
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Date</Label>
                  <Input
                    id="expiry"
                    placeholder="MM/YY"
                    value={cardDetails.expiry}
                    onChange={(e) => setCardDetails({...cardDetails, expiry: formatExpiry(e.target.value)})}
                    maxLength={5}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={cardDetails.cvv}
                    onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '')})}
                    maxLength={4}
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setPaymentStep('method')}>
                  Back
                </Button>
                <Button 
                  onClick={handleProcessPayment}
                  disabled={!cardDetails.number || !cardDetails.name || !cardDetails.expiry || !cardDetails.cvv}
                >
                  Process Payment
                </Button>
              </div>
            </div>
          )}

          {/* Processing */}
          {paymentStep === 'processing' && (
            <div className="text-center py-8">
              <Spinner size="lg" className="mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">Processing Payment...</h3>
              <p className="text-lg text-muted-foreground">
                Please wait while we process your payment securely
              </p>
            </div>
          )}

          {/* Success */}
          {paymentStep === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2 text-green-600">Payment Successful!</h3>
              <p className="text-lg text-muted-foreground">
                Your payment has been processed successfully
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
