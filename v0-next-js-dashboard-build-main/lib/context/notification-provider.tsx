"use client"

import { createContext, useContext, ReactNode } from 'react'
import { useNotifications } from '@/lib/hooks/use-notifications'
import { Notification, NotificationState, NotificationActions } from '@/lib/types/notification'

interface NotificationContextType extends NotificationState, NotificationActions {}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

interface NotificationProviderProps {
  children: ReactNode
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const notificationData = useNotifications()

  return (
    <NotificationContext.Provider value={notificationData}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotificationContext(): NotificationContextType {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider')
  }
  return context
}
