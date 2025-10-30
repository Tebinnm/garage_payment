"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { X, UsersIcon, User, CreditCard, Edit } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface BranchDetailsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  branch?: {
    name: string
    location: string
    type: string
    status: string
    users: Array<{ name: string; email: string; role: string }>
    bandConfig?: {
      bands: Array<{ name: string; users: number; costPerUser: number; total: number }>
      additionalUsers?: { count: number; costPerUser: number; total: number }
      totalCost: number
      billingType: string
    }
  }
  onEditBands?: () => void
}

export function BranchDetailsModal({ open, onOpenChange, branch, onEditBands }: BranchDetailsModalProps) {
  // Safely get users array
  const users = Array.isArray(branch?.users) ? branch.users : []
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UsersIcon className="w-5 h-5 text-primary" />
            {branch?.name} - Branch Details
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-lg font-medium text-muted-foreground mb-1">Location</div>
              <div className="text-lg">{branch?.location}</div>
            </div>
            <div>
              <div className="text-lg font-medium text-muted-foreground mb-1">Type</div>
              <div className="text-lg">{branch?.type}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-lg font-medium text-muted-foreground mb-1">Status</div>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {branch?.status}
              </Badge>
            </div>
            <div>
              <div className="text-lg font-medium text-muted-foreground mb-1">Total Users</div>
              <div className="text-lg">{users.length} users</div>
            </div>
          </div>

          {branch?.bandConfig && (
            <>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-primary" />
                    <div className="text-sm font-semibold">Band Configuration</div>
                  </div>
                  {onEditBands && (
                    <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={onEditBands}>
                      <Edit className="w-3 h-3" />
                      Edit
                    </Button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="text-lg font-medium text-muted-foreground mb-2">Selected Bands & Breakdown</div>
                    <div className="space-y-2">
                      {branch.bandConfig.bands.map((band, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 rounded-lg bg-blue-50 border border-blue-200"
                        >
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300">
                              {band.name}
                            </Badge>
                            <span className="text-lg text-muted-foreground">
                              {band.users} users @ {band.costPerUser} AED/user
                            </span>
                          </div>
                          <span className="text-sm font-semibold text-blue-700">{band.total} AED</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {branch.bandConfig.additionalUsers && branch.bandConfig.additionalUsers.count > 0 && (
                    <div>
                      <div className="text-lg font-medium text-muted-foreground mb-2">Additional Users</div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-orange-50 border border-orange-200">
                        <span className="text-lg text-muted-foreground">
                          {branch.bandConfig.additionalUsers.count} users @{" "}
                          {branch.bandConfig.additionalUsers.costPerUser} AED/user
                        </span>
                        <span className="text-sm font-semibold text-orange-700">
                          {branch.bandConfig.additionalUsers.total} AED
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-semibold">Total Cost</div>
                        <div className="text-lg text-muted-foreground">{branch.bandConfig.billingType}</div>
                      </div>
                      <div className="text-xl font-bold text-primary">
                        {branch.bandConfig.totalCost.toLocaleString()} AED
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <Separator />

          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Users in this Branch</div>
              <div className="text-lg text-muted-foreground">{users.length} users</div>
            </div>
            <div className="space-y-2">
              {users.map((user, index) => (
                <div key={index} className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{user.name}</div>
                    <div className="text-lg text-muted-foreground">{user.email}</div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {user.role}
                  </Badge>
                </div>
              ))}
              {users.length === 0 && (
                <div className="text-center py-6 text-lg text-muted-foreground flex flex-col items-center gap-2">
                  <User className="w-8 h-8 text-muted-foreground/50" />
                  No users found in this branch
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
