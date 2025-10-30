"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState, useEffect } from "react"
import { X } from "lucide-react"

interface EditBranchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  branch?: {
    id?: string
    name: string
    location: string
    type: string
    status: string
    users: number
  }
}

export function EditBranchModal({ open, onOpenChange, branch }: EditBranchModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    type: "Branch 1",
    status: "Active",
    userCount: 0,
  })

  // Update form data when branch changes or modal opens
  useEffect(() => {
    if (branch && open) {
      setFormData({
        name: branch.name || "",
        location: branch.location || "",
        type: branch.type || "Branch 1",
        status: branch.status || "Active",
        userCount: branch.users || 0,
      })
    }
  }, [branch, open])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUpdate = async () => {
    if (!branch) return
    
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/branches/${branch.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          location: formData.location,
          status: formData.status.toLowerCase(),
          capacity: formData.userCount,
        }),
      })

      const data = await response.json()

      if (data.success) {
        onOpenChange(false)
        // Trigger a page refresh or callback to update the branches list
        window.location.reload()
      } else {
        setError(data.error || 'Failed to update branch')
      }
    } catch (err) {
      setError('Failed to update branch')
      console.error('Error updating branch:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Branch</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="branch-name">Branch Name</Label>
            <Input
              id="branch-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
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
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="user-count">User Count</Label>
            <Input
              id="user-count"
              type="number"
              value={formData.userCount}
              onChange={(e) => setFormData({ ...formData, userCount: Number.parseInt(e.target.value) || 0 })}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpdate} 
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
