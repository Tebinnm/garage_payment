"use client"

import { useMemo } from "react"
import { BranchCard } from "./branch-card"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useBranches } from "@/lib/hooks/use-branches"
import { processItems } from "@/lib/filters"
import { GridSkeleton } from "@/components/ui/spinner"
import { NoBranchesEmptyState, NoResultsEmptyState, ErrorEmptyState } from "@/components/ui/empty-state"

interface Branch {
  id: number
  name: string
  location: string
  capacity: number
  revenue: number
  activeUsers: number
  status: string
  createdAt: string
  updatedAt: string
}

interface BranchWithUsers {
  id: number
  name: string
  location: string
  type: string
  isFree: boolean
  users: Array<{ name: string; email: string; role: string }>
  status: string
  bands: string[]
  additionalUsers?: string
  price: string | null
  billing: string | null
  discount?: boolean
}

interface BranchesGridProps {
  onEditBranch?: (branch: Branch) => void
  onViewDetails?: (branch: BranchWithUsers) => void
  onDeleteBranch?: (branch: Branch) => void
  searchTerm?: string
  statusFilter?: string
  typeFilter?: string
}

export function BranchesGrid({ 
  onEditBranch, 
  onViewDetails, 
  onDeleteBranch,
  searchTerm = "",
  statusFilter = "all",
  typeFilter = "all",
}: BranchesGridProps) {
  const { data: branches = [], isLoading: loading, error } = useBranches()
  
  // Process branches with filters
  const filteredBranches = useMemo(() => {
    let result = processItems(branches, {
      search: searchTerm,
      searchFields: ['name', 'location'],
      filters: {
        status: statusFilter !== 'all' ? statusFilter : undefined,
      },
      sortBy: 'name',
      sortDirection: 'asc',
    })
    
    // Type filter (base vs additional)
    if (typeFilter !== 'all') {
      result = result.filter(branch => {
        if (typeFilter === 'base') {
          return branch.revenue === 0 // Free branches
        } else {
          return branch.revenue > 0 // Paid branches
        }
      })
    }
    
    return result
  }, [branches, searchTerm, statusFilter, typeFilter])


  if (loading) {
    return <GridSkeleton count={6} />
  }

  if (error) {
    return (
      <ErrorEmptyState 
        title="Failed to load branches"
        description={error instanceof Error ? error.message : 'An error occurred while loading branches'}
        action={{
          label: "Try Again",
          onClick: () => window.location.reload()
        }}
      />
    )
  }

  // Generate sample user data based on user count
  const generateUserData = (count: number) => {
    if (count === 0) return []
    
    const sampleUsers = [
      { name: "Tony Sajj", email: "tony.sajj@letmedoit.in", role: "Admin" },
      { name: "John Doe", email: "john.doe@company.com", role: "User" },
      { name: "Jane Smith", email: "jane.smith@company.com", role: "User" },
      { name: "Ahmed Ali", email: "ahmed.ali@company.com", role: "Manager" },
      { name: "Sarah Johnson", email: "sarah.j@company.com", role: "User" },
    ]
    
    // Return array of users up to the count, repeating if necessary
    const users = []
    for (let i = 0; i < Math.min(count, 5); i++) {
      users.push(sampleUsers[i % sampleUsers.length])
    }
    
    // If more users than samples, add generic users
    for (let i = 5; i < count; i++) {
      users.push({
        name: `User ${i + 1}`,
        email: `user${i + 1}@company.com`,
        role: "User"
      })
    }
    
    return users
  }

  // Show empty state if no branches match filters
  if (filteredBranches.length === 0) {
    if (branches.length === 0) {
      return (
        <NoBranchesEmptyState 
          action={{
            label: "Add Branch",
            onClick: () => {
              // This would open add branch modal
              console.log('Add branch clicked')
            }
          }}
        />
      )
    } else {
      return (
        <NoResultsEmptyState 
          title="No branches match your filters"
          description="Try adjusting your search criteria or clearing filters to see more results."
          action={{
            label: "Clear Filters",
            onClick: () => {
              // Clear filters logic would go here
              window.location.reload()
            }
          }}
        />
      )
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {filteredBranches.map((branch, index) => {
        const branchData = {
          id: branch.id,
          name: branch.name,
          location: branch.location,
          type: "Branch",
          isFree: branch.revenue === 0,
          users: branch.activeUsers,
          status: branch.status,
          bands: ["Band 1", "Band 3"], // Sample bands
          price: branch.revenue > 0 ? `${branch.revenue.toLocaleString()} AED` : null,
          billing: branch.revenue > 0 ? "Monthly" : null,
        }

        const branchWithUsers = {
          ...branchData,
          id: branch.id, // IMPORTANT: Preserve ID for band config
          users: generateUserData(branch.activeUsers),
        }

        return (
          <div
            key={branch.id}
            className="animate-in fade-in zoom-in-95 duration-500"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <BranchCard
              branch={branchData}
              onEdit={(branch) => onEditBranch?.(branch)}
              onViewDetails={(branchWithUsers) => onViewDetails?.(branchWithUsers)}
              onDelete={(branch) => onDeleteBranch?.(branch)}
            />
          </div>
        )
      })}
    </div>
  )
}
