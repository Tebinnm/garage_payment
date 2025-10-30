# 🚗 Garage Payment Manager - Next.js

A comprehensive garage payment management system built with Next.js 15, TypeScript, and PostgreSQL.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or pnpm

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Edit .env.local with your database credentials

# 3. Initialize database
npm run db:init

# 4. Seed sample data (optional)
npm run db:seed

# 5. Start development server
npm run dev
```

Visit: `http://localhost:3000`

---

## 👥 User Accounts

### Admin Access
```
Email: admin@garage360.com
Password: admin123
URL: http://localhost:3000/admin/login
```

### Client Access
```
Email: client@garage360.com
Password: client123
URL: http://localhost:3000/client/login

Additional test clients:
- ahmed.almansoori@example.com / client123
- sarah.johnson@example.com / client123
```

---

## 📊 Features

### Admin Dashboard (`/admin`)
- **Dashboard**: System-wide statistics and analytics
- **Users Management**: Create, edit, delete users
- **Branches**: Manage branch locations
- **Invoices**: View all invoices with filtering (date range, status)
- **Payment History**: Complete audit trail
- **Reports**: Revenue and payment reports
- **Settings**: System configuration

### Client Dashboard (`/client`)
- **Dashboard**: Personal statistics and overview
- **Invoices**: View personal invoices, filter by date/status
- **Payments**: Payment history with retry for failed payments
- **Account**: View subscription and band configuration
- **Reports**: Personal spending analytics

---

## 🗄️ Database

### Current Data
- **Users**: 5 (1 admin, 4 clients)
- **Payments**: 57
- **Invoices**: 19
- **Branches**: 25
- **Band Types**: 19

### Database Commands

```bash
# Seed database with sample data
npm run db:seed

# Check data counts
npm run db:check

# Verify API connections
npm run db:verify

# View current data summary
node scripts/final-verification.js
```

### Database Schema
Key tables: `users`, `branches`, `band_types`, `payments`, `invoices`, `payment_history`, `payment_audit_log`, `user_band_config`, `user_billing_config`

See: `lib/db-schema.sql`

---

## 🔐 Authentication

### System
- Role-based authentication (admin/client)
- Session-based with JWT tokens
- Secure password hashing (bcrypt)
- Protected API routes with middleware

### API Authentication
All API routes use `withAuth` middleware:
```typescript
export async function GET(request: NextRequest) {
  return withAuth(request, handler)
}
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn UI
- **State Management**: React Query (@tanstack/react-query)
- **Date Handling**: date-fns
- **Charts**: Recharts
- **Icons**: Lucide React

### Backend
- **Database**: PostgreSQL
- **ORM**: Raw SQL queries with `pg`
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **API**: Next.js Route Handlers

---

## 📁 Project Structure

```
v0-next-js-dashboard-build-main/
├── app/
│   ├── admin/              # Admin dashboard routes
│   ├── client/             # Client dashboard routes
│   ├── api/                # API routes
│   └── layout.tsx          # Root layout
├── components/
│   ├── dashboard/          # Dashboard components
│   ├── invoices/           # Invoice components
│   ├── ui/                 # Shadcn UI components
│   └── modals/             # Modal dialogs
├── lib/
│   ├── hooks/              # React Query hooks
│   ├── context/            # React Context providers
│   ├── db.ts               # Database connection
│   ├── auth.ts             # Authentication logic
│   └── validations/        # Input validation
├── scripts/                # Database & utility scripts
└── public/                 # Static assets
```

---

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start dev server

# Database
npm run db:seed          # Seed database
npm run db:check         # Check data counts
npm run db:verify        # Verify connections

# Build
npm run build            # Production build
npm run start            # Start production server
```

### Environment Variables

Required in `.env.local`:
```env
# Database (Production)
POSTGRES_URL="postgresql://..."
POSTGRES_USER="postgres"
POSTGRES_HOST="..."
POSTGRES_PASSWORD="..."
POSTGRES_DATABASE="..."

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

---

## 📱 Key Features

### Date Filtering
All major pages support date range filtering:
- Admin: Invoices, Reports, Payment History
- Client: Invoices, Payments, Reports

### Currency
- System uses **AED** (UAE Dirham)
- All amounts formatted with 2 decimal places
- Proper thousand separators

### Data Validation
- All amounts converted from strings to numbers
- Type-safe TypeScript interfaces
- Input validation on forms

### Responsive Design
- Mobile-first approach
- Optimized for all screen sizes
- Touch-friendly interfaces

---

## 🧪 Testing

### Test Credentials
See "User Accounts" section above

### Test Scenarios

**Admin:**
1. Login as admin
2. View dashboard statistics
3. Filter invoices by date range
4. Create/edit users
5. View payment history

**Client:**
1. Login as client
2. View personal invoices
3. Check payment history
4. Retry failed payments
5. Download invoices

---

## 🐛 Troubleshooting

### Common Issues

**Database Connection Failed:**
```bash
# Check PostgreSQL is running
# Verify .env.local credentials
# Test connection:
node scripts/test-connection.js
```

**No Data Showing:**
```bash
# Seed the database:
npm run db:seed

# Verify data:
npm run db:check
```

**Session Issues:**
- Clear browser cookies
- Check NEXTAUTH_SECRET is set
- Restart dev server

### Getting Help
Check `TROUBLESHOOTING_GUIDE.md` for detailed troubleshooting.

---

## 📖 Additional Documentation

- `PRODUCTION_READY_LOGIN.md` - Authentication system details
- `DATABASE_SEEDING_GUIDE.md` - How to seed database
- `CLEAN_DATABASE_SUMMARY.md` - Current database state
- `TEST_GUIDE.md` - Testing procedures
- `TROUBLESHOOTING_GUIDE.md` - Common issues & solutions

---

## 🎯 Production Ready

This system is production-ready with:
- ✅ Role-based authentication
- ✅ Secure API routes
- ✅ PostgreSQL integration
- ✅ Type-safe codebase
- ✅ Responsive UI
- ✅ Data validation
- ✅ Error handling
- ✅ Clean database
- ✅ Comprehensive testing

---

## 📝 License

Proprietary - All rights reserved

---

## 🤝 Support

For issues or questions, refer to the troubleshooting guide or check the additional documentation files.

---

**Last Updated**: October 23, 2025  
**Version**: 1.0.0  
**Status**: ✅ Production Ready

