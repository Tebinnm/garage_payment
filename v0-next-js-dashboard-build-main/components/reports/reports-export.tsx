"use client"

import { Button } from "@/components/ui/button"
import { FileText, Download } from "lucide-react"
import { generateReportPDF, generateExcelReport } from "@/lib/pdf-generator"

export function ReportsExport() {
  const handlePDFExport = () => {
    generateReportPDF("Analytics")
  }

  const handleExcelExport = () => {
    generateExcelReport("Analytics")
  }

  return (
    <div className="flex justify-end gap-3">
      <Button variant="outline" className="gap-2 bg-transparent" onClick={handlePDFExport}>
        <FileText className="w-4 h-4" />
        Export as PDF
      </Button>
      <Button className="bg-primary hover:bg-primary/90 gap-2" onClick={handleExcelExport}>
        <Download className="w-4 h-4" />
        Export as Excel
      </Button>
    </div>
  )
}
