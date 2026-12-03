# LEGALHIGH – Full-Stack Order & GST Invoice Management System

A complete full-stack web application for **LEGALHIGH**, a mid-size corporate law firm.

## Tech Stack
- **Frontend:** React.js, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Zod, PDFKit, Swagger UI
- **Database:** MySQL + Prisma ORM (`legalhigh_db`)
- **Testing:** Jest + Supertest (Backend), Vitest + React Testing Library + axe-core (Frontend)

## Quick Start

### 1. Backend
```bash
cd backend
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```
Backend runs on `http://localhost:5000` (Swagger Docs: `http://localhost:5000/api/docs`).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

## Demo Credentials (Local Development)
- **Admin:** `admin@legalhigh.in` / `Admin@1234`
- **Client 1 (Maharashtra - Intra-state CGST+SGST):** `client1@acmecorp.in` / `Client@1234`
- **Client 2 (Karnataka - Inter-state IGST):** `client2@techventures.in` / `Client@1234`

## Running Tests
- Backend: `cd backend && npm test`
- Frontend: `cd frontend && npm test`
