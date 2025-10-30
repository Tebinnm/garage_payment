"use client"

import { useEffect, useState } from "react"
import { useForm, FormProvider } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form"
import { useCreateUser, useUpdateUser } from "@/lib/hooks/use-users"
import { createUserSchema, updateUserSchema, type UserFormData } from "@/lib/validations/user.schema"
import { Loader2 } from "lucide-react"

interface User {
  id: string
  name: string
  email: string
  role: string
  status: string
  branchName?: string
  createdAt: string
}

interface Branch {
  id: string
  name: string
}

interface EditUserModalProps {
  user: User | null
  onClose: () => void
  onUserUpdated: (user: User) => void
  isAddMode?: boolean
}

export function EditUserModalZod({ user, onClose, onUserUpdated, isAddMode = false }: EditUserModalProps) {
  const [branches, setBranches] = useState<Branch[]>([])
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  // Determine which schema to use
  const schema = isAddMode ? createUserSchema : updateUserSchema

  // Initialize form with React Hook Form + Zod
  const form = useForm<UserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      role: (user?.role as any) || "user",
      status: (user?.status as any) || "active",
      branchId: undefined,
      password: "",
    },
  })

  // Fetch branches for dropdown
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const response = await fetch('/api/branches')
        const data = await response.json()
        if (data.success) {
          setBranches(data.data.map((b: any) => ({ id: b.id.toString(), name: b.name })))
        }
      } catch (err) {
        console.error('Error fetching branches:', err)
      }
    }
    fetchBranches()
  }, [])

  // Handle form submission
  const onSubmit = (data: UserFormData) => {
    const mutation = isAddMode ? createUser : updateUser

    // Remove empty password for updates
    const payload = {
      ...data,
      ...(isAddMode ? {} : { id: user!.id }),
      ...(data.password === "" ? { password: undefined } : {}),
    }

    mutation.mutate(payload as any, {
      onSuccess: (result) => {
        onUserUpdated(result)
        form.reset()
      },
      onError: (error) => {
        form.setError("root", {
          message: error instanceof Error ? error.message : "Failed to save user"
        })
      }
    })
  }

  const isSubmitting = createUser.isPending || updateUser.isPending

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isAddMode ? "Add New User" : "Edit User"}
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="form-field-spacing">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter full name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="Enter email address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{isAddMode ? "Password" : "New Password (Optional)"}</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder={isAddMode ? "Enter password" : "Leave blank to keep current"}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {isAddMode
                      ? "Must be at least 8 characters with uppercase, lowercase, and number"
                      : "Leave blank to keep the current password"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Role */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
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

            {/* Branch */}
            <FormField
              control={form.control}
              name="branchId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Branch (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a branch" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">No Branch</SelectItem>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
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
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isAddMode ? "Create User" : "Update User"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}

