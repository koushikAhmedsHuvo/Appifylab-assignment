# Assignment Setup Guide

## Backend Setup (applifylab-backend)

1. Open a terminal in `applifylab-backend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the backend `.env.example` to `.env` (this checkout already has a local `.env`) and update `DATABASE_URL` with your PostgreSQL credentials. The example JWT secret is a placeholder; use a random secret of at least 16 characters. Do not commit `.env`.
4. Run Prisma migrations:
   ```bash
   npx prisma migrate dev
   ```
5. Start the backend server:
   ```bash
   npm run start:dev
   ```

## Frontend Setup (appifylab-frontend)

1. Open a terminal in `appifylab-frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`. The default API URL is `http://localhost:8089`.
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

## Notes

- Backend runs on `http://localhost:8089`.
- Frontend dev server URL is shown in terminal output after `npm run dev`.
- PostgreSQL is required. Image uploads also require Cloudinary credentials in the backend `.env`.
