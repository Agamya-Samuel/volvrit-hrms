# HRMS Frontend

Next.js 14 frontend for the HRMS Platform.

## Prerequisites

- Node.js 18+
- MongoDB Atlas account (for backend)
- Google Cloud Console project (for OAuth)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.local.example .env.local
```

3. Update `.env.local` with your values:
- `NEXT_PUBLIC_API_URL`: Your backend API URL
- `NEXTAUTH_URL`: Your frontend URL
- `NEXTAUTH_SECRET`: Generate a random string
- `GOOGLE_CLIENT_ID`: From Google Cloud Console
- `GOOGLE_CLIENT_SECRET`: From Google Cloud Console

4. Run development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Features

- Employee dashboard with check-in/check-out
- Attendance history view
- HR dashboard with analytics
- Employee management
- Attendance records view

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui components
- NextAuth.js
- Recharts
