"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, MapPin, Users, MoreVertical, ChevronRight, Settings } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface Branch {
  id: number
  name: string
  location: string
  type: string
  isFree: boolean
  users: number
  status: string
  bands: string[]
  additionalUsers?: string
  price: string | null
  billing: string | null
  discount?: boolean
}

interface BranchWithUsers extends Omit<Branch, 'users'> {
  users: { name: string; email: string; role: string }[]
}

interface BranchCardProps {
  branch: Branch
  onEdit: (branch: Branch) => void
  onViewDetails: (branch: BranchWithUsers) => void
  onDelete?: (branch: Branch) => void
}

export function BranchCard({ branch, onEdit, onViewDetails, onDelete }: BranchCardProps) {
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

  const branchWithUsers = {
    ...branch,
    users: generateUserData(branch.users),
  }

  return (
    <Card className="group hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 hover:-translate-y-2 hover:border-primary/30 animate-in fade-in zoom-in-95 duration-500">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm">
              <Building2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">{branch.type}</div>
              {branch.isFree && (
                <Badge variant="secondary" className="text-xs bg-primary/10 text-primary">
                  FREE
                </Badge>
              )}
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(branch)}>Edit</DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("[v0] Deactivate branch:", branch.name)}>
                Deactivate
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDelete?.(branch)}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-base mb-1">{branch.name}</h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />
            <span>{branch.location}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span>{branch.users} users</span>
          <Badge variant="secondary" className="ml-auto bg-primary/10 text-primary text-xs">
            {branch.status}
          </Badge>
        </div>

        {branch.bands.length > 0 ? (
          <div>
            <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Settings className="w-3 h-3" />
              Selected Bands
            </div>
            <div className="flex flex-wrap gap-1">
              {branch.bands.map((band) => (
                <Badge key={band} variant="outline" className="text-xs">
                  {band}
                </Badge>
              ))}
            </div>
            {branch.additionalUsers && (
              <div className="text-lg text-muted-foreground mt-2">{branch.additionalUsers}</div>
            )}
          </div>
        ) : (
          <div className="py-4 text-center">
            <Settings className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-lg text-muted-foreground">No band configuration</p>
          </div>
        )}

        {branch.price && (
          <div className={`p-3 rounded-lg ${branch.discount ? "bg-primary/5" : "bg-muted"}`}>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold">{branch.price}</span>
            </div>
            <div className="text-lg text-muted-foreground mt-0.5">
              {branch.billing}
              {branch.discount && (
                <span className="text-primary ml-1 font-medium">Annual subscription with discount</span>
              )}
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          className="w-full justify-between group/btn transition-all duration-300 hover:bg-primary/5 hover:text-primary"
          size="sm"
          onClick={() => onViewDetails(branchWithUsers)}
        >
          View Details
          <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-300" />
        </Button>
      </CardContent>
    </Card>
  )
}
