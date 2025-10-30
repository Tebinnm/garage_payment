"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

interface Payment {
  id: number
  customerName: string
  amount: number
  bandType: string
  branch: string
  paymentMethod: string
  status: string
  date: string
  createdAt?: string
}

async function fetchPayments(limit?: number): Promise<Payment[]> {
  const url = limit ? `/api/payments?limit=${limit}` : '/api/payments'
  const response = await fetch(url, {
    credentials: 'include',
  })
  
  if (!response.ok) {
    throw new Error(`Failed to fetch payments: ${response.statusText}`)
  }
  
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch payments')
  }
  
  return data.data
}

async function createPayment(paymentData: Partial<Payment>): Promise<Payment> {
  const response = await fetch('/api/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(paymentData),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to create payment')
  }
  
  return data.data
}

async function updatePayment({ id, ...paymentData }: Partial<Payment> & { id: number }): Promise<Payment> {
  const response = await fetch(`/api/payments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(paymentData),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to update payment')
  }
  
  return data.data
}

async function deletePayment(id: number): Promise<void> {
  const response = await fetch(`/api/payments/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete payment')
  }
}

export function usePayments(limit?: number) {
  return useQuery({
    queryKey: limit ? ['payments', { limit }] : ['payments'],
    queryFn: () => fetchPayments(limit),
  })
}

export function useCreatePayment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useUpdatePayment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updatePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useDeletePayment() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deletePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

