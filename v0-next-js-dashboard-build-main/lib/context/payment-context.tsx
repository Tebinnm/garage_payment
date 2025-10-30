"use client"

import { createContext, useContext, useState, ReactNode } from 'react'

interface PaymentContextType {
  refreshPayments: () => void
  triggerRefresh: () => void
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined)

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const refreshPayments = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const triggerRefresh = () => {
    refreshPayments()
  }

  return (
    <PaymentContext.Provider value={{ refreshPayments, triggerRefresh }}>
      {children}
    </PaymentContext.Provider>
  )
}

export function usePaymentContext() {
  const context = useContext(PaymentContext)
  if (context === undefined) {
    throw new Error('usePaymentContext must be used within a PaymentProvider')
  }
  return context
}
