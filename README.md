# 🏗️ ConstructSite - Frontend (TypeScript)

> **Construction Site Attendance and Payments Management System**
> A modern, type-safe Next.js 14 application with full TypeScript support

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Building for Production](#building-for-production)
- [Type Safety](#type-safety)
- [Code Quality](#code-quality)
- [Features](#features)
- [API Integration](#api-integration)
- [Troubleshooting](#troubleshooting)
- [Best Practices](#best-practices)
- [License](#license)

---

## 🎯 Overview

A comprehensive TypeScript-based frontend for managing construction site operations including:

- **Daily Attendance Tracking** - Record employee presence (full/half/absent) with OT hours
- **Employee Management** - CRUD operations for workers with photo uploads
- **Site Management** - Manage multiple construction sites
- **Payment Tracking** - Calculate and track daily payments
- **Detailed Reports** - Employee-specific and monthly summary reports (Excel/PDF)
- **User Management** - Role-based access (Admin/User)

---

## 💻 Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.1.0 | React framework with App Router |
| **React** | 18.2.0 | UI library |
| **TypeScript** | 5.3.0 | Type safety |
| **Tailwind CSS** | 3.4.1 | Utility-first styling |
| **Axios** | 1.6.7 | HTTP client |
| **React Hot Toast** | 2.4.1 | Toast notifications |

---

## 📁 Project Structure

```
new-frontend/
├── src/
│   ├── app/                        # Next.js 14 App Router pages
│   │   ├── layout.tsx              # Root layout (AuthProvider, Toaster)
│   │   ├── page.tsx                # Login page
│   │   └── dashboard/              # Protected routes
│   │       ├── layout.tsx          # Dashboard layout with Sidebar
│   │       ├── page.tsx            # Dashboard home
│   │       ├── attendance/page.tsx # Attendance entry
│   │       ├── employees/page.tsx  # Employee CRUD
│   │       ├── sites/page.tsx      # Site CRUD
│   │       ├── users/page.tsx      # User management
│   │       └── reports/
│   │           ├── employee/page.tsx   # Employee reports
│   │           └── monthly/page.tsx    # Monthly summary
│   │
│   ├── components/
│   │   ├── Modal.tsx               # Reusable modal component
│   │   └── Sidebar.tsx             # Navigation sidebar
│   │
│   ├── lib/
│   │   ├── api.ts                  # Typed Axios API client
│   │   ├── AuthContext.tsx         # Authentication context
│   │   └── utils.ts                # Utility functions
│   │
│   ├── styles/
│   │   └── globals.css             # Tailwind base + custom components
│   │
│   └── types/
│       └── index.ts                # TypeScript type definitions
│
├── public/                         # Static assets
├── .eslintrc.json                  # ESLint configuration
├── .gitignore                      # Git ignore rules
├── next.config.js                  # Next.js configuration
├── package.json                    # Dependencies & scripts
├── postcss.config.js               # PostCSS configuration
├── tailwind.config.js              # Tailwind theme & config
└── tsconfig.json                   # TypeScript configuration
```

---

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **npm** >= 9.x (comes with Node.js)
- **Backend API** running at `http://localhost:5000`

---

## 📦 Installation

1. **Navigate to the project directory:**

   ```bash
   cd new-frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

   This will install:
   - Production dependencies (Next.js, React, Axios, etc.)
   - Development dependencies (TypeScript, ESLint, Tailwind, etc.)

---

## 🔐 Environment Variables

### **No `.env` file needed for development!**

The frontend uses sensible defaults:

- **API Base URL**: Defaults to `http://localhost:5000`
- Matches the backend's default port

### Optional: Custom Backend URL

If your backend runs on a different URL, create a `.env.local` file:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:5000
```

> ⚠️ **Important:** Environment variables in Next.js must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

---

## 🚀 Development

### Start the development server:

```bash
npm run dev
```

The application will be available at:

- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000](http://localhost:5000) *(must be running separately)*

### Default Login Credentials

Check your backend database for user accounts or seed data.

### Development Features:

- ✅ Hot Module Replacement (HMR)
- ✅ Fast Refresh for React components
- ✅ TypeScript error reporting in console
- ✅ Automatic code splitting

---

## 🏗️ Building for Production

### 1. Create an optimized build:

```bash
npm run build
```

This will:
- Compile TypeScript to JavaScript
- Bundle and minify all assets
- Generate static pages where possible
- Run ESLint checks
- Optimize images and fonts

### 2. Start the production server:

```bash
npm run start
```

The production build will be served at `http://localhost:3000`.

### Build Output Example:

```
Route (app)                              Size     First Load JS
┌ ○ /                                    2.33 kB         113 kB
├ ○ /dashboard                           2.2 kB          108 kB
├ ○ /dashboard/attendance                2.87 kB         114 kB
└ ○ /dashboard/employees                 3.57 kB         115 kB
```

---

## 🛡️ Type Safety

### Run TypeScript type checking:

```bash
npm run type-check
```

This checks all `.ts` and `.tsx` files for type errors **without emitting files**.

### TypeScript Features:

- ✅ **Strict mode enabled** (`strict: true`)
- ✅ **Path aliases** (`@/*` → `src/*`)
- ✅ **Type definitions** for all data models
- ✅ **Typed API responses** with Axios
- ✅ **Component prop types**

---

## ✨ Code Quality

### Run ESLint:

```bash
npm run lint
```

### ESLint Rules:

- **Config**: `next/core-web-vitals`
- **Checks**: Code style, React best practices, accessibility
- **Auto-fix**: Run `npm run lint -- --fix` to auto-fix issues

### Current Warnings (Non-blocking):

- Using `<img>` instead of `<Image />` → Acceptable for base64 images
- Custom fonts in layout → Works correctly in App Router

---

## 🎨 Features

### 1. **Authentication**

- Cookie-based session authentication
- Auto-redirect on 401 (unauthorized)
- Protected routes via `AuthContext`

### 2. **Role-Based Access Control**

| Role | Permissions |
|------|-------------|
| **Admin** | Full access (Sites, Employees, Users, Attendance, Reports) |
| **User** | Limited access (Attendance, Reports) |

### 3. **Employee Management**

- Add/Edit/Delete employees
- Upload employee photos (max 200KB)
- Assign employees to multiple sites
- Track per-day salary

### 4. **Attendance Tracking**

- Daily attendance entry by site
- Attendance types: Full Day, Half Day, Absent
- Overtime (OT) hours tracking
- Auto-calculate payable amounts
- Real-time balance calculation

### 5. **Reporting**

- **Employee Report**: Individual attendance history with filters
- **Monthly Summary**: All employees aggregated by month
- **Export**: Download reports as Excel or PDF

### 6. **UI/UX**

- 🌑 Dark theme with orange/amber accents
- 📱 Fully responsive design
- 🎯 Toast notifications for all actions
- ⚡ Optimized bundle size
- 🎨 Custom Tailwind components

---

## 🔗 API Integration

### Base Configuration (`src/lib/api.ts`):

```typescript
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  withCredentials: true, // Send cookies
  headers: { 'Content-Type': 'application/json' },
});
```

### API Endpoints:

| Category | Endpoints |
|----------|-----------|
| **Auth** | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Sites** | `GET /api/sites`, `POST /api/sites`, `PUT /api/sites/:id`, `DELETE /api/sites/:id` |
| **Employees** | `GET /api/employees`, `POST /api/employees`, `PUT /api/employees/:id`, `DELETE /api/employees/:id` |
| **Attendance** | `GET /api/attendance`, `POST /api/attendance` |
| **Reports** | `GET /api/reports/employee`, `GET /api/reports/monthly` |
| **Users** | `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `DELETE /api/users/:id` |

### CORS Configuration (Backend Required):

The backend **must** have CORS enabled:

```typescript
// Backend (final-backend/src/app.ts)
app.use(cors({
  origin: 'http://localhost:3000',  // ✅ Frontend URL
  credentials: true,                 // ✅ Allow cookies
}));
```

**Verified**: Backend already has proper CORS setup in `.env`:

```bash
FRONTEND_URL=http://localhost:3000
```

---

## 🐛 Troubleshooting

### Issue: API requests fail with CORS errors

**Solution:**

1. Ensure backend is running at `http://localhost:5000`
2. Check backend CORS configuration allows `http://localhost:3000`
3. Verify `withCredentials: true` in both frontend and backend

### Issue: Session/cookie not persisting

**Solution:**

1. Check browser cookies for `connect.sid`
2. Ensure backend session cookie settings match:
   ```typescript
   cookie: {
     secure: false,     // true only in production with HTTPS
     httpOnly: true,
     sameSite: 'lax',
   }
   ```

### Issue: TypeScript errors during build

**Solution:**

```bash
npm run type-check  # Find type errors
npm run lint        # Check ESLint issues
```

### Issue: Module not found errors

**Solution:**

```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Best Practices

### 1. **Type Safety**

✅ **DO:**
```typescript
interface Employee {
  id: number;
  full_name: string;
  per_day_salary: number;
}

const employee: Employee = { ... };
```

❌ **DON'T:**
```typescript
const employee: any = { ... };  // Avoid 'any' type
```

### 2. **API Calls**

✅ **DO:**
```typescript
try {
  const res = await getEmployees();
  setEmployees(res.data);
} catch (e) {
  toast.error(extractError(e));
}
```

### 3. **State Management**

✅ **DO:**
```typescript
const [form, setForm] = useState<EmployeeFormData>(EMPTY_FORM);
```

### 4. **Component Organization**

- Keep components small and focused
- Extract reusable components to `src/components/`
- Use TypeScript interfaces for props

### 5. **Styling**

- Use Tailwind utility classes
- Leverage custom component classes (`.btn`, `.card`, `.form-input`)
- Follow the existing dark theme color scheme

---

## 📄 License

This project is proprietary. All rights reserved.

---

## 📞 Support

For issues or questions:

1. Check [Troubleshooting](#troubleshooting) section
2. Review TypeScript errors: `npm run type-check`
3. Check backend logs for API errors

---

## 🚀 Quick Start Summary

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# http://localhost:3000

# 4. Build for production
npm run build
npm run start
```

**That's it!** No `.env` file needed for local development. 🎉

---

**Built with ❤️ using Next.js 14, TypeScript, and Tailwind CSS**
