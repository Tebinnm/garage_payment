"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useNotificationContext } from "@/lib/context/notification-provider"
import { Bell, DollarSign, FileText, User, AlertTriangle, CheckCircle } from "lucide-react"

export function NotificationDemo() {
  const { addNotification } = useNotificationContext()

  const addSampleNotification = (type: 'payment' | 'invoice' | 'user' | 'system' | 'warning' | 'success') => {
    const notifications = {
      payment: {
        title: 'Payment Received',
        message: `New payment of AED ${Math.floor(Math.random() * 5000) + 500} received from customer`,
        type: 'payment' as const,
        priority: 'medium' as const,
        actionUrl: '/payments'
      },
      invoice: {
        title: 'Invoice Generated',
        message: `Invoice #INV-2024-${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')} has been generated`,
        type: 'invoice' as const,
        priority: 'medium' as const,
        actionUrl: '/invoices'
      },
      user: {
        title: 'New User Registration',
        message: 'A new user has registered for an account',
        type: 'user' as const,
        priority: 'low' as const,
        actionUrl: '/users'
      },
      system: {
        title: 'System Update',
        message: 'System has been updated with new features',
        type: 'system' as const,
        priority: 'low' as const,
        actionUrl: '/settings'
      },
      warning: {
        title: 'Payment Failed',
        message: 'Payment attempt failed for Invoice #INV-2024-002',
        type: 'warning' as const,
        priority: 'urgent' as const,
        actionUrl: '/invoices'
      },
      success: {
        title: 'Operation Successful',
        message: 'Your last action was completed successfully',
        type: 'success' as const,
        priority: 'medium' as const,
        actionUrl: '/dashboard'
      }
    }

    addNotification(notifications[type])
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          Notification Demo
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSampleNotification('payment')}
            className="flex items-center gap-2"
          >
            <DollarSign className="w-4 h-4" />
            Payment
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSampleNotification('invoice')}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Invoice
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSampleNotification('user')}
            className="flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            User
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSampleNotification('system')}
            className="flex items-center gap-2"
          >
            <Bell className="w-4 h-4" />
            System
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSampleNotification('warning')}
            className="flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4" />
            Warning
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => addSampleNotification('success')}
            className="flex items-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            Success
          </Button>
        </div>
        
        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            Click any button above to add a sample notification. Check the notification bell icon in the header to see your notifications.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
