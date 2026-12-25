# You Care Clinic: Appointment Management System

A full-stack clinic appointment platform with separate dashboards for **patients**, **doctors** and **administrators**.

**Live demo:** https://appointment-clinic-demo-system.vercel.app

## Features

- **Patients** register, search doctors by name or specialization, request appointments and cancel pending ones.
- **Doctors** see their own appointments and approve or reject them.
- **Admins** create doctor accounts, activate or deactivate users, and see clinic-wide stats.
- Every role is checked on the server, not only hidden in the UI.
- JWT authentication (Bearer token or HTTP-only cookie), bcrypt password hashing, Helmet and a health-check endpoint.

## Tech stack

| Frontend | Backend |
| --- | --- |
| React, Vite, Framer Motion | Node.js, Express 5, MongoDB, Mongoose, JWT, bcrypt, Helmet |

## Project structure

```text
frontend/   React app (landing page, auth, role-based dashboards)
backend/    Express REST API (auth, doctors, appointments, admin)
```

## Run locally

1. Backend: see [backend/README.md](backend/README.md) to set `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL`, seed the first admin with `npm run seed:admin`, then run `npm start`.
2. Frontend: copy `frontend/.env.example` to `frontend/.env`, set `VITE_API_URL`, then run `npm install` and `npm run dev` in `frontend/`.

The full API endpoint list is in [backend/README.md](backend/README.md).

## Author

Built by **Maheen Zuhra**, Full-Stack Developer (MERN & Next.js). Portfolio: https://maheen-zuhra-portfolio.vercel.app
