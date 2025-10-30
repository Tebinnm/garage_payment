"use client"

import { useState } from "react"
import { InvoicesHeader } from "@/components/invoices/invoices-header"
import { InvoicesStats } from "@/components/invoices/invoices-stats"
import { InvoicesTable } from "@/components/invoices/invoices-table"

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all-status")
  const [dateFilter, setDateFilter] = useState("all-time")
  
  return (
    <div className="space-y-6">
      <InvoicesHeader 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        dateFilter={dateFilter}
        onDateChange={setDateFilter}
      />
      <InvoicesStats />
      <InvoicesTable 
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        dateFilter={dateFilter}
      />
    </div>
  )
}
