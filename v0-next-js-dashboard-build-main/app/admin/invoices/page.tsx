"use client"

import { useState } from "react"
import { DateRange } from "react-day-picker"
import { InvoicesHeader } from "@/components/invoices/invoices-header"
import { InvoicesStats } from "@/components/invoices/invoices-stats"
import { InvoicesTable } from "@/components/invoices/invoices-table"

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all-status")
  const [dateFilter, setDateFilter] = useState("all-time")
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  
  return (
    <div className="space-y-6">
      <InvoicesHeader 
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        dateFilter={dateFilter}
        onDateChange={setDateFilter}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
      />
      <InvoicesStats />
      <InvoicesTable 
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        dateFilter={dateFilter}
        dateRange={dateRange}
      />
    </div>
  )
}
