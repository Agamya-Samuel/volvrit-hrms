# HRMS Backend

Express.js backend API for the HRMS Platform.

## Prerequisites

- Node.js 18+
- MongoDB Atlas account

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update `.env` with your values:
- `MONGODB_URI`: Your MongoDB Atlas connection string
- `JWT_SECRET`: Generate a secure random string
- `JWT_EXPIRE`: Token expiration time (default: 7d)
- `PORT`: Server port (default: 5000)
- `FRONTEND_URL`: Your frontend URL for CORS
- `GOOGLE_CLIENT_ID`: For NextAuth integration
- `GOOGLE_CLIENT_SECRET`: For NextAuth integration

4. Run development server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (HR only)
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/google` - Google OAuth callback
- `GET /api/auth/me` - Get current user

### Employees
- `GET /api/employees` - List all employees (HR only)
- `GET /api/employees/:id` - Get employee by ID (HR only)
- `PUT /api/employees/:id` - Update employee (HR only)
- `DELETE /api/employees/:id` - Delete employee (HR only)
- `GET /api/employees/:id/attendance` - Get employee attendance (HR only)

### Attendance
- `POST /api/attendance/checkin` - Check in (Employee only)
- `POST /api/attendance/checkout` - Check out (Employee only)
- `GET /api/attendance/me` - Get my attendance history (Employee only)
- `GET /api/attendance/today` - Get today's attendance (Employee only)
- `GET /api/attendance/all` - Get all attendance (HR only)
- `GET /api/dashboard/stats` - Get dashboard statistics (HR only)
- `PUT /api/attendance/:id` - Update attendance (HR only)
- `DELETE /api/attendance/:id` - Delete attendance (HR only)

## Tech Stack

- Express.js
- MongoDB with Mongoose
- JWT authentication
- bcryptjs for password hashing
