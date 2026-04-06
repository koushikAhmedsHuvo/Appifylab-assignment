# Assignment Setup Guide

## Backend Setup (applifylab-backend)

1. Open a terminal in `applifylab-backend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (create/update your `.env` based on project needs).
4. Run Prisma migrations:
   ```bash
   npx prisma migrate dev
   ```
5. Start the backend server:
   ```bash
   npm run start:dev
   ```

## Frontend Setup (ApplifyLab-frontend)

1. Open a terminal in `ApplifyLab-frontend`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure frontend environment variables if required (for example, API base URL in `.env`).
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

## Notes

- Backend runs on its configured port (commonly `http://localhost:3000`).
- Frontend dev server URL is shown in terminal output after `npm run dev`.
- Make sure frontend API configuration points to the running backend URL.
