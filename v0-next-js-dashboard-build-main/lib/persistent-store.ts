// Persistent store that survives Next.js hot reloads
// Uses a global variable that persists across module reloads

interface StoreData {
  users: Map<string, any>
  branches: Map<string, any>
  invoices: Map<string, any>
  payments: Map<string, any>
}

// Use global to persist across hot reloads in development
declare global {
  var __persistentStore: StoreData | undefined
}

// Initialize or get existing store
function initializeStore(): StoreData {
  if (global.__persistentStore) {
    console.log('✅ Reusing existing persistent store')
    return global.__persistentStore
  }

  console.log('🆕 Creating new persistent store')
  
  const store: StoreData = {
    users: new Map(),
    branches: new Map(),
    invoices: new Map(),
    payments: new Map(),
  }

  // Initialize with sample data
  initializeSampleData(store)

  // Save to global
  global.__persistentStore = store

  return store
}

function initializeSampleData(store: StoreData) {
  // Sample users
  store.users.set("demo-user", {
    id: "demo-user",
    name: "Demo User",
    email: "demo@example.com",
    role: "admin",
    status: "active",
    branchId: null,
    branchName: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })

  store.users.set("admin-user", {
    id: "admin-user",
    name: "Admin User",
    email: "admin@garage360.com",
    role: "admin",
    status: "active",
    branchId: null,
    branchName: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })

  store.users.set("test-user", {
    id: "test-user",
    name: "Test User",
    email: "test@example.com",
    role: "user",
    status: "active",
    branchId: null,
    branchName: "Dubai Marina",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  })
}

// Get the persistent store
export const persistentStore = initializeStore()

// Export individual stores for convenience
export const inMemoryUsers = persistentStore.users
export const inMemoryBranches = persistentStore.branches
export const inMemoryInvoices = persistentStore.invoices
export const inMemoryPayments = persistentStore.payments

// Helper to get all users as array
export function getAllUsers() {
  return Array.from(inMemoryUsers.values())
}

// Helper to get user by id
export function getUserById(id: string) {
  return inMemoryUsers.get(id)
}

// Helper to add/update user
export function setUser(id: string, user: any) {
  inMemoryUsers.set(id, user)
  console.log(`✅ User ${id} saved to persistent store. Total users: ${inMemoryUsers.size}`)
}

// Helper to delete user
export function deleteUser(id: string) {
  const deleted = inMemoryUsers.delete(id)
  console.log(`${deleted ? '✅' : '❌'} User ${id} ${deleted ? 'deleted' : 'not found'}. Total users: ${inMemoryUsers.size}`)
  return deleted
}

// Debug: Log current store size
export function logStoreStats() {
  console.log('📊 Persistent Store Stats:', {
    users: inMemoryUsers.size,
    branches: inMemoryBranches.size,
    invoices: inMemoryInvoices.size,
    payments: inMemoryPayments.size,
  })
}

