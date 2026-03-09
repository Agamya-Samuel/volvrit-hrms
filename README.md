# HRMS Platform

A full-stack Human Resource Management System for tracking employee attendance with role-based access control.

## Features

### For HR
- 📊 Dashboard with attendance analytics and charts
- 👥 Add and manage employees
- 📋 View all attendance records
- 📈 Track attendance trends (30-day, weekly)
- 🔍 Search and filter records

### For Employees
- ✅ Check-in / Check-out functionality
- 📅 View personal attendance history
- ⏰ Real-time clock display
- 📊 Track total hours worked

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router), TypeScript |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + NextAuth.js (Google OAuth) |
| Styling | Tailwind CSS + shadcn/ui |
| Charts | Recharts |

## Quick Start

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-secret-key
PORT=5000
FRONTEND_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

### 3. Run

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Visit `http://localhost:3000`

## Project Structure

```
volvrit/
├── backend/          # Express.js API
│   ├── src/
│   │   ├── config/   # Database connection
│   │   ├── models/   # User, Attendance schemas
│   │   ├── controllers/  # Business logic
│   │   ├── routes/   # API endpoints
│   │   └── middleware/   # Auth, role guards
│   └── server.js
│
├── frontend/         # Next.js App
│   ├── app/
│   │   ├── login/          # Login page
│   │   ├── dashboard/      # Employee check-in/out
│   │   ├── history/        # Employee history
│   │   ├── hr/             # HR pages
│   │   └── api/auth/       # NextAuth
│   ├── components/         # React components
│   └── lib/               # API client, utils
│
└── plan.md           # Detailed project plan
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register (HR only)
- `POST /api/auth/login` - Login
- `POST /api/auth/google` - Google OAuth

### Employees
- `GET /api/employees` - List all (HR only)
- `DELETE /api/employees/:id` - Delete employee (HR only)

### Attendance
- `POST /api/attendance/checkin` - Check in
- `POST /api/attendance/checkout` - Check out
- `GET /api/attendance/me` - My history
- `GET /api/attendance/all` - All records (HR only)
- `GET /api/dashboard/stats` - Dashboard stats (HR only)

## License

MIT License - feel free to use for personal or commercial projects.
