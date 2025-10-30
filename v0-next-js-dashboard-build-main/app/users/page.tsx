"use client"

import { UsersHeader } from "@/components/users/users-header"
import { UsersTable } from "@/components/users/users-table"
import { EditUserModal } from "@/components/modals/edit-user-modal"
import { useState, useRef } from "react"
import { useToast } from "@/lib/hooks/use-toast"

interface User {
  id: string
  name: string
  email: string
  role: string
  status: string
  branchName?: string
  createdAt: string
}

export default function UsersPage() {
  const [editUserOpen, setEditUserOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const { toast } = useToast()
  const usersTableRef = useRef<{ refreshUsers: () => void, getFilteredCount: () => number, getTotalCount: () => number, setSearch: (value: string) => void, setRoleFilter: (value: string) => void, setStatusFilter: (value: string) => void }>(null)
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all-roles")
  const [statusFilter, setStatusFilter] = useState("all-status")
  const [filteredCount, setFilteredCount] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  const handleAddUser = () => {
    setSelectedUser(null) // For new user
    setEditUserOpen(true)
  }

  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setEditUserOpen(true)
  }

  const handleCloseModal = () => {
    setEditUserOpen(false)
    setSelectedUser(null)
  }

  const handleUserUpdated = (updatedUser: User) => {
    // Refresh the users list after update
    if (usersTableRef.current) {
      usersTableRef.current.refreshUsers()
    }
    setEditUserOpen(false)
    setSelectedUser(null)
    
    // Show success toast
    toast.success(
      selectedUser ? 'User updated successfully' : 'User created successfully',
      {
        description: `${updatedUser.name} has been ${selectedUser ? 'updated' : 'created'}.`
      }
    )
  }

  return (
    <>
      <div className="space-y-6">
        <UsersHeader 
          onAddUser={handleAddUser}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          roleFilter={roleFilter}
          onRoleChange={setRoleFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          totalUsers={totalCount}
          filteredCount={filteredCount}
        />
        <UsersTable
          ref={usersTableRef}
          onEditUser={handleEditUser}
          searchTerm={searchTerm}
          roleFilter={roleFilter}
          statusFilter={statusFilter}
          onFilteredCountChange={setFilteredCount}
          onTotalCountChange={setTotalCount}
        />
      </div>

      {editUserOpen && (
        <EditUserModal
          user={selectedUser}
          onClose={handleCloseModal}
          onUserUpdated={handleUserUpdated}
          isAddMode={!selectedUser}
        />
      )}
    </>
  )
}
