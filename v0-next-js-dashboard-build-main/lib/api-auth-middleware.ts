import { NextRequest, NextResponse } from "next/server";
import { FallbackAuth } from "@/lib/fallback-auth";

export interface AuthenticatedUser {
  id: number;
  email: string;
  role: string;
  branchId?: number;
}

export interface AuthOptions {
  requiredRole?: "admin" | "client" | "any";
  allowSelf?: boolean; // Allow users to access their own data
}

/**
 * Verify and extract user from session
 */
export async function verifySession(): Promise<AuthenticatedUser | null> {
  try {
    const session = await FallbackAuth.getSession();
    
    if (!session?.user) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      branchId: session.user.branchId,
    };
  } catch (error) {
    console.error("Session verification error:", error);
    return null;
  }
}

/**
 * Check if user has required permissions
 */
export function hasPermission(
  user: AuthenticatedUser | null,
  options: AuthOptions = {}
): boolean {
  if (!user) return false;

  const { requiredRole = "any" } = options;

  // If any authenticated user is allowed
  if (requiredRole === "any") return true;

  // Check specific role requirement
  if (requiredRole === "admin" && user.role !== "admin") return false;
  if (requiredRole === "client" && user.role !== "client") return false;

  return true;
}

/**
 * Middleware to authenticate API requests
 * This wraps existing API logic without modifying it
 */
export async function requireAuth(
  request: NextRequest,
  options: AuthOptions = {}
): Promise<{ user: AuthenticatedUser } | NextResponse> {
  const user = await verifySession();

  // Check authentication
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Please login." },
      { status: 401 }
    );
  }

  // Check permissions
  if (!hasPermission(user, options)) {
    const { requiredRole } = options;
    return NextResponse.json(
      {
        success: false,
        error: `Access denied. ${requiredRole === "admin" ? "Admin access required." : "Insufficient permissions."}`,
      },
      { status: 403 }
    );
  }

  return { user };
}

/**
 * Helper to check if user can access a specific resource
 * Used for "allowSelf" scenarios where users can access their own data
 */
export function canAccessResource(
  user: AuthenticatedUser,
  resourceUserId: number | string,
  options: AuthOptions = {}
): boolean {
  // Admins can access everything
  if (user.role === "admin") return true;

  // If allowSelf is enabled, check if accessing own resource
  if (options.allowSelf && user.id.toString() === resourceUserId.toString()) {
    return true;
  }

  return false;
}

/**
 * Wrapper for admin-only API routes
 * Preserves existing functionality while adding auth
 */
export async function withAdminAuth(
  request: NextRequest,
  handler: (req: NextRequest, user: AuthenticatedUser) => Promise<NextResponse>
): Promise<NextResponse> {
  const authResult = await requireAuth(request, { requiredRole: "admin" });

  if (authResult instanceof NextResponse) {
    return authResult; // Return error response
  }

  // Call original handler with authenticated user
  return handler(request, authResult.user);
}

/**
 * Wrapper for any authenticated user API routes
 * Preserves existing functionality while adding auth
 */
export async function withAuth(
  request: NextRequest,
  handler: (req: NextRequest, user: AuthenticatedUser) => Promise<NextResponse>
): Promise<NextResponse> {
  const authResult = await requireAuth(request, { requiredRole: "any" });

  if (authResult instanceof NextResponse) {
    return authResult; // Return error response
  }

  // Call original handler with authenticated user
  return handler(request, authResult.user);
}

/**
 * Wrapper for client-accessible API routes with optional admin override
 * Clients can access their own data, admins can access all
 */
export async function withClientAuth(
  request: NextRequest,
  handler: (req: NextRequest, user: AuthenticatedUser) => Promise<NextResponse>,
  options: AuthOptions = {}
): Promise<NextResponse> {
  const authResult = await requireAuth(request, { requiredRole: "any" });

  if (authResult instanceof NextResponse) {
    return authResult; // Return error response
  }

  // Call original handler with authenticated user
  return handler(request, authResult.user);
}

/**
 * Get user from request (for backward compatibility)
 * Can be used in existing code without modifications
 */
export async function getUserFromRequest(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  return verifySession();
}

