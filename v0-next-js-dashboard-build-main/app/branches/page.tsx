"use client"

import { BranchesHeader } from "@/components/branches/branches-header"
import { BranchesStats } from "@/components/branches/branches-stats"
import { BranchesGrid } from "@/components/branches/branches-grid"
import { AddBranchModal } from "@/components/modals/add-branch-modal"
import { EditBranchModal } from "@/components/modals/edit-branch-modal"
import { BranchDetailsModal } from "@/components/modals/branch-details-modal"
import { EditBandConfigModal } from "@/components/modals/edit-band-config-modal"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { useState } from "react"
import { useDeleteBranch } from "@/lib/hooks/use-branches"
import { useToast } from "@/lib/hooks/use-toast"

export default function BranchesPage() {
  const [addBranchOpen, setAddBranchOpen] = useState(false)
  const [editBranchOpen, setEditBranchOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [editBandConfigOpen, setEditBandConfigOpen] = useState(false)
  const [selectedBranch, setSelectedBranch] = useState<any>(null)
  const deleteBranch = useDeleteBranch()
  const { toast } = useToast()
  
  // Confirmation dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [branchToDelete, setBranchToDelete] = useState<any>(null)
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  
  const clearFilters = () => {
    setSearchTerm("")
    setStatusFilter("all")
    setTypeFilter("all")
  }
  
  const hasActiveFilters = searchTerm || statusFilter !== 'all' || typeFilter !== 'all'

  const handleEditBands = () => {
    setDetailsOpen(false)
    setEditBandConfigOpen(true)
  }

  const openDeleteConfirmation = (branch: any) => {
    setBranchToDelete(branch)
    setDeleteConfirmOpen(true)
  }

  const handleDeleteBranch = async () => {
    if (!branchToDelete) return
    
    const toastId = toast.loading(`Deleting ${branchToDelete.name}...`)
    
    deleteBranch.mutate(branchToDelete.id, {
      onSuccess: () => {
        toast.success('Branch deleted', {
          description: `${branchToDelete.name} has been successfully deleted.`
        })
      },
      onError: (error) => {
        toast.error('Failed to delete branch', {
          description: error instanceof Error ? error.message : 'An error occurred while deleting the branch.'
        })
      }
    })
    
    setBranchToDelete(null)
  }

  return (
    <>
      <div className="space-y-6">
        <BranchesHeader 
          onAddBranch={() => setAddBranchOpen(true)}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          onClearFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
        />
        <BranchesStats />
        <BranchesGrid
          onEditBranch={(branch) => {
            setSelectedBranch(branch)
            setEditBranchOpen(true)
          }}
          onViewDetails={(branch) => {
            setSelectedBranch(branch)
            setDetailsOpen(true)
          }}
          onDeleteBranch={openDeleteConfirmation}
          searchTerm={searchTerm}
          statusFilter={statusFilter}
          typeFilter={typeFilter}
        />
      </div>

      <AddBranchModal open={addBranchOpen} onOpenChange={setAddBranchOpen} />
      <EditBranchModal open={editBranchOpen} onOpenChange={setEditBranchOpen} branch={selectedBranch} />
      <BranchDetailsModal
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        branch={selectedBranch}
        onEditBands={handleEditBands}
      />
      <EditBandConfigModal open={editBandConfigOpen} onOpenChange={setEditBandConfigOpen} branch={selectedBranch} />
      
      <ConfirmationDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Branch"
        description={`Are you sure you want to delete ${branchToDelete?.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={handleDeleteBranch}
      />
    </>
  )
}
