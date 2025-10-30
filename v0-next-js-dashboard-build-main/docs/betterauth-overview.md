# BetterAuth Overview

## Why BetterAuth?

### vs NextAuth
- ✅ Simpler configuration
- ✅ Better TypeScript support
- ✅ Smaller bundle size
- ✅ Easier to customize

### vs Custom JWT
- ✅ Built-in security features
- ✅ OAuth support out of the box
- ✅ No maintenance burden
- ✅ Password reset, email verification included

---

## OAuth Support

### Adding Google Login

```typescript
// lib/better-auth.ts
import { googleProvider } from "better-auth/providers/google"

export const auth = betterAuth({
  providers: {
    google: googleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  },
})
```

### Supported Providers
Google • GitHub • Facebook • Twitter • Discord • LinkedIn • Microsoft • Apple

---

## License

**MIT License** - FREE ✅
- ✅ Commercial use allowed
- ✅ Unlimited users
- ✅ Can modify & distribute
- ❌ No restrictions

---

## Comparison Table

| Feature | Custom JWT | NextAuth | BetterAuth |
|---------|-----------|----------|------------|
| Setup | 🔴 Complex | 🟡 Medium | 🟢 Easy |
| TypeScript | 🟡 Manual | 🟡 Good | 🟢 Excellent |
| Bundle Size | 🟢 Small | 🔴 Large | 🟢 Small |
| OAuth | ❌ Manual | ✅ Built-in | ✅ Built-in |
| Customization | 🟢 Full | 🟡 Limited | 🟢 Flexible |
| Maintenance | 🔴 High | 🟢 Low | 🟢 Low |

---

## Session Management

### How It Works
```
Login → JWT in httpOnly cookie → Auto-sent with requests → Server verifies
```

### Session Token
```typescript
{
  userId: number
  email: string
  role: 'admin' | 'client'
  exp: timestamp
}
```

### Cookie Properties
- **Name**: `better-auth.session_token`
- **httpOnly**: Prevents XSS
- **secure**: HTTPS only
- **Duration**: 7 days

### Implementation Pattern

**API Routes:**
```typescript
export async function GET(request: NextRequest) {
  return withAuth(request, handler) // Auto-verifies session
}
```

**Frontend:**
```typescript
fetch('/api/endpoint', {
  credentials: 'include' // Send session cookie
})
```

---

## Security Features

✅ httpOnly cookies (XSS protection)  
✅ Secure flag (HTTPS only)  
✅ SameSite (CSRF protection)  
✅ JWT signature verification  
✅ Auto-expiration  
✅ Server-side role checks  

---

## Quick Troubleshooting

**Session not persisting?**
→ Add `credentials: 'include'` to fetch

**401 Unauthorized?**
→ Check cookie is being sent in DevTools

**Role check failing?**
→ Verify role on server, not client

---

**Status**: ✅ Production Ready • MIT Licensed • Zero Cost
