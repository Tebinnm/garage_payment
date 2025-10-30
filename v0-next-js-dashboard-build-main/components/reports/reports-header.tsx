"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, SlidersHorizontal } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useState } from "react"
import { DateRange } from "react-day-picker"

interface ReportsHeaderProps {
  dateRange?: DateRange
  onDateRangeChange?: (range: DateRange | undefined) => void
  reportType?: string
  onReportTypeChange?: (type: string) => void
}

export function ReportsHeader({
  dateRange,
  onDateRangeChange,
  reportType = "report-type",
  onReportTypeChange,
}: ReportsHeaderProps = {}) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  return (
    <div className="space-y-6">
      {/* MOBILE-FIRST DESIGN */}
      <div className="block lg:hidden">
        <div className="space-y-4">
          {/* Mobile Header */}
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-foreground">Reports</h1>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                Generate comprehensive reports and analytics
              </p>
            </div>
            <Button 
              size="sm"
              className="bg-primary hover:bg-primary/90 ml-3 flex-shrink-0"
            >
              Generate
            </Button>
          </div>

          {/* Mobile Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search reports..." 
              className="pl-10 h-11 text-base border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Mobile Filter Button */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 text-sm"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </Button>
          </div>
        </div>

        {/* Mobile Filter Sheet */}
        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetContent side="bottom" className="h-[70vh] p-0">
            <SheetHeader className="px-6 py-4 border-b border-border/50">
              <SheetTitle className="text-lg">Filter Reports</SheetTitle>
            </SheetHeader>
            <div className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Date Range</label>
                <DateRangePicker
                  dateRange={dateRange}
                  onDateRangeChange={onDateRangeChange}
                />
              </div>
              
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Report Type</label>
                <Select value={reportType} onValueChange={onReportTypeChange}>
                  <SelectTrigger className="w-full h-12">
                    <SelectValue placeholder="Report Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="report-type">All Reports</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="users">Users</SelectItem>
                    <SelectItem value="branches">Branches</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-12"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* DESKTOP-OPTIMIZED DESIGN */}
      <div className="hidden lg:block">
        <div className="space-y-6">
          {/* Desktop Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">Reports</h1>
              <p className="text-muted-foreground">
                Generate comprehensive reports and analytics
              </p>
            </div>
            <Button 
              className="bg-primary hover:bg-primary/90 hover:shadow-lg transition-all duration-200"
            >
              Generate Invoice
            </Button>
          </div>

          {/* Desktop Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search reports..." 
                className="pl-10 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            
            <div className="flex items-center gap-3">
              <DateRangePicker
                dateRange={dateRange}
                onDateRangeChange={onDateRangeChange}
                className="w-[300px]"
              />
              
              <Select value={reportType} onValueChange={onReportTypeChange}>
                <SelectTrigger className="w-44">
                  <SelectValue placeholder="Report Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="report-type">All Reports</SelectItem>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="users">Users</SelectItem>
                  <SelectItem value="branches">Branches</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
