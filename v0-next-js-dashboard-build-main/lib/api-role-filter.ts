import { AuthenticatedUser } from './api-auth-middleware'

/**
 * Role-based data filtering utilities
 * Admin: Gets all data (no filters)
 * Client: Gets only their own data (filtered by user_id/branch_id)
 */

export interface FilterOptions {
  userId?: number
  branchId?: number
  role: string
}

/**
 * Apply role-based filters to SQL WHERE clause
 * Admin: No filters added
 * Client: Filters by user_id or branch_id
 */
export function applyRoleFilters(
  user: AuthenticatedUser,
  baseConditions: string[] = [],
  params: any[] = []
): { conditions: string[]; params: any[] } {
  const conditions = [...baseConditions]
  const newParams = [...params]

  // Admin can see everything - no additional filters
  if (user.role === 'admin') {
    return { conditions, params: newParams }
  }

  // Client can only see their own data
  if (user.role === 'client') {
    // Add user_id filter
    conditions.push(`user_id = $${newParams.length + 1}`)
    newParams.push(user.id)
  }

  return { conditions, params: newParams }
}

/**
 * Apply branch-based filters
 * Admin: Can see all branches
 * Client: Can only see their assigned branch
 */
export function applyBranchFilters(
  user: AuthenticatedUser,
  baseConditions: string[] = [],
  params: any[] = []
): { conditions: string[]; params: any[] } {
  const conditions = [...baseConditions]
  const newParams = [...params]

  // Admin can see all branches
  if (user.role === 'admin') {
    return { conditions, params: newParams }
  }

  // Client can only see their branch
  if (user.role === 'client' && user.branchId) {
    conditions.push(`branch_id = $${newParams.length + 1}`)
    newParams.push(user.branchId)
  }

  return { conditions, params: newParams }
}

/**
 * Check if user can access a specific resource
 * Admin: Can access any resource
 * Client: Can only access their own resources
 */
export function canAccessResource(
  user: AuthenticatedUser,
  resourceUserId?: number,
  resourceBranchId?: number
): boolean {
  // Admin can access everything
  if (user.role === 'admin') {
    return true
  }

  // Client can only access their own resources
  if (user.role === 'client') {
    // Check user ownership
    if (resourceUserId && resourceUserId === user.id) {
      return true
    }

    // Check branch ownership
    if (resourceBranchId && user.branchId && resourceBranchId === user.branchId) {
      return true
    }

    return false
  }

  return false
}

/**
 * Get user name filter for invoices
 * Admin: No filter
 * Client: Filter by their name
 */
export async function getUserNameForInvoices(
  user: AuthenticatedUser,
  query: any
): Promise<string | null> {
  // Admin can see all invoices
  if (user.role === 'admin') {
    return null
  }

  // Client can only see their invoices
  if (user.role === 'client') {
    try {
      const result = await query('SELECT name FROM users WHERE id = $1', [user.id])
      return result.rows[0]?.name || null
    } catch (error) {
      console.error('Error fetching user name:', error)
      return null
    }
  }

  return null
}

/**
 * Build SQL WHERE clause from conditions
 */
export function buildWhereClause(conditions: string[]): string {
  if (conditions.length === 0) {
    return ''
  }
  return ` WHERE ${conditions.join(' AND ')}`
}

/**
 * Apply pagination
 */
export function applyPagination(
  sqlQuery: string,
  limit: number = 50,
  offset: number = 0
): string {
  return `${sqlQuery} LIMIT ${limit} OFFSET ${offset}`
}

/**
 * Filter response data based on role
 * Admin: Returns all data
 * Client: Filters data to user's own records
 */
export function filterResponseData<T extends { userId?: number; user_id?: number }>(
  user: AuthenticatedUser,
  data: T[]
): T[] {
  // Admin gets all data
  if (user.role === 'admin') {
    return data
  }

  // Client gets only their data
  if (user.role === 'client') {
    return data.filter(item => {
      const itemUserId = item.userId || item.user_id
      return itemUserId === user.id
    })
  }

  return data
}

/**
 * Validate ownership before mutation (create/update/delete)
 * Admin: Can mutate any resource
 * Client: Can only mutate their own resources
 */
export function validateOwnership(
  user: AuthenticatedUser,
  resourceUserId?: number,
  operation: 'create' | 'update' | 'delete' = 'update'
): { allowed: boolean; reason?: string } {
  // Admin can do anything
  if (user.role === 'admin') {
    return { allowed: true }
  }

  // Client can only modify their own resources
  if (user.role === 'client') {
    // For create operations, client creates for themselves
    if (operation === 'create') {
      return { allowed: true }
    }

    // For update/delete, must own the resource
    if (resourceUserId && resourceUserId === user.id) {
      return { allowed: true }
    }

    return { 
      allowed: false, 
      reason: 'You can only modify your own resources' 
    }
  }

  return { allowed: false, reason: 'Invalid user role' }
}

/**
 * Get role-based query options
 */
export function getRoleQueryOptions(user: AuthenticatedUser): {
  includeGlobalStats: boolean
  includeAllUsers: boolean
  includeAllBranches: boolean
  filterByUser: boolean
  filterByBranch: boolean
} {
  if (user.role === 'admin') {
    return {
      includeGlobalStats: true,
      includeAllUsers: true,
      includeAllBranches: true,
      filterByUser: false,
      filterByBranch: false
    }
  }

  // Client role
  return {
    includeGlobalStats: false,
    includeAllUsers: false,
    includeAllBranches: false,
    filterByUser: true,
    filterByBranch: true
  }
}

