"use client"

import { useState } from 'react'
import { Bell, X, Check, CheckCheck, Trash2, MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useNotifications } from '@/lib/hooks/use-notifications'
import { Notification } from '@/lib/types/notification'
import { cn } from '@/lib/utils'
import { formatDistanceToNow } from 'date-fns'

interface NotificationCenterProps {
  className?: string
}

export function NotificationCenter({ className }: NotificationCenterProps) {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications
  } = useNotifications()

  const [isOpen, setIsOpen] = useState(false)

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'payment':
        return '💰'
      case 'invoice':
        return '📄'
      case 'user':
        return '👤'
      case 'system':
        return '⚙️'
      case 'warning':
        return '⚠️'
      case 'success':
        return '✅'
      default:
        return '🔔'
    }
  }

  const getNotificationColor = (type: Notification['type'], priority: Notification['priority']) => {
    if (priority === 'urgent') return 'border-red-500 bg-red-50 dark:bg-red-950/20'
    if (priority === 'high') return 'border-orange-500 bg-orange-50 dark:bg-orange-950/20'
    if (type === 'warning') return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20'
    if (type === 'success') return 'border-green-500 bg-green-50 dark:bg-green-950/20'
    return 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
  }

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id)
    if (notification.actionUrl) {
      // Navigate to the action URL
      window.location.href = notification.actionUrl
    }
    setIsOpen(false)
  }

  const sortedNotifications = [...notifications].sort((a, b) => {
    // Sort by priority first, then by date
    const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
    if (priorityDiff !== 0) return priorityDiff
    
    // Then by unread status
    if (a.isRead !== b.isRead) return a.isRead ? 1 : -1
    
    // Finally by date
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          className={cn(
            "relative transition-all duration-300 hover:scale-110 hover:bg-accent active:scale-90 overflow-visible",
            className
          )}
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full text-xs font-semibold animate-pulse-glow flex items-center justify-center min-w-5 h-5 px-1">
              {unreadCount > 999 ? '999+' : unreadCount > 99 ? '99+' : unreadCount}
            </div>
          )}
        </Button>
      </SheetTrigger>
      
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-semibold">Notifications</SheetTitle>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllAsRead}
                  className="text-xs"
                >
                  <CheckCheck className="w-3 h-3 mr-1" />
                  Mark all read
                </Button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={clearAllNotifications} className="text-red-600">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear all
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-120px)]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No notifications</h3>
              <p className="text-sm text-muted-foreground">
                You're all caught up! New notifications will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3 pr-4">
              {sortedNotifications.map((notification, index) => (
                <Card
                  key={notification.id}
                  className={cn(
                    "cursor-pointer transition-all duration-200 hover:shadow-md",
                    getNotificationColor(notification.type, notification.priority),
                    !notification.isRead && "ring-2 ring-primary/20"
                  )}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className={cn(
                            "text-sm font-semibold leading-tight",
                            !notification.isRead && "text-foreground",
                            notification.isRead && "text-muted-foreground"
                          )}>
                            {notification.title}
                          </h4>
                          
                          <div className="flex items-center gap-1 flex-shrink-0">
                            {!notification.isRead && (
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation()
                                deleteNotification(notification.id)
                              }}
                              className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        
                        <p className={cn(
                          "text-sm mt-1 leading-relaxed",
                          !notification.isRead && "text-foreground/80",
                          notification.isRead && "text-muted-foreground"
                        )}>
                          {notification.message}
                        </p>
                        
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                          </span>
                          
                          <Badge 
                            variant="outline" 
                            className={cn(
                              "text-xs",
                              notification.priority === 'urgent' && "border-red-500 text-red-600",
                              notification.priority === 'high' && "border-orange-500 text-orange-600",
                              notification.priority === 'medium' && "border-blue-500 text-blue-600",
                              notification.priority === 'low' && "border-gray-500 text-gray-600"
                            )}
                          >
                            {notification.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
