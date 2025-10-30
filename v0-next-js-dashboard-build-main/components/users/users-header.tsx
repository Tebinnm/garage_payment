"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, ArrowUpDown, ArrowUp, ArrowDown, SlidersHorizontal, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useState } from "react"

interface UsersHeaderProps {
  onAddUser: () => void
  searchTerm?: string
  onSearchChange?: (value: string) => void
  roleFilter?: string
  onRoleChange?: (value: string) => void
  statusFilter?: string
  onStatusChange?: (value: string) => void
  sortBy?: string
  onSortChange?: (value: string) => void
  sortDirection?: 'asc' | 'desc'
  onSortDirectionChange?: () => void
  totalUsers?: number
  filteredCount?: number
}

export function UsersHeader({ 
  onAddUser,
  searchTerm = "",
  onSearchChange,
  roleFilter = "all-roles",
  onRoleChange,
  statusFilter = "all-status",
  onStatusChange,
  sortBy = "createdAt",
  onSortChange,
  sortDirection = "desc",
  onSortDirectionChange,
  totalUsers = 0,
  filteredCount = 0,
}: UsersHeaderProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  return (
    <div className="space-y-6">
      {/* MOBILE-FIRST DESIGN */}
      <div className="block lg:hidden">
        <div className="space-y-4">
          {/* Mobile Header */}
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-foreground">Users</h1>
              <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                <span>
                  Total: <span className="font-semibold text-foreground">{filteredCount || totalUsers}</span>
                </span>
                <span>
                  Branches: <span className="font-semibold text-foreground">9</span>
                </span>
              </div>
            </div>
            <Button 
              size="sm"
              className="bg-primary hover:bg-primary/90 ml-3 flex-shrink-0"
              onClick={onAddUser}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>

          {/* Mobile Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search users..." 
              className="pl-10 h-11 text-base border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={searchTerm}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>

          {/* Mobile Filter & Sort Button */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex items-center gap-2 text-sm"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters & Sort
            </Button>
          </div>
        </div>

        {/* Mobile Filter Sheet */}
        <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
          <SheetContent side="bottom" className="h-[80vh] p-0">
            <SheetHeader className="px-6 py-4 border-b border-border/50">
              <SheetTitle className="text-lg">Filter & Sort Users</SheetTitle>
            </SheetHeader>
            <div className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Role</label>
                <Select value={roleFilter} onValueChange={onRoleChange}>
                  <SelectTrigger className="w-full h-12">
                    <SelectValue placeholder="All Roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-roles">All Roles</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Status</label>
                <Select value={statusFilter} onValueChange={onStatusChange}>
                  <SelectTrigger className="w-full h-12">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all-status">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground">Sort By</label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Select value={sortBy} onValueChange={onSortChange}>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Sort By" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="createdAt">Date Created</SelectItem>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="role">Role</SelectItem>
                        <SelectItem value="status">Status</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onSortDirectionChange}
                    className="h-12 px-3"
                    title={`Sort ${sortDirection === 'asc' ? 'Descending' : 'Ascending'}`}
                  >
                    {sortDirection === 'asc' ? (
                      <ArrowUp className="w-4 h-4" />
                    ) : (
                      <ArrowDown className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-12"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* DESKTOP-OPTIMIZED DESIGN */}
      <div className="hidden lg:block">
        <div className="space-y-6">
          {/* Desktop Header */}
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-foreground">Users</h1>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span>
                  Total Users: <span className="font-semibold text-foreground">{filteredCount || totalUsers}</span>
                </span>
                <span>
                  Total Branches: <span className="font-semibold text-foreground">9</span>
                </span>
              </div>
            </div>
            <Button 
              className="bg-primary hover:bg-primary/90 hover:shadow-lg transition-all duration-200"
              onClick={onAddUser}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New User
            </Button>
          </div>

          {/* Desktop Filters & Sort */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search users..." 
                className="pl-10 border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
                value={searchTerm}
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={roleFilter} onValueChange={onRoleChange}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="All Roles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-roles">All Roles</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={statusFilter} onValueChange={onStatusChange}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-status">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={onSortChange}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Date Created</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="role">Role</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={onSortDirectionChange}
                className="px-3 hover:bg-muted/50"
                title={`Sort ${sortDirection === 'asc' ? 'Descending' : 'Ascending'}`}
              >
                {sortDirection === 'asc' ? (
                  <ArrowUp className="w-4 h-4" />
                ) : (
                  <ArrowDown className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
