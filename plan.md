## 🏗️ HRMS Platform — Full Plan

### Tech Stack
| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + Google OAuth (NextAuth.js) |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts (HR Dashboard) |

---

### 👥 User Roles & Flows

**HR Role**
- Login → HR Dashboard (stats, charts)
- Add / manage employees
- View all attendance records

**Employee Role**
- Login → Personal dashboard
- Mark check-in / check-out (once per day)
- View own attendance history

---

### 📁 Folder Structure

```
hrms/
├── frontend/                         # Next.js App
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.jsx
│   │   │   └── layout.jsx
│   │   ├── (hr)/
│   │   │   ├── dashboard/page.jsx    # Analytics dashboard
│   │   │   ├── employees/page.jsx   # Add/manage employees
│   │   │   └── attendance/page.jsx  # View all attendance
│   │   ├── (employee)/
│   │   │   ├── dashboard/page.jsx   # Check-in/out UI
│   │   │   └── history/page.jsx     # Own attendance log
│   │   ├── api/auth/[...nextauth]/  # NextAuth routes
│   │   └── layout.jsx
│   ├── components/
│   │   ├── ui/                      # shadcn components
│   │   ├── hr/
│   │   │   ├── StatsCards.jsx
│   │   │   ├── AttendanceChart.jsx
│   │   │   └── EmployeeTable.jsx
│   │   └── employee/
│   │       ├── CheckInButton.jsx
│   │       └── AttendanceHistory.jsx
│   ├── lib/
│   │   ├── auth.js                  # NextAuth config
│   │   └── api.js                   # Axios API client
│   └── middleware.js                # Route protection by role
│
├── backend/                         # Node.js + Express
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                # MongoDB connection
│   │   ├── models/
│   │   │   ├── User.js              # { name, email, role, department }
│   │   │   └── Attendance.js        # { userId, date, checkIn, checkOut }
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── employeeController.js
│   │   │   └── attendanceController.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── employee.routes.js
│   │   │   └── attendance.routes.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js    # Verify JWT
│   │   │   └── roleMiddleware.js    # HR-only guard
│   │   └── app.js
│   └── server.js
│
└── README.md
```

---

### 🔌 API Endpoints

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/register` | HR | Add new employee |
| POST | `/api/auth/login` | All | JWT login |
| GET | `/api/employees` | HR | List all employees |
| DELETE | `/api/employees/:id` | HR | Remove employee |
| POST | `/api/attendance/checkin` | Employee | Mark check-in |
| POST | `/api/attendance/checkout` | Employee | Mark check-out |
| GET | `/api/attendance/me` | Employee | Own history |
| GET | `/api/attendance/all` | HR | All records |
| GET | `/api/dashboard/stats` | HR | Headcount + trends |

---

### 🗄️ MongoDB Schemas

**User** — `{ name, email, passwordHash, role: ['hr'|'employee'], department, googleId, createdAt }`

**Attendance** — `{ userId (ref), date, checkInTime, checkOutTime, status: ['present'|'absent'|'half-day'] }`

---

### 🔐 Auth Strategy
- **Email/Password** → bcrypt hash → JWT stored in httpOnly cookie
- **Google OAuth** → NextAuth.js → synced to MongoDB user record
- **Route protection** → Next.js `middleware.js` checks role from JWT and redirects accordingly

---

### 📊 HR Dashboard Widgets
1. **Stats Cards** — Total employees, Present today, Absent today
2. **Line Chart** — Daily attendance trend (last 30 days)
3. **Bar Chart** — Weekly attendance summary
4. **Employee Table** — Searchable list with status badges

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Google Cloud Console project (for OAuth)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secret, and Google OAuth credentials
npm run dev
```

Backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your API URL, NextAuth secret, and Google OAuth credentials
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. First Use

1. Access `http://localhost:3000/login`
2. Create first HR user via API:
   ```bash
   POST http://localhost:5000/api/auth/register
   {
     "name": "Admin HR",
     "email": "hr@example.com",
     "password": "password123",
     "role": "hr",
     "department": "Management"
   }
   ```
3. Login as HR and start adding employees
4. Employees can then login and mark attendance

---

## 📁 Project Status

✅ **Completed:**
- Backend API with Express.js + MongoDB
- User & Attendance models with full CRUD
- JWT authentication with role-based access control
- Google OAuth integration (NextAuth.js ready)
- HR Dashboard with analytics and charts
- Employee management (add, view, delete)
- Attendance tracking (check-in/check-out)
- Attendance history with filtering

🔧 **To Run:**
```bash
# Terminal 1 - Backend
cd backend && npm install && npm run dev

# Terminal 2 - Frontend
cd frontend && npm install && npm run dev
```

---

## 📄 License

This project is open source and available for personal and commercial use.





status code
use memeo
use callback