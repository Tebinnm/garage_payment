import { NextRequest, NextResponse } from "next/server"
import { compare } from "bcrypt"
import { sign, verify } from "jsonwebtoken"
import { cookies } from "next/headers"
import { query } from "@/lib/db"

// Fallback authentication system that works independently
export class FallbackAuth {
  private static secret = process.env.NEXTAUTH_SECRET || "fallback-secret-key"

  static async signIn(email: string, password: string) {
    try {
      // Check demo users first
      const demoUsers = [
        {
          id: 1,
          email: "admin@garage360.com",
          password: "admin123",
          name: "Admin User",
          role: "admin"
        },
        {
          id: 2,
          email: "client@garage360.com",
          password: "demo123",
          name: "Demo Client",
          role: "client"
        }
      ]

      const demoUser = demoUsers.find(
        user => user.email === email && user.password === password
      )

      if (demoUser) {
        return this.createSession(demoUser)
      }

      // Try database authentication
      try {
        const userQuery = `
          SELECT id, email, name, password_hash, role, branch_id, status 
          FROM users 
          WHERE email = $1 AND status = 'active'
        `
        const result = await query(userQuery, [email])
        
        if (result.rows.length === 0) {
          return { error: "Invalid credentials" }
        }

        const user = result.rows[0]
        
        // Verify password
        const isValidPassword = await compare(password, user.password_hash)
        
        if (!isValidPassword) {
          return { error: "Invalid credentials" }
        }

        return this.createSession({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          branchId: user.branch_id
        })
      } catch (dbError) {
        console.warn("Database not available, using demo users only:", dbError)
        return { error: "Service temporarily unavailable" }
      }
    } catch (error) {
      console.error("Sign in error:", error)
      return { error: "Authentication failed" }
    }
  }

  static async signUp(email: string, password: string, name: string) {
    try {
      // Check if user already exists
      const existingUser = await query(
        "SELECT id FROM users WHERE email = $1",
        [email]
      )

      if (existingUser.rows.length > 0) {
        return { error: "User with this email already exists" }
      }

      // Hash password
      const { hash } = await import("bcrypt")
      const hashedPassword = await hash(password, 12)

      // Create user
      const result = await query(
        `INSERT INTO users (email, name, password_hash, role, status) 
         VALUES ($1, $2, $3, $4, 'active') 
         RETURNING id, email, name, role, created_at`,
        [email, name, hashedPassword, 'client']
      )

      const user = result.rows[0]
      return this.createSession({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      })
    } catch (error) {
      console.error("Sign up error:", error)
      return { error: "Registration failed" }
    }
  }

  static async getSession() {
    try {
      const cookieStore = await cookies()
      const sessionToken = cookieStore.get("better-auth.session_token")?.value

      if (!sessionToken) {
        return { user: null, session: null }
      }

      const decoded = verify(sessionToken, this.secret) as {
        userId: number
        email: string
        role: string
        branchId?: number
        name: string
      }

      return {
        user: {
          id: decoded.userId,
          email: decoded.email,
          name: decoded.name,
          role: decoded.role,
          branchId: decoded.branchId,
        },
        session: {
          token: sessionToken,
        },
      }
    } catch (error) {
      console.error("Session verification error:", error)
      return { user: null, session: null }
    }
  }

  static async signOut() {
    try {
      const cookieStore = await cookies()
      cookieStore.delete("better-auth.session_token")
      return { success: true }
    } catch (error) {
      console.error("Sign out error:", error)
      return { error: "Sign out failed" }
    }
  }

  private static createSession(user: any) {
    const sessionToken = sign(
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchId: user.branchId,
        iat: Math.floor(Date.now() / 1000),
      },
      this.secret,
      { 
        expiresIn: "7d",
        issuer: "garage-payment-manager",
        audience: "garage-app-users",
      }
    )

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchId: user.branchId,
      },
      sessionToken
    }
  }
}

