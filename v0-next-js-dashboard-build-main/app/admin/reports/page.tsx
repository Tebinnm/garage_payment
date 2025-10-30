"use client"

import { useState } from "react"
import { DateRange } from "react-day-picker"
import { ReportsHeader } from "@/components/reports/reports-header"
import { ReportsCards } from "@/components/reports/reports-cards"
import { ReportsExport } from "@/components/reports/reports-export"
import { RevenueTrendChart } from "@/components/reports/revenue-trend-chart"
import { BranchPerformanceChart } from "@/components/reports/branch-performance-chart"
import { PaymentMethodsChart } from "@/components/reports/payment-methods-chart"

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [reportType, setReportType] = useState("report-type")
  
  return (
    <div className="space-y-6">
      <ReportsHeader 
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        reportType={reportType}
        onReportTypeChange={setReportType}
      />
      <ReportsCards dateRange={dateRange} />
      
      {/* Revenue Trend Chart - Full Width */}
      <RevenueTrendChart dateRange={dateRange} />
      
      {/* Branch Performance and Payment Methods - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BranchPerformanceChart dateRange={dateRange} />
        <PaymentMethodsChart dateRange={dateRange} />
      </div>
      
      <ReportsExport dateRange={dateRange} />
    </div>
  )
}
