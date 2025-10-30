"use client"

import { useQuery } from "@tanstack/react-query"

interface RevenueOverTime {
  date: string
  revenue: number
  count: number
}

interface BandUsage {
  name: string
  value: number
  revenue: number
}

interface MonthlyRevenue {
  month: string
  value: number
}

interface PaymentMethod {
  method: string
  count: number
  revenue: number
}

interface BranchPerformance {
  branch: string
  payments: number
  revenue: number
}

interface TopCustomer {
  name: string
  transactions: number
  totalSpent: number
}

interface StatusDistribution {
  status: string
  count: number
  revenue: number
}

interface ReportsData {
  revenueOverTime: RevenueOverTime[]
  bandUsage: BandUsage[]
  monthlyRevenue: MonthlyRevenue[]
  paymentMethods: PaymentMethod[]
  branchPerformance: BranchPerformance[]
  topCustomers: TopCustomer[]
  statusDistribution: StatusDistribution[]
}

async function fetchReports(timeRange: string = 'last-7-days'): Promise<ReportsData> {
  const response = await fetch(`/api/reports?timeRange=${timeRange}`)
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch reports')
  }
  
  return data.data
}

export function useReports(timeRange: string = 'last-7-days') {
  return useQuery({
    queryKey: ['reports', timeRange],
    queryFn: () => fetchReports(timeRange),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  })
}

// Separate hooks for specific report data
export function useRevenueOverTime(timeRange: string = 'last-7-days') {
  const { data, ...rest } = useReports(timeRange)
  return {
    data: data?.revenueOverTime || [],
    ...rest
  }
}

export function useBandUsageData(timeRange: string = 'last-7-days') {
  const { data, ...rest } = useReports(timeRange)
  return {
    data: data?.bandUsage || [],
    ...rest
  }
}

export function useMonthlyRevenue() {
  const { data, ...rest } = useReports('this-year')
  return {
    data: data?.monthlyRevenue || [],
    ...rest
  }
}

export function useBranchPerformance(timeRange: string = 'last-30-days') {
  const { data, ...rest } = useReports(timeRange)
  return {
    data: data?.branchPerformance || [],
    ...rest
  }
}

export function useTopCustomers(timeRange: string = 'last-30-days') {
  const { data, ...rest } = useReports(timeRange)
  return {
    data: data?.topCustomers || [],
    ...rest
  }
}

