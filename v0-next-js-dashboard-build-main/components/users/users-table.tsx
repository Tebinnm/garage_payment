"use client"

import { forwardRef, useImperativeHandle, useState, useMemo, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, ArrowUpDown, ArrowUp, ArrowDown, X } from "lucide-react"
import { formatDate } from "@/lib/date-utils"
import { useUsers, useDeleteUser } from "@/lib/hooks/use-users"
import { processItems, type SortDirection } from "@/lib/filters"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { useToast } from "@/lib/hooks/use-toast"
import { TableSkeleton, TableLoadingOverlay } from "@/components/ui/spinner"
import { NoUsersEmptyState, NoResultsEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"

interface User {
  id: string
  name: string
  email: string
  role: string
  status: string
  branchName?: string
  createdAt: string
}

interface UsersTableProps {
  onEditUser?: (user: User) => void
  searchTerm?: string
  roleFilter?: string
  statusFilter?: string
  onFilteredCountChange?: (count: number) => void
  onTotalCountChange?: (count: number) => void
}

export const UsersTable = forwardRef<{ refreshUsers: () => void }, UsersTableProps>(
  ({ onEditUser, searchTerm: externalSearch = "", roleFilter: externalRole = "all-roles", statusFilter: externalStatus = "all-status", onFilteredCountChange, onTotalCountChange }, ref) => {
  const { data: users = [], isLoading: loading, error, refetch } = useUsers()
  const deleteUser = useDeleteUser()
  const { toast } = useToast()
  
  // Use external filters from parent or internal state
  const searchTerm = externalSearch
  const roleFilter = externalRole === "all-roles" ? "all" : externalRole
  const statusFilter = externalStatus === "all-status" ? "all" : externalStatus
  const [sortBy, setSortBy] = useState<string>("createdAt")
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc")
  
  // Confirmation dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  
  // Process users with filters and sorting
  const filteredUsers = useMemo(() => {
    return processItems(users, {
      search: searchTerm,
      searchFields: ['name', 'email', 'branchName'],
      filters: {
        status: statusFilter !== 'all' ? statusFilter : undefined,
        role: roleFilter !== 'all' ? roleFilter : undefined,
      },
      sortBy,
      sortDirection,
    })
  }, [users, searchTerm, statusFilter, roleFilter, sortBy, sortDirection])

  // Update counts in parent after render
  useEffect(() => {
    if (onFilteredCountChange) onFilteredCountChange(filteredUsers.length)
    if (onTotalCountChange) onTotalCountChange(users.length)
  }, [filteredUsers.length, users.length, onFilteredCountChange, onTotalCountChange])

  const handleEditUser = (user: User) => {
    if (onEditUser) {
      onEditUser(user)
    }
  }

  const openDeleteConfirmation = (user: User) => {
    setUserToDelete(user)
    setDeleteConfirmOpen(true)
  }

  const handleDeleteUser = async () => {
    if (!userToDelete) return
    
    const toastId = toast.loading(`Deleting ${userToDelete.name}...`)
    
    deleteUser.mutate(userToDelete.id, {
      onSuccess: () => {
        toast.success(`User deleted`, {
          description: `${userToDelete.name} has been successfully deleted.`
        })
      },
      onError: (error) => {
        toast.error('Failed to delete user', {
          description: error instanceof Error ? error.message : 'An error occurred while deleting the user.'
        })
      }
    })
    
    setUserToDelete(null)
  }

  // Refresh users list with visual feedback
  const refreshUsers = () => {
    console.log('Refreshing users list...')
    refetch()
  }

  // Expose refreshUsers function to parent component
  useImperativeHandle(ref, () => ({
    refreshUsers
  }))

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Active</Badge>
      case 'inactive':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Inactive</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">{status}</Badge>
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">Admin</Badge>
      case 'editor':
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Editor</Badge>
      case 'user':
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">User</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">{role}</Badge>
    }
  }

  if (loading) {
    return <TableSkeleton rows={5} />
  }

  if (error) {
    return (
      <ErrorEmptyState 
        title="Failed to load users"
        description={error instanceof Error ? error.message : 'An error occurred while loading users'}
        action={{
          label: "Try Again",
          onClick: () => refetch()
        }}
      />
    )
  }

  // Show empty state if no users
  if (filteredUsers.length === 0) {
    return (
      <>
        {users.length === 0 ? (
          <NoUsersEmptyState 
            action={{
              label: "Add User",
              onClick: () => {
                // This would open add user modal
                console.log('Add user clicked')
              }
            }}
          />
        ) : (
          <NoResultsEmptyState 
            title="No users match your filters"
            description="Try adjusting your search criteria or clearing filters to see more results."
            action={{
              label: "Clear Filters",
              onClick: () => {
                // Clear filters logic would go here
                window.location.reload()
              }
            }}
          />
        )}
      </>
    )
  }

  return (
    <>
      <div className="mobile-space-y">
        {filteredUsers.map((user, index) => (
          <Card 
            key={user.id}
            className="group hover:shadow-lg hover:shadow-primary/5 transition-all hover:-translate-y-1 hover:border-primary/20 animate-in fade-in slide-in-from-bottom-2 duration-500"
            style={{ animationDelay: `${index * 50}ms` }}
          >
          <CardContent className="mobile-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mobile-gap">
              <div className="flex items-center mobile-gap">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm flex-shrink-0">
                  <span className="text-xs sm:text-sm font-bold text-primary">
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center mobile-gap mb-1">
                    <h3 className="font-semibold group-hover:text-primary transition-colors text-sm sm:text-base truncate">{user.name}</h3>
                    <div className="flex flex-wrap gap-1">
                      {getRoleBadge(user.role)}
                      {getStatusBadge(user.status)}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate mb-1">{user.email}</p>
                  <p className="text-xs text-muted-foreground">
                    Joined {formatDate(user.createdAt)}
                    {user.branchName && ` • ${user.branchName}`}
                  </p>
                </div>
              </div>
              <div className="mobile-button-group mt-3 sm:mt-0">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleEditUser(user)}
                  className="mobile-button-sm transition-all duration-200 hover:scale-105 hover:shadow-md active:scale-95"
                >
                  Edit
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => openDeleteConfirmation(user)}
                  className="mobile-button-sm text-destructive hover:text-destructive hover:bg-destructive/10 transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
          </Card>
        ))}
      </div>
      
      <ConfirmationDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete User"
        description={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={handleDeleteUser}
      />
    </>
  )
})

UsersTable.displayName = "UsersTable"