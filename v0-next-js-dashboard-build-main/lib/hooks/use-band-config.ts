"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

interface BandConfig {
  selectedBands: number[]
  additionalUsers: number
  bandDetails?: any[]
}

async function fetchBandConfig(branchId: string | number): Promise<BandConfig> {
  const response = await fetch(`/api/band-config/${branchId}`)
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch band configuration')
  }
  
  return data.data
}

async function saveBandConfig({ branchId, config }: { branchId: string | number; config: { selectedBands: number[]; additionalUsers: number } }): Promise<BandConfig> {
  const response = await fetch(`/api/band-config/${branchId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to save band configuration')
  }
  
  return data.data
}

export function useBandConfig(branchId: string | number | undefined) {
  return useQuery({
    queryKey: ['band-config', branchId],
    queryFn: () => fetchBandConfig(branchId!),
    enabled: !!branchId,
  })
}

export function useSaveBandConfig() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: saveBandConfig,
    onSuccess: (data, variables) => {
      // Invalidate the specific branch config query
      queryClient.invalidateQueries({ queryKey: ['band-config', variables.branchId] })
      // Also invalidate branches to refresh any aggregated data
      queryClient.invalidateQueries({ queryKey: ['branches'] })
    },
  })
}

