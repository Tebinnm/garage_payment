export interface Notification {
  id: string
  title: string
  message: string
  type: 'payment' | 'invoice' | 'user' | 'system' | 'warning' | 'success'
  isRead: boolean
  createdAt: Date
  userId?: string
  actionUrl?: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
}

export interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
  error: string | null
}

export interface NotificationActions {
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  deleteNotification: (id: string) => void
  clearAllNotifications: () => void
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => void
}
