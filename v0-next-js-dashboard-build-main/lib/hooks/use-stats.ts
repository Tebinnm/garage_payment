"use client"

import { useQuery } from "@tanstack/react-query"

interface StatsData {
  totalRevenue: {
    value: number
    change: number
  }
  totalBranches: {
    value: number
    active: number
  }
  activeUsers: {
    value: number
    change: number
  }
  totalPayments: {
    value: number
    change: number
  }
}

async function fetchStats(): Promise<StatsData> {
  const response = await fetch('/api/stats', {
    credentials: 'include',
  })
  
  if (!response.ok) {
    throw new Error(`Failed to fetch stats: ${response.statusText}`)
  }
  
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch stats')
  }
  
  return data.data
}

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every 60 seconds
  })
}

