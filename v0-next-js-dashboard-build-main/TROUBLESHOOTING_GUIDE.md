# 🔧 Troubleshooting Guide - "Site Can't Be Reached"

## Quick Fix Steps

### Step 1: Navigate to Project Directory
```bash
cd "d:\.UI Dev\Garage payment manager using nextjs\v0-next-js-dashboard-build-main"
```

### Step 2: Check if Dependencies are Installed
```bash
# Check if node_modules exists
dir node_modules

# If not found, install dependencies
npm install
```

### Step 3: Create Environment File
Create `.env.local` file in the project root:

```env
# Database (PostgreSQL)
DATABASE_URL="postgresql://postgres:password@localhost:5432/garage_payment_manager"

# Authentication Secrets
NEXTAUTH_SECRET="your-secret-key-change-in-production-min-32-characters"
BETTER_AUTH_SECRET="another-secret-key-change-in-production-min-32-characters"

# Application URLs
NEXTAUTH_URL="http://localhost:3000"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Node Environment
NODE_ENV="development"
```

### Step 4: Start Development Server
```bash
npm run dev
```

Expected output:
```
> my-v0-project@0.1.0 dev
> next dev

   ▲ Next.js 15.2.4
   - Local:        http://localhost:3000
   - Environments: .env.local

 ✓ Ready in 2.3s
```

### Step 5: Open Browser
Go to: http://localhost:3000

---

## Common Issues & Solutions

### Issue 1: Dependencies Not Installed

**Error:**
```
'next' is not recognized as an internal or external command
```

**Solution:**
```bash
npm install
```

### Issue 2: Port Already in Use

**Error:**
```
Port 3000 is already in use
```

**Solution Option A - Kill Process:**
```powershell
# Find process using port 3000
netstat -ano | findstr :3000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

**Solution Option B - Use Different Port:**
```bash
# Start on port 3001 instead
npx next dev -p 3001
```

Then open: http://localhost:3001

### Issue 3: Database Connection Error

**Error:**
```
Database connection failed
ECONNREFUSED
```

**Solution:**

**Option A - Continue Without Database (Demo Mode):**
The app has fallback data and will work without PostgreSQL.
Just ignore database warnings.

**Option B - Set Up PostgreSQL:**
```bash
# 1. Install PostgreSQL
# Download from: https://www.postgresql.org/download/windows/

# 2. Create database
psql -U postgres
CREATE DATABASE garage_payment_manager;
\q

# 3. Update DATABASE_URL in .env.local with your credentials
```

### Issue 4: Node Version Issues

**Error:**
```
The engine "node" is incompatible
```

**Solution:**
```bash
# Check your Node version
node --version

# Required: Node.js 18 or higher
# Download latest LTS from: https://nodejs.org/
```

### Issue 5: TypeScript Errors on Build

**Error:**
```
Type error: Cannot find module
```

**Solution:**
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

### Issue 6: Module Resolution Errors

**Error:**
```
Module not found: Can't resolve '@/components/...'
```

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
rm package-lock.json
npm install
```

### Issue 7: Permission Denied

**Error:**
```
EACCES: permission denied
```

**Solution (Run as Administrator):**
```powershell
# Open PowerShell as Administrator
# Then run:
cd "d:\.UI Dev\Garage payment manager using nextjs\v0-next-js-dashboard-build-main"
npm run dev
```

---

## Full Setup from Scratch

If nothing else works, start fresh:

### 1. Clean Installation
```bash
# Navigate to project
cd "d:\.UI Dev\Garage payment manager using nextjs\v0-next-js-dashboard-build-main"

# Remove old files
rm -rf node_modules
rm -rf .next
rm package-lock.json

# Fresh install
npm install
```

### 2. Create Environment File
Create `.env.local` with the content shown in Step 3 above.

### 3. Start Server
```bash
npm run dev
```

### 4. Test in Browser
Open: http://localhost:3000/login

---

## Verification Checklist

Before running, verify:

- [ ] Node.js 18+ installed (`node --version`)
- [ ] In correct directory (`pwd` shows project path)
- [ ] `node_modules` folder exists
- [ ] `.env.local` file exists
- [ ] Port 3000 is free
- [ ] No other dev servers running

---

## Quick Test Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# Check if in correct directory
pwd

# List files (should see package.json)
ls

# Check if node_modules exists
dir node_modules

# Check if .env.local exists
type .env.local
```

---

## Database Setup (Optional)

The app works in demo mode without a database, but for full functionality:

### Quick Database Setup

```bash
# 1. Ensure PostgreSQL is running

# 2. Run database migration (in project directory)
npm run db:migrate-roles
```

If you get database errors, the app will still work with in-memory fallback data.

---

## Browser Issues

### Clear Browser Cache
```
Chrome/Edge: Ctrl + Shift + Delete
Select "Cached images and files"
Click "Clear data"
```

### Try Incognito/Private Mode
```
Chrome: Ctrl + Shift + N
Edge: Ctrl + Shift + P
```

### Try Different Browser
- Chrome
- Edge
- Firefox

---

## Success Indicators

When server is running correctly, you should see:

```bash
✓ Ready in 2.3s
○ Compiling / ...
✓ Compiled / in 500ms
```

And in browser:
- Login page appears
- No console errors
- Can click "Admin Demo" or "Client Demo"

---

## Still Not Working?

### Get Detailed Error Info

1. **Check Terminal Output:**
   - Look for red error messages
   - Note the exact error text

2. **Check Browser Console:**
   - Press F12 in browser
   - Go to Console tab
   - Look for errors (red text)

3. **Check Network Tab:**
   - F12 → Network tab
   - Try loading page
   - Look for failed requests (red)

### Common Error Messages

**"Cannot find module"**
→ Run `npm install`

**"Port in use"**
→ Kill process or use different port

**"Database error"**
→ Update .env.local or continue in demo mode

**"Authentication failed"**
→ Check NEXTAUTH_SECRET in .env.local

---

## Emergency Fallback

If NOTHING works:

### Use Sample .env.local
Create `.env.local` with minimal config:

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/db"
NEXTAUTH_SECRET="emergency-secret-key-for-development-only-min-32-chars"
BETTER_AUTH_SECRET="emergency-better-auth-secret-key-for-dev-only-32"
NODE_ENV="development"
```

### Start with No Database
```bash
npm run dev
```

The app has fallback data and will work without PostgreSQL!

---

## Contact Checklist

If you need help, provide:

1. ✅ Node version (`node --version`)
2. ✅ Operating System (Windows/Mac/Linux)
3. ✅ Exact error message
4. ✅ Terminal output (copy/paste)
5. ✅ Browser console errors
6. ✅ Steps you've already tried

---

## Quick Start (TL;DR)

```bash
# 1. Navigate
cd "d:\.UI Dev\Garage payment manager using nextjs\v0-next-js-dashboard-build-main"

# 2. Install (if needed)
npm install

# 3. Create .env.local (see Step 3 above)

# 4. Start
npm run dev

# 5. Open
http://localhost:3000/login

# 6. Test
Click "Admin Demo" or "Client Demo"
```

---

**Most Common Fix:** Just run `npm install` then `npm run dev`

**Good luck! 🚀**

