import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export interface PaymentHistoryEntry {
  id: number
  paymentId: number
  userId?: number
  branchId?: number
  previousStatus?: string
  currentStatus: string
  statusChangeReason?: string
  amount: number
  currency: string
  paymentMethod: string
  gatewayName?: string
  gatewayTransactionId?: string
  gatewayResponseCode?: string
  gatewayResponseMessage?: string
  gatewayFee: number
  processingTimeMs?: number
  retryCount: number
  failureReason?: string
  errorCode?: string
  ipAddress?: string
  userAgent?: string
  deviceInfo?: any
  locationData?: any
  createdBy?: number
  createdAt: string
  updatedAt: string
  customerName?: string
  branchName?: string
  userName?: string
}

export interface PaymentHistoryFilters {
  paymentId?: number
  userId?: number
  branchId?: number
  status?: string
  paymentMethod?: string
  gatewayName?: string
  dateFrom?: string
  dateTo?: string
  limit?: number
  offset?: number
}

export interface PaymentHistoryResponse {
  success: boolean
  data: PaymentHistoryEntry[]
  pagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  }
}

export interface PaymentHistoryDetail {
  payment: {
    id: number
    customerName: string
    amount: number
    currentStatus: string
    paymentMethod: string
    transactionId: string
    paymentCreatedAt: string
    branchName: string
    branchLocation: string
  }
  history: PaymentHistoryEntry[]
  summary: {
    totalStatusChanges: number
    firstStatus: string
    currentStatus: string
    totalProcessingTimeMs: number
    totalRetries: number
    gatewayResponsesCount: number
    lastUpdated: string
  }
}

// Fetch payment history with filters
export function usePaymentHistory(filters: PaymentHistoryFilters = {}) {
  return useQuery<PaymentHistoryResponse>({
    queryKey: ['payment-history', filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      
      if (filters.paymentId) searchParams.set('paymentId', filters.paymentId.toString())
      if (filters.userId) searchParams.set('userId', filters.userId.toString())
      if (filters.branchId) searchParams.set('branchId', filters.branchId.toString())
      if (filters.status) searchParams.set('status', filters.status)
      if (filters.paymentMethod) searchParams.set('paymentMethod', filters.paymentMethod)
      if (filters.gatewayName) searchParams.set('gatewayName', filters.gatewayName)
      if (filters.dateFrom) searchParams.set('dateFrom', filters.dateFrom)
      if (filters.dateTo) searchParams.set('dateTo', filters.dateTo)
      if (filters.limit) searchParams.set('limit', filters.limit.toString())
      if (filters.offset) searchParams.set('offset', filters.offset.toString())

      const response = await fetch(`/api/payment-history?${searchParams.toString()}`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to fetch payment history')
      }
      return response.json()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false
  })
}

// Fetch payment history for a specific payment
export function usePaymentHistoryDetail(paymentId: number) {
  return useQuery<PaymentHistoryDetail>({
    queryKey: ['payment-history-detail', paymentId],
    queryFn: async () => {
      const response = await fetch(`/api/payment-history/${paymentId}`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to fetch payment history detail')
      }
      const result = await response.json()
      return result.data
    },
    enabled: !!paymentId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchOnWindowFocus: false
  })
}

// Create payment history entry
export function useCreatePaymentHistory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: Partial<PaymentHistoryEntry>) => {
      const response = await fetch('/api/payment-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Failed to create payment history entry')
      }

      return response.json()
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch payment history queries
      queryClient.invalidateQueries({ queryKey: ['payment-history'] })
      
      // If we have a paymentId, invalidate the specific payment history
      if (variables.paymentId) {
        queryClient.invalidateQueries({ 
          queryKey: ['payment-history-detail', variables.paymentId] 
        })
      }
    }
  })
}

// Get payment history statistics
export function usePaymentHistoryStats(filters: PaymentHistoryFilters = {}) {
  return useQuery({
    queryKey: ['payment-history-stats', filters],
    queryFn: async () => {
      const searchParams = new URLSearchParams()
      
      if (filters.branchId) searchParams.set('branchId', filters.branchId.toString())
      if (filters.status) searchParams.set('status', filters.status)
      if (filters.paymentMethod) searchParams.set('paymentMethod', filters.paymentMethod)
      if (filters.dateFrom) searchParams.set('dateFrom', filters.dateFrom)
      if (filters.dateTo) searchParams.set('dateTo', filters.dateTo)

      const response = await fetch(`/api/payment-history?${searchParams.toString()}&limit=1000`, {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Failed to fetch payment history stats')
      }
      const result = await response.json()
      
      // Calculate statistics
      const data = result.data
      const stats = {
        totalEntries: data.length,
        statusBreakdown: data.reduce((acc: any, entry: any) => {
          acc[entry.currentStatus] = (acc[entry.currentStatus] || 0) + 1
          return acc
        }, {}),
        paymentMethodBreakdown: data.reduce((acc: any, entry: any) => {
          acc[entry.paymentMethod] = (acc[entry.paymentMethod] || 0) + 1
          return acc
        }, {}),
        gatewayBreakdown: data.reduce((acc: any, entry: any) => {
          const gateway = entry.gatewayName || 'Unknown'
          acc[gateway] = (acc[gateway] || 0) + 1
          return acc
        }, {}),
        totalAmount: data.reduce((sum: number, entry: any) => sum + entry.amount, 0),
        averageProcessingTime: data
          .filter((entry: any) => entry.processingTimeMs)
          .reduce((sum: number, entry: any) => sum + (entry.processingTimeMs || 0), 0) / 
          data.filter((entry: any) => entry.processingTimeMs).length || 0,
        totalRetries: data.reduce((sum: number, entry: any) => sum + entry.retryCount, 0),
        failureRate: data.filter((entry: any) => entry.currentStatus === 'failed').length / data.length * 100 || 0
      }

      return stats
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false
  })
}

// Get recent payment history (for dashboard)
export function useRecentPaymentHistory(limit: number = 10) {
  return usePaymentHistory({
    limit,
    offset: 0
  })
}

// Get payment history by status
export function usePaymentHistoryByStatus(status: string, limit: number = 50) {
  return usePaymentHistory({
    status,
    limit
  })
}

// Get payment history by branch
export function usePaymentHistoryByBranch(branchId: number, limit: number = 50) {
  return usePaymentHistory({
    branchId,
    limit
  })
}
