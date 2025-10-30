"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

interface Invoice {
  id: string
  invoiceNumber?: string
  customerName: string
  amount: number
  status: string
  issuedDate?: string | null
  dueDate?: string | null
  branchId?: string | null
  branchName?: string | null
  createdAt?: string
}

async function fetchInvoices(): Promise<Invoice[]> {
  const response = await fetch('/api/invoices', {
    credentials: 'include',
  })
  
  if (!response.ok) {
    throw new Error(`Failed to fetch invoices: ${response.statusText}`)
  }
  
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch invoices')
  }
  
  return data.data
}

async function createInvoice(invoiceData: Partial<Invoice>): Promise<Invoice> {
  const response = await fetch('/api/invoices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(invoiceData),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to create invoice')
  }
  
  return data.data
}

async function updateInvoice({ id, ...invoiceData }: Partial<Invoice> & { id: string }): Promise<Invoice> {
  const response = await fetch(`/api/invoices/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(invoiceData),
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to update invoice')
  }
  
  return data.data
}

async function deleteInvoice(id: string): Promise<void> {
  const response = await fetch(`/api/invoices/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  const data = await response.json()
  
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete invoice')
  }
}

export function useInvoices() {
  return useQuery({
    queryKey: ['invoices'],
    queryFn: fetchInvoices,
  })
}

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
  })
}

