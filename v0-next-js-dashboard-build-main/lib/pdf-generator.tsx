export async function generateInvoicePDF(invoice: {
  id: string
  customer: string
  amount: string
  status: string
  date: string
}) {
  const currentDate = new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })
  
  // Function to convert image to base64
  const getImageAsBase64 = async (imagePath: string): Promise<string> => {
    try {
      const response = await fetch(imagePath)
      const blob = await response.blob()
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })
    } catch (error) {
      console.error(`Failed to load image: ${imagePath}`, error)
      return ''
    }
  }

  // Load images as base64
  let headerImageBase64 = ''
  let logoImageBase64 = ''
  let footerImageBase64 = ''
  
  try {
    const [header, logo, footer] = await Promise.all([
      getImageAsBase64('/header.png'),
      getImageAsBase64('/logo.svg'),
      getImageAsBase64('/footer.png')
    ])
    headerImageBase64 = header
    logoImageBase64 = logo
    footerImageBase64 = footer
  } catch (error) {
    console.error('Error loading images:', error)
  }
  
  // Enhanced professional invoice template with embedded base64 images
  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice ${invoice.id}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body { 
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: white;
          padding: 0;
          margin: 0;
          line-height: 1.5;
        }
        
        .invoice-wrapper {
          max-width: 100%;
          margin: 0;
          background: white;
          overflow: hidden;
        }
        
        .header-image {
          width: 100%;
          height: auto;
          display: block;
          max-height: 120px;
        }
        
        .content {
          padding: 20px 40px 15px;
        }
        
        .invoice-header-info {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 2px solid #667eea;
        }
        
        .invoice-title-section {
          text-align: left;
        }
        
        .invoice-title {
          font-size: 28px;
          font-weight: 800;
          color: #1a202c;
          margin-bottom: 3px;
          letter-spacing: -0.5px;
        }
        
        .invoice-number {
          font-size: 12px;
          color: #667eea;
          font-weight: 600;
        }
        
        .company-details {
          text-align: right;
        }
        
        .company-name {
          font-size: 14px;
          font-weight: 700;
          color: #1a202c;
          margin-bottom: 3px;
        }
        
        .company-info {
          font-size: 10px;
          color: #6c757d;
          line-height: 1.4;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 15px;
        }
        
        .info-block {
          background: #f8f9fa;
          padding: 12px;
          border-radius: 6px;
          border-left: 2px solid #667eea;
        }
        
        .info-label {
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          color: #6c757d;
          font-weight: 600;
          margin-bottom: 3px;
        }
        
        .info-value {
          font-size: 12px;
          color: #212529;
          font-weight: 600;
        }
        
        .info-secondary {
          font-size: 10px;
          color: #6c757d;
          margin-top: 2px;
        }
        
        .invoice-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          margin: 15px 0;
          border-radius: 6px;
          overflow: hidden;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
        }
        
        .invoice-table thead {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        
        .invoice-table th {
          padding: 10px 12px;
          text-align: left;
          font-weight: 600;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }
        
        .invoice-table td {
          padding: 10px 12px;
          border-bottom: 1px solid #e9ecef;
          font-size: 12px;
          color: #495057;
        }
        
        .invoice-table tbody tr:last-child td {
          border-bottom: none;
        }
        
        .invoice-table tbody tr:hover {
          background: #f8f9fa;
        }
        
        .status-badge { 
          display: inline-block; 
          padding: 3px 8px; 
          border-radius: 12px; 
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.2px;
        }
        
        .status-paid { 
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
        }
        
        .status-pending { 
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
        }
        
        .status-overdue { 
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
        }
        
        .totals-section {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          padding: 15px;
          border-radius: 6px;
          margin-top: 15px;
        }
        
        .total-row {
          display: flex;
          justify-content: space-between;
          padding: 5px 0;
          border-bottom: 1px solid #dee2e6;
        }
        
        .total-row:last-child {
          border-bottom: none;
          margin-top: 5px;
          padding-top: 8px;
          border-top: 2px solid #667eea;
        }
        
        .total-label {
          font-weight: 600;
          color: #495057;
          font-size: 12px;
        }
        
        .total-value {
          font-weight: 600;
          color: #212529;
          font-size: 12px;
        }
        
        .grand-total {
          font-size: 18px !important;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          font-weight: 700;
        }
        
        .notes-section {
          margin-top: 15px;
          padding: 12px;
          background: #fff3cd;
          border-left: 2px solid #ffc107;
          border-radius: 5px;
        }
        
        .notes-title {
          font-weight: 700;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.3px;
          color: #856404;
          margin-bottom: 5px;
        }
        
        .notes-text {
          font-size: 10px;
          color: #856404;
          line-height: 1.4;
        }
        
        .footer-image {
          width: 100%;
          height: auto;
          display: block;
          margin-top: 15px;
          max-height: 100px;
        }
        
        @page {
          size: A4;
          margin: 0;
        }
        
        @media print {
          body {
            background: white;
            padding: 0;
            margin: 0;
          }
          .invoice-wrapper {
            box-shadow: none;
            border-radius: 0;
            max-width: 794px;
            margin: 0 auto;
            width: 100%;
          }
          .header-image {
            width: 100%;
            height: auto;
            max-height: 120px;
            page-break-inside: avoid;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .footer-image {
            width: 100%;
            height: auto;
            max-height: 100px;
            page-break-inside: avoid;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .content {
            page-break-inside: avoid;
          }
          .invoice-table {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="invoice-wrapper">
        <!-- Header Image - Embedded as base64 -->
        ${headerImageBase64 ? `<img src="${headerImageBase64}" alt="Invoice Header" class="header-image" />` : ''}
        
        <div class="content">
          <!-- Invoice Header -->
          <div class="invoice-header-info">
            <div class="invoice-title-section">
              <div class="invoice-title">INVOICE</div>
              <div class="invoice-number">#${invoice.id}</div>
            </div>
            <div class="company-details">
              <div class="company-name">Garage360</div>
              <div class="company-info">
                Payment Management System<br/>
                Dubai, United Arab Emirates<br/>
                support@garage360.com<br/>
                +971 4 XXX XXXX
              </div>
            </div>
          </div>
          
          <div class="info-grid">
            <div class="info-block">
              <div class="info-label">Bill To</div>
              <div class="info-value">${invoice.customer}</div>
              <div class="info-secondary">Valued Customer</div>
            </div>
            
            <div class="info-block">
              <div class="info-label">Invoice Details</div>
              <div class="info-value">Date: ${invoice.date}</div>
              <div class="info-secondary">Generated: ${currentDate}</div>
            </div>
          </div>
          
          <table class="invoice-table">
            <thead>
              <tr>
                <th>Description</th>
                <th style="width: 150px; text-align: center;">Status</th>
                <th style="width: 200px; text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Garage Payment Services</strong>
                  <div style="font-size: 10px; color: #6c757d; margin-top: 2px;">
                    Invoice #${invoice.id} - Payment processing and management
                  </div>
                </td>
                <td style="text-align: center;">
                  <span class="status-badge status-${invoice.status.toLowerCase()}">${invoice.status}</span>
                </td>
                <td style="text-align: right; font-size: 14px; font-weight: 600;">
                  ${invoice.amount}
                </td>
              </tr>
            </tbody>
          </table>
          
          <div class="totals-section">
            <div class="total-row">
              <span class="total-label">Subtotal</span>
              <span class="total-value">${invoice.amount}</span>
            </div>
            <div class="total-row">
              <span class="total-label">Tax (0%)</span>
              <span class="total-value">$0.00</span>
            </div>
            <div class="total-row">
              <span class="total-label" style="font-size: 14px;">Grand Total</span>
              <span class="total-value grand-total">${invoice.amount}</span>
            </div>
          </div>
          
          <div class="notes-section">
            <div class="notes-title">Payment Terms & Notes</div>
            <div class="notes-text">
              • Payment is due within 30 days of invoice date<br/>
              • Please include invoice number in payment reference<br/>
              • Thank you for your business with Garage360
            </div>
          </div>
          
        </div>
        
        <!-- Footer Image - Embedded as base64 -->
        ${footerImageBase64 ? `<img src="${footerImageBase64}" alt="Invoice Footer" class="footer-image" />` : ''}
      </div>
    </body>
    </html>
  `

  // Create a new window with the invoice and trigger print (save as PDF)
  const printWindow = window.open('', '_blank')
  
  if (printWindow) {
    printWindow.document.write(invoiceHTML)
    printWindow.document.close()
    
    // Wait for images to load before printing
    printWindow.onload = function() {
      setTimeout(() => {
        printWindow.print()
        // Close the window after printing (user can cancel)
        setTimeout(() => {
          printWindow.close()
        }, 100)
      }, 500)
    }
  } else {
    // Fallback if popup is blocked - download as HTML
    const blob = new Blob([invoiceHTML], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `Invoice-${invoice.id}.html`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    alert('Please allow popups to generate PDF. You can save this HTML file and open it in a browser to print as PDF.')
  }
}

export function generateReportPDF(reportType: string) {
  const reportHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Report - ${reportType}</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          padding: 0; 
          margin: 0; 
        }
        .report-wrapper {
          max-width: 800px;
          margin: 0 auto;
        }
        .header-image {
          width: 100%;
          max-width: 800px;
          display: block;
          margin-bottom: 20px;
        }
        .logo-section {
          text-align: center;
          padding: 20px 0;
        }
        .logo-image {
          max-width: 150px;
          height: auto;
        }
        .content {
          padding: 0 40px 40px;
        }
        h1 { 
          color: #333; 
          text-align: center;
          font-size: 28px;
        }
        .report-date { 
          color: #666; 
          font-size: 14px; 
          text-align: center;
          margin-bottom: 30px;
        }
        .content p { 
          line-height: 1.6;
          color: #444;
        }
        .footer-image {
          width: 100%;
          max-width: 800px;
          display: block;
          margin-top: 40px;
        }
      </style>
    </head>
    <body>
      <div class="report-wrapper">
        <img src="/header.png" alt="Report Header" class="header-image" />
        
        <div class="logo-section">
          <img src="/logo.svg" alt="Company Logo" class="logo-image" />
        </div>
        
        <div class="content">
          <h1>${reportType} Report</h1>
          <div class="report-date">Generated on ${new Date().toLocaleDateString()}</div>
          <p>This is a sample report. In a production environment, this would contain detailed analytics and data visualizations.</p>
        </div>
        
        <img src="/footer.png" alt="Report Footer" class="footer-image" />
      </div>
    </body>
    </html>
  `

  const blob = new Blob([reportHTML], { type: "text/html" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `Report-${reportType}-${new Date().toISOString().split("T")[0]}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function generateExcelReport(reportType: string) {
  // Create a simple CSV file (Excel-compatible)
  const csvContent = `Garage Payment Manager Report - ${reportType}\nGenerated on: ${new Date().toLocaleDateString()}\n\nMetric,Value\nTotal Users,1025\nActive Branches,17\nMonthly Revenue,158750 AED\nBand Configurations,89`

  const blob = new Blob([csvContent], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `Report-${reportType}-${new Date().toISOString().split("T")[0]}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
