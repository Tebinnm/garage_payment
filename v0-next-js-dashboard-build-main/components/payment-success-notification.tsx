"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Download, Calendar, CreditCard, Building2, Users } from "lucide-react"

interface PaymentSuccessNotificationProps {
  paymentData: {
    transactionId: string
    amount: number
    currency: string
    paymentMethod: string
    status: 'success' | 'pending' | 'failed'
    timestamp: string
  }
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
  onClose?: () => void
}

export function PaymentSuccessNotification({ 
  paymentData, 
  billingData, 
  context, 
  entityName,
  onClose 
}: PaymentSuccessNotificationProps) {
  const [showDetails, setShowDetails] = useState(false)

  const getContextTitle = () => {
    switch (context) {
      case 'user':
        return `User Account Activated`
      case 'band':
        return `Band Configuration Activated`
      case 'branch':
        return `Branch Configuration Activated`
      default:
        return 'Payment Successful'
    }
  }

  const getContextDescription = () => {
    switch (context) {
      case 'user':
        return `User account for ${entityName || 'the user'} has been successfully activated with the selected band configuration.`
      case 'band':
        return `Band configuration for ${entityName || 'this branch'} has been successfully activated.`
      case 'branch':
        return `Branch configuration for ${entityName || 'this branch'} has been successfully activated.`
      default:
        return 'Your payment has been processed successfully.'
    }
  }

  const formatPaymentMethod = (method: string) => {
    switch (method) {
      case 'stripe':
        return 'Credit/Debit Card'
      case 'bank_transfer':
        return 'Bank Transfer'
      case 'apple_pay':
        return 'Apple Pay'
      case 'google_pay':
        return 'Google Pay'
      default:
        return method
    }
  }

  const downloadReceipt = () => {
    // In a real implementation, generate and download PDF receipt
    const receiptData = {
      transactionId: paymentData.transactionId,
      amount: paymentData.amount,
      currency: paymentData.currency,
      paymentMethod: formatPaymentMethod(paymentData.paymentMethod),
      timestamp: paymentData.timestamp,
      billingData,
      context,
      entityName
    }
    
    const dataStr = JSON.stringify(receiptData, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    
    const exportFileDefaultName = `receipt_${paymentData.transactionId}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl text-green-600">{getContextTitle()}</CardTitle>
          <p className="text-lg text-muted-foreground mt-2">
            {getContextDescription()}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Payment Summary */}
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg text-green-800 dark:text-green-100">Payment Details</h3>
              <Badge variant="secondary" className="bg-green-200 text-green-800">
                {paymentData.status === 'success' ? 'Completed' : 'Pending'}
              </Badge>
            </div>
            <div className="space-y-2 text-lg">
              <div className="flex justify-between">
                <span className="text-green-700 dark:text-green-200">Transaction ID:</span>
                <span className="font-mono text-sm">{paymentData.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700 dark:text-green-200">Amount:</span>
                <span className="font-semibold">{paymentData.amount} {paymentData.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700 dark:text-green-200">Payment Method:</span>
                <span>{formatPaymentMethod(paymentData.paymentMethod)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700 dark:text-green-200">Date:</span>
                <span>{new Date(paymentData.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Billing Summary */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Billing Summary</h3>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? 'Hide Details' : 'Show Details'}
              </Button>
            </div>

            {showDetails && (
              <div className="space-y-3">
                {/* Selected Bands */}
                {billingData.selectedBands.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      Selected Bands:
                    </h4>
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

                <div className="border-t pt-3">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total Cost:</span>
                    <span className="text-primary">{billingData.totalCost} AED</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Billing: {billingData.billingType === 'monthly' ? 'Monthly' : 'Yearly'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-lg mb-2 text-blue-800 dark:text-blue-100">What's Next?</h4>
            <ul className="space-y-1 text-lg text-blue-700 dark:text-blue-200">
              <li>• Your configuration has been activated</li>
              <li>• You will receive a confirmation email shortly</li>
              <li>• Billing will be processed {billingData.billingType === 'monthly' ? 'monthly' : 'yearly'}</li>
              <li>• You can manage your settings in the dashboard</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex justify-between items-center pt-4 border-t">
            <Button variant="outline" onClick={downloadReceipt} className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download Receipt
            </Button>
            <Button onClick={onClose} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Continue
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
