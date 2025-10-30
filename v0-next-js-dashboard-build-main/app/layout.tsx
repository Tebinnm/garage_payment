import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Suspense } from "react"
import { AuthSessionProvider } from "@/lib/session-provider"
import { QueryProvider } from "@/lib/query-client"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { GlobalLoadingProvider } from "@/components/ui/global-loading"
import { NotificationProvider } from "@/lib/context/notification-provider"

export const metadata: Metadata = {
  title: "Garage Payment Manager",
  description: "Comprehensive garage payment management system",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          <Suspense fallback={<div>Loading...</div>}>
            <AuthSessionProvider>
              <QueryProvider>
                <NotificationProvider>
                  <GlobalLoadingProvider>
                    {children}
                  </GlobalLoadingProvider>
                </NotificationProvider>
                <Toaster position="top-right" richColors closeButton />
              </QueryProvider>
            </AuthSessionProvider>
          </Suspense>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
