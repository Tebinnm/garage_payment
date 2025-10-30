"use client"

import { useState, useEffect, useCallback } from 'react'
import { Notification, NotificationState, NotificationActions } from '@/lib/types/notification'

// Mock data for demonstration
const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Payment Received',
    message: 'New payment of AED 1,250 received from Ahmed Al-Rashid',
    type: 'payment',
    isRead: false,
    createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    priority: 'medium',
    actionUrl: '/payments'
  },
  {
    id: '2',
    title: 'Invoice Overdue',
    message: 'Invoice #INV-2024-001 is 3 days overdue',
    type: 'warning',
    isRead: false,
    createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
    priority: 'high',
    actionUrl: '/invoices'
  },
  {
    id: '3',
    title: 'New User Registered',
    message: 'Sarah Mohammed has registered for an account',
    type: 'user',
    isRead: true,
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    priority: 'low',
    actionUrl: '/users'
  },
  {
    id: '4',
    title: 'System Maintenance',
    message: 'Scheduled maintenance will occur tonight from 2-4 AM',
    type: 'system',
    isRead: true,
    createdAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
    priority: 'medium',
    actionUrl: '/settings'
  },
  {
    id: '5',
    title: 'Payment Failed',
    message: 'Payment attempt failed for Invoice #INV-2024-002',
    type: 'warning',
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    priority: 'urgent',
    actionUrl: '/invoices'
  }
]

export function useNotifications(): NotificationState & NotificationActions {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Calculate unread count
  const unreadCount = notifications.filter(n => !n.isRead).length

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === id 
          ? { ...notification, isRead: true }
          : notification
      )
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, isRead: true }))
    )
  }, [])

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id))
  }, [])

  const clearAllNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  const addNotification = useCallback((notificationData: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: Date.now().toString(),
      createdAt: new Date(),
      isRead: false
    }
    setNotifications(prev => [newNotification, ...prev])
  }, [])

  // Simulate real-time notifications
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly add new notifications (for demo purposes)
      if (Math.random() < 0.1) { // 10% chance every 30 seconds
        const notificationTypes: Notification['type'][] = ['payment', 'invoice', 'user', 'system']
        const randomType = notificationTypes[Math.floor(Math.random() * notificationTypes.length)]
        
        const sampleNotifications = {
          payment: {
            title: 'Payment Received',
            message: 'New payment of AED ' + (Math.floor(Math.random() * 5000) + 500) + ' received',
            type: 'payment' as const,
            priority: 'medium' as const,
            actionUrl: '/payments'
          },
          invoice: {
            title: 'Invoice Generated',
            message: 'New invoice #INV-2024-' + String(Math.floor(Math.random() * 999) + 1).padStart(3, '0') + ' has been generated',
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
          }
        }

        addNotification(sampleNotifications[randomType])
      }
    }, 30000) // Check every 30 seconds

    return () => clearInterval(interval)
  }, [addNotification])

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
    addNotification
  }
}
