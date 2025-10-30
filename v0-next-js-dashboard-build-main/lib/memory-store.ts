// Shared in-memory store for user data when database is not available
// This allows updates to persist during the session

export const inMemoryUsers = new Map<string, any>()

// Initialize with sample users
inMemoryUsers.set("demo-user", {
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

inMemoryUsers.set("admin-user", {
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

inMemoryUsers.set("test-user", {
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

