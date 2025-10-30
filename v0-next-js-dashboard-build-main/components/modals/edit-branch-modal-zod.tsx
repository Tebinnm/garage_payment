"use client"

import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { useCreateBranch, useUpdateBranch } from "@/lib/hooks/use-branches"
import { createBranchSchema, updateBranchSchema, type BranchFormData } from "@/lib/validations/branch.schema"
import { Loader2 } from "lucide-react"

interface Branch {
  id?: string
  name: string
  location: string
  type: string
  status: string
  users: number
}

interface EditBranchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  branch?: Branch
}

export function EditBranchModalZod({ open, onOpenChange, branch }: EditBranchModalProps) {
  const createBranch = useCreateBranch()
  const updateBranch = useUpdateBranch()
  const isAddMode = !branch?.id

  // Determine which schema to use
  const schema = isAddMode ? createBranchSchema : updateBranchSchema

  // Initialize form with React Hook Form + Zod
  const form = useForm<BranchFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: branch?.name || "",
      location: branch?.location || "",
      status: (branch?.status as any) || "active",
      capacity: 0,
      revenue: 0,
      activeUsers: branch?.users || 0,
    },
  })

  // Handle form submission
  const onSubmit = (data: BranchFormData) => {
    const mutation = isAddMode ? createBranch : updateBranch

    const payload = isAddMode
      ? data
      : { ...data, id: parseInt(branch!.id!) }

    mutation.mutate(payload as any, {
      onSuccess: () => {
        onOpenChange(false)
        form.reset()
      },
      onError: (error) => {
        form.setError("root", {
          message: error instanceof Error ? error.message : "Failed to save branch"
        })
      }
    })
  }

  const isSubmitting = createBranch.isPending || updateBranch.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isAddMode ? "Add New Branch" : "Edit Branch"}</DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="form-field-spacing">
            {/* Branch Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Branch Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter branch name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Location */}
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter location" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Root Error Message */}
            {form.formState.errors.root && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{form.formState.errors.root.message}</p>
              </div>
            )}

            {/* Footer Buttons */}
            <DialogFooter className="modal-footer-spacing">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isAddMode ? "Create Branch" : "Update Branch"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}

