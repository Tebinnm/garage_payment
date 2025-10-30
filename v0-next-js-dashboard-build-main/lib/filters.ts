// Professional filtering, sorting, and search utilities

export type SortDirection = 'asc' | 'desc'

export interface FilterState {
  search: string
  status?: string
  role?: string
  branch?: string
  sortBy?: string
  sortDirection?: SortDirection
}

// Generic search function
export function searchItems<T>(
  items: T[],
  searchTerm: string,
  searchFields: (keyof T)[]
): T[] {
  if (!searchTerm.trim()) return items

  const lowerSearch = searchTerm.toLowerCase().trim()
  
  return items.filter((item) =>
    searchFields.some((field) => {
      const value = item[field]
      if (value === null || value === undefined) return false
      return String(value).toLowerCase().includes(lowerSearch)
    })
  )
}

// Generic filter function
export function filterItems<T>(
  items: T[],
  filters: Record<string, any>
): T[] {
  return items.filter((item) => {
    return Object.entries(filters).every(([key, value]) => {
      // Skip empty filters
      if (!value || value === 'all' || value === 'all-status' || value === 'all-types' || value === 'all-roles' || value === 'all-branches') {
        return true
      }
      
      // Handle nested properties (e.g., 'user.role')
      const itemValue = key.split('.').reduce((obj: any, k) => obj?.[k], item)
      
      // Case-insensitive comparison
      return String(itemValue).toLowerCase() === String(value).toLowerCase()
    })
  })
}

// Generic sort function
export function sortItems<T>(
  items: T[],
  sortBy: keyof T | string,
  direction: SortDirection = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    // Handle nested properties
    const aValue = sortBy.split('.').reduce((obj: any, k) => obj?.[k], a)
    const bValue = sortBy.split('.').reduce((obj: any, k) => obj?.[k], b)

    // Handle null/undefined
    if (aValue === null || aValue === undefined) return 1
    if (bValue === null || bValue === undefined) return -1

    // Handle dates
    if (aValue instanceof Date && bValue instanceof Date) {
      return direction === 'asc' 
        ? aValue.getTime() - bValue.getTime()
        : bValue.getTime() - aValue.getTime()
    }

    // Handle date strings
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      const aDate = new Date(aValue)
      const bDate = new Date(bValue)
      if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime())) {
        return direction === 'asc'
          ? aDate.getTime() - bDate.getTime()
          : bDate.getTime() - aDate.getTime()
      }
    }

    // Handle numbers
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return direction === 'asc' ? aValue - bValue : bValue - aValue
    }

    // Handle strings
    const aStr = String(aValue).toLowerCase()
    const bStr = String(bValue).toLowerCase()
    
    if (direction === 'asc') {
      return aStr.localeCompare(bStr)
    } else {
      return bStr.localeCompare(aStr)
    }
  })
}

// Combined filter, search, and sort
export function processItems<T>(
  items: T[],
  options: {
    search?: string
    searchFields?: (keyof T)[]
    filters?: Record<string, any>
    sortBy?: keyof T | string
    sortDirection?: SortDirection
  }
): T[] {
  let result = items

  // Apply search
  if (options.search && options.searchFields) {
    result = searchItems(result, options.search, options.searchFields)
  }

  // Apply filters
  if (options.filters) {
    result = filterItems(result, options.filters)
  }

  // Apply sorting
  if (options.sortBy) {
    result = sortItems(result, options.sortBy, options.sortDirection)
  }

  return result
}

// Debounce function for search input
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(later, wait)
  }
}

