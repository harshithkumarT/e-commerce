# E-Commerce Website (React + Express + PostgreSQL)

Monorepo with:

- `backend/`: Node.js + Express (ESM), Prisma ORM, JWT auth
- `frontend/`: React (Vite), React Router, Redux Toolkit, Tailwind CSS

## Quick Start (Local)

### 1) Start PostgreSQL

This project is configured for PostgreSQL via Docker Compose by default.

**Windows (Docker Desktop):**

- Install Docker Desktop
- Ensure WSL2 integration is enabled (Docker Desktop Settings → Resources → WSL Integration)
- Close/reopen your terminal (so `docker` is on PATH)

From repo root:

```bash
docker compose up -d
```

If you’re using Git Bash and `docker` isn’t found, try:

```bash
"/c/Program Files/Docker/Docker/resources/bin/docker.exe" compose up -d
```

Alternative (no Docker): install PostgreSQL locally and ensure `DATABASE_URL` in `backend/.env` points at it.

### 2) Backend

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run seed
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3) Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Default Accounts (Seed)

- Admin: `admin@example.com` / `Admin@123`
- User: `user@example.com` / `User@1234`

## Deployment Notes

### Environment variables

Backend (required):

- `DATABASE_URL`
- `JWT_SECRET`
- `FRONTEND_URL`

Backend (optional):

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (forgot/reset password)
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (Stripe Checkout + webhook)

Frontend:

- `VITE_API_URL` (e.g. `https://your-api.example.com`)

### Typical production flow

- Provision PostgreSQL (managed DB or your own).
- Set `DATABASE_URL` in backend environment.
- Run Prisma migrations:
	- `cd backend && npm run prisma:deploy` (or `prisma migrate deploy`)
- Start backend: `npm start`
- Build frontend: `cd frontend && npm run build` and host the `dist/` output (Netlify/Vercel/static hosting)

### Stripe webhook (if enabled)

- In production, configure Stripe to send events to `POST /api/payments/webhook`.
- Make sure the backend can receive raw request bodies on that route (already configured).

See `backend/README.md` and `frontend/README.md`.
