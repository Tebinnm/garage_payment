import { betterAuth } from "better-auth"

// BetterAuth configuration with SQLite for better compatibility
export const auth = betterAuth({
  database: {
    provider: "sqlite",
    url: "./auth.db"
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "client",
      },
      branchId: {
        type: "number",
        required: false,
      },
      name: {
        type: "string",
        required: true,
      },
    },
  },
  callbacks: {
    async signIn({ user }: { user: any }) {
      return true
    },
    async session({ session, user }: { session: any; user: any }) {
      return {
        ...session,
        user: {
          ...session.user,
          role: user.role,
          branchId: user.branchId,
          name: user.name,
        },
      }
    },
  },
  plugins: [],
})

export type Session = typeof auth.$Infer.Session
export type User = typeof auth.$Infer.Session.user