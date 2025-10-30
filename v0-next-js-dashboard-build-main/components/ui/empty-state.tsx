"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  FileText, 
  Users, 
  Building2, 
  BarChart3, 
  Search, 
  Filter,
  Plus,
  RefreshCw,
  AlertCircle,
  Inbox,
  Database
} from "lucide-react"

interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
  className?: string
  size?: "sm" | "md" | "lg"
}

const sizeClasses = {
  sm: {
    icon: "w-8 h-8",
    title: "text-base",
    description: "text-sm",
    container: "p-6"
  },
  md: {
    icon: "w-12 h-12",
    title: "text-lg",
    description: "text-lg",
    container: "p-8"
  },
  lg: {
    icon: "w-16 h-16",
    title: "text-xl",
    description: "text-lg",
    container: "p-12"
  }
}

export function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  action, 
  secondaryAction, 
  className,
  size = "md" 
}: EmptyStateProps) {
  const sizes = sizeClasses[size]
  
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", sizes.container, className)}>
      {Icon && (
        <div className={cn("text-muted-foreground mb-4", sizes.icon)}>
          <Icon className="w-full h-full" />
        </div>
      )}
      <h3 className={cn("font-semibold text-foreground mb-2", sizes.title)}>
        {title}
      </h3>
      {description && (
        <p className={cn("text-muted-foreground mb-6 max-w-md", sizes.description)}>
          {description}
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-3">
        {action && (
          <Button onClick={action.onClick} className="min-w-[120px]">
            <Plus className="w-4 h-4 mr-2" />
            {action.label}
          </Button>
        )}
        {secondaryAction && (
          <Button variant="outline" onClick={secondaryAction.onClick} className="min-w-[120px]">
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </div>
  )
}

// Predefined empty states for common scenarios
export function NoDataEmptyState({ 
  title = "No data available", 
  description = "There's no data to display at the moment.",
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon'>) {
  return (
    <EmptyState
      icon={Database}
      title={title}
      description={description}
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function NoResultsEmptyState({ 
  title = "No results found", 
  description = "Try adjusting your search or filter criteria to find what you're looking for.",
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon'>) {
  return (
    <EmptyState
      icon={Search}
      title={title}
      description={description}
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function NoInvoicesEmptyState({ 
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon' | 'title' | 'description'>) {
  return (
    <EmptyState
      icon={FileText}
      title="No invoices yet"
      description="Get started by creating your first invoice to track payments and manage your business."
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function NoUsersEmptyState({ 
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon' | 'title' | 'description'>) {
  return (
    <EmptyState
      icon={Users}
      title="No users found"
      description="Add users to your system to manage access and permissions for your garage payment system."
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function NoBranchesEmptyState({ 
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon' | 'title' | 'description'>) {
  return (
    <EmptyState
      icon={Building2}
      title="No branches yet"
      description="Create your first branch to start managing locations and organizing your garage payment system."
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function NoReportsEmptyState({ 
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon' | 'title' | 'description'>) {
  return (
    <EmptyState
      icon={BarChart3}
      title="No reports available"
      description="Generate reports to analyze your business performance and track key metrics over time."
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function ErrorEmptyState({ 
  title = "Something went wrong",
  description = "We encountered an error while loading the data. Please try again.",
  action,
  secondaryAction,
  className 
}: Omit<EmptyStateProps, 'icon'>) {
  return (
    <EmptyState
      icon={AlertCircle}
      title={title}
      description={description}
      action={action}
      secondaryAction={secondaryAction}
      className={className}
    />
  )
}

export function FilteredEmptyState({ 
  title = "No results match your filters",
  description = "Try adjusting your search criteria or clearing filters to see more results.",
  onClearFilters,
  className 
}: {
  title?: string
  description?: string
  onClearFilters?: () => void
  className?: string
}) {
  return (
    <EmptyState
      icon={Filter}
      title={title}
      description={description}
      action={onClearFilters ? {
        label: "Clear Filters",
        onClick: onClearFilters
      } : undefined}
      className={className}
    />
  )
}

// Loading state component that shows skeleton while maintaining layout
export function LoadingEmptyState({ 
  message = "Loading...",
  className 
}: {
  message?: string
  className?: string
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center", className)}>
      <div className="w-12 h-12 mb-4">
        <div className="w-full h-full bg-muted rounded-full animate-pulse" />
      </div>
      <p className="text-lg text-muted-foreground">{message}</p>
    </div>
  )
}
