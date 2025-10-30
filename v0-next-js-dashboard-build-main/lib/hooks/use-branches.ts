"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

interface Branch {
  id: number
  name: string
  location: string
  capacity: number
  revenue: number
  activeUsers: number
  status: string
  createdAt: string
  updatedAt: string
}

async function fetchBranches(): Promise<Branch[]> {
  const response = await fetch('/api/branches', {
    credentials: 'include',
  })
  
  if (!response.ok) {
    throw new Error(`Failed to fetch branches: ${response.statusText}`)
  }
  
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch branches')
  }
  
  return data.data
}

async function createBranch(branchData: Partial<Branch>): Promise<Branch> {
  const response = await fetch('/api/branches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(branchData),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to create branch')
  }
  
  return data.data
}

async function updateBranch({ id, ...branchData }: Partial<Branch> & { id: number }): Promise<Branch> {
  const response = await fetch(`/api/branches/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(branchData),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to update branch')
  }
  
  return data.data
}

async function deleteBranch(id: number): Promise<void> {
  const response = await fetch(`/api/branches/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete branch')
  }
}

export function useBranches() {
  return useQuery({
    queryKey: ['branches'],
    queryFn: fetchBranches,
  })
}

export function useCreateBranch() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createBranch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useUpdateBranch() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateBranch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useDeleteBranch() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteBranch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

