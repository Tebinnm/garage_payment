"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Crown, Plus, ArrowLeft, Building2 } from "lucide-react"
import { useCreateBranch } from "@/lib/hooks/use-branches"
import { useToast } from "@/lib/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface AddBranchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddBranchModal({ open, onOpenChange }: AddBranchModalProps) {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    type: "Branch 1",
    status: "active",
    capacity: 0
  })
  
  const createBranch = useCreateBranch()
  const { success, error: showError } = useToast()

  const handleContinue = () => {
    setShowForm(true)
  }

  const handleBack = () => {
    setShowForm(false)
    setFormData({
      name: "",
      location: "",
      type: "Branch 1",
      status: "active",
      capacity: 0
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name || !formData.location) {
      showError("Validation Error", "Please fill in all required fields")
      return
    }

    createBranch.mutate({
      name: formData.name,
      location: formData.location,
      type: formData.type,
      status: formData.status,
      capacity: formData.capacity
    }, {
      onSuccess: () => {
        success("Success", "Branch created successfully")
        onOpenChange(false)
        setShowForm(false)
        setFormData({
          name: "",
          location: "",
          type: "Branch 1",
          status: "active",
          capacity: 0
        })
      },
      onError: (err) => {
        showError("Error", err instanceof Error ? err.message : "Failed to create branch")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            {showForm ? (
              <>
                <Building2 className="w-5 h-5" />
                Create New Branch
              </>
            ) : (
              <>
                <span className="text-2xl">$</span>
                Add Additional Branch
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {!showForm ? (
          <div className="space-y-4">
            <div className="bg-primary/5 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-primary mb-2">
                <Crown className="w-4 h-4" />
                <span className="font-semibold">Base Plan Included</span>
              </div>
              <p className="text-lg text-muted-foreground">• 2 branches (FREE) • 5 users included</p>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2 text-orange-600 mb-2">
                <Plus className="w-4 h-4" />
                <span className="font-semibold">Additional Branch Cost</span>
              </div>
              <div className="text-2xl font-bold text-orange-600 mb-1">200 AED/month</div>
              <p className="text-lg text-muted-foreground">or 2160 AED/year (10% discount)</p>
            </div>

            <p className="text-lg text-muted-foreground">
              You currently have 18 additional branches. Adding another will cost 200 AED/month.
            </p>

            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleContinue} className="flex-1 bg-primary hover:bg-primary/90">
                Continue to Add Branch
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {createBranch.error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">
                    {createBranch.error instanceof Error ? createBranch.error.message : "Failed to create branch"}
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="branch-name">Branch Name *</Label>
                <Input
                  id="branch-name"
                  placeholder="Enter branch name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  placeholder="Enter location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="branch-type">Branch Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger id="branch-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Branch 1">Branch 1</SelectItem>
                    <SelectItem value="Branch 2">Branch 2</SelectItem>
                    <SelectItem value="Branch 3">Branch 3</SelectItem>
                    <SelectItem value="Branch 4">Branch 4</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  placeholder="Enter capacity"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  min="0"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleBack} 
                className="flex-1"
                disabled={createBranch.isPending}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-primary hover:bg-primary/90"
                disabled={createBranch.isPending}
              >
                {createBranch.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {createBranch.isPending ? "Creating..." : "Create Branch"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
