# Hotel System Management

Full-stack hotel booking system built as a junior developer portfolio project.  
The project covers both the public booking experience and an admin back office for room, booking, payment, and user management.

## Overview

This system supports:

- Customer registration and login
- Guest booking and member booking flows
- Room type browsing with multiple images
- Booking creation before payment, with payment slip upload later
- Multiple room types in a single booking
- Booking tracking for logged-in users and guest lookup flow
- Admin booking management, payment confirmation, check-in, and check-out
- Room inventory and room type management
- User management for admins and customers
- Email notification after payment confirmation
- Revenue and booking reporting in the admin panel

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- SweetAlert2

### Backend

- Node.js
- Express
- PostgreSQL
- JWT auth via httpOnly cookie
- Nodemailer

### Tooling

- Docker Compose
- ESLint
- TypeScript build checks

## Project Structure

```text
Hotel-System-Management/
|- frontend/   # React + TypeScript client
|- backend/    # Express + PostgreSQL API
|- init.sql    # database schema bootstrap
|- docker-compose.yml
```

## Main User Flows

### Customer / Guest

- Browse room types
- Select stay dates
- Create a booking first
- Book more than one room type in a single booking
- Upload payment slip later from booking tracking
- Track booking status

### Admin

- Review bookings
- Confirm payment
- Assign or change rooms safely
- Check in / check out guests
- Manage room types and room numbers
- Manage user accounts
- View reports

## Technical Highlights

- Room availability is checked against overlapping booking dates before a booking is created.
- One booking can include multiple room types, while room allocation is still validated against real room availability.
- Admin room reassignment is validated so the same room cannot be double-booked across overlapping stays.
- Payment slips are not served as fully public files; access is restricted through protected backend routes.
- Payment slips can be submitted after booking creation by both logged-in users and guest lookup flow.
- Public auth and guest lookup routes include basic rate limiting.
- Login errors are normalized to avoid exposing whether an email exists in the system.
- Frontend auth uses httpOnly cookie flow only, instead of mixing cookie and localStorage tokens.

## Running the Project

### Option 1: Docker Compose

1. Create these files from the provided examples:
   - `/.env`
   - `/frontend/.env`
   - `/backend/.env`
2. Fill in real values where needed.
3. Start the stack:

```bash
docker compose up -d --build
```

4. Open:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

### Option 2: Run Locally

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

#### Backend

```bash
cd backend
npm install
npm run dev
```

Make sure PostgreSQL is running and matches the connection string in `backend/.env`.

## Environment Files

- `/.env`  
  Used by Docker Compose

- `/frontend/.env`  
  Used by Vite frontend config

- `/backend/.env`  
  Used by Express backend config

Example files are included:

- `/.env.example`
- `/frontend/.env.example`
- `/backend/.env.example`

## Admin Access Note

This repository does not ship with hard-coded real credentials.

Recommended local setup:

1. Register a normal user from the UI
2. Promote that user to admin in PostgreSQL

Example:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

## Quality Checks

Frontend checks used for this project:

```bash
cd frontend
npm run lint
npx tsc -b
npm run build
```

Backend syntax checks used for this project:

```bash
Get-ChildItem -Path backend/src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Why This Project Matters

This project was built to demonstrate practical full-stack work:

- designing CRUD flows across frontend and backend
- handling role-based access
- working with uploads and file access rules
- validating business rules around booking availability
- improving UX and responsive layouts
- cleaning project structure for portfolio presentation

## Next Improvements

If this project were continued toward production, the next areas to improve would be:

- automated tests for critical booking flows
- stronger audit logging
- deployment configuration for production domains
- richer reporting exports
- stronger guest self-service verification such as OTP or signed links
