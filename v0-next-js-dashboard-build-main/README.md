# 🚗 Garage Payment Manager

A comprehensive garage payment management system built with Next.js 15, TypeScript, and PostgreSQL.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your PostgreSQL credentials

# 3. Initialize database
npm run db:seed

# 4. Start development server
npm run dev
```

Visit: **http://localhost:3000**

---

## 👥 Login Credentials

### Admin Dashboard
- **URL**: http://localhost:3000/admin/login
- **Email**: admin@garage360.com
- **Password**: admin123

### Client Dashboard
- **URL**: http://localhost:3000/client/login
- **Email**: client@garage360.com
- **Password**: client123

---

## 📚 Documentation

📖 **[Full Documentation](PROJECT_README.md)** - Complete setup, features, and usage guide

### Additional Guides
- [Production Login System](PRODUCTION_READY_LOGIN.md) - Authentication details
- [Database Setup](DATABASE_SEEDING_GUIDE.md) - How to seed and manage data
- [Database Summary](CLEAN_DATABASE_SUMMARY.md) - Current data overview
- [Testing Guide](TEST_GUIDE.md) - How to test the system
- [Troubleshooting](TROUBLESHOOTING_GUIDE.md) - Common issues and solutions

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Next.js API Routes, PostgreSQL
- **Authentication**: JWT-based session management
- **Charts**: Recharts
- **Date Handling**: date-fns
- **State Management**: React Query (@tanstack/react-query)

---

## 📱 Features

### Admin Dashboard
✅ System statistics and analytics  
✅ User management  
✅ Branch management  
✅ Invoice management with date filtering  
✅ Payment history and audit trail  
✅ Reports and analytics  

### Client Dashboard
✅ Personal dashboard with statistics  
✅ View invoices with filtering  
✅ Payment history  
✅ Retry failed payments  
✅ Account and subscription details  
✅ Personal reports  

---

## 📊 Database

**Current Data** (Clean & Minimal):
- **5 Users** (1 admin, 4 clients)
- **57 Payments**
- **19 Invoices**
- **25 Branches**

### Database Commands
```bash
npm run db:seed          # Seed with sample data
npm run db:check         # Check data counts
npm run db:verify        # Verify connections
```

---

## 🎯 Project Status

✅ **Production Ready**

- Role-based authentication (Admin/Client)
- Secure API routes with JWT authentication
- PostgreSQL integration
- Responsive design (mobile + desktop)
- Date range filtering
- AED currency formatting
- Type-safe TypeScript codebase
- Comprehensive error handling

---

## 📝 License

Proprietary - All rights reserved

---

**Last Updated**: October 23, 2025  
**Version**: 1.0.0

---

For detailed documentation, see **[PROJECT_README.md](PROJECT_README.md)**
