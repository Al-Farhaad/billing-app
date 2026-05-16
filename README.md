# Milad Dairy Invoice Manager

A Next.js 16 invoice manager for Milad Dairy. It helps Farhaad manage shopkeepers, dairy products, delivery invoices, payments, printable invoice views, PDF downloads, and PWA installation.

## Tech Stack

- Next.js 16 App Router with TypeScript
- MongoDB + Mongoose 9
- Auth.js / next-auth v5 credentials login
- Tailwind CSS v4 + shadcn-style UI primitives
- React Hook Form + Zod validation
- Zustand + Axios client data flow
- @react-pdf/renderer invoice PDFs
- Sonner toasts
- @ducanh2912/next-pwa

## Setup

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

This project already includes a `.env.local` template. Replace the MongoDB URI, auth secret, and public app URL values before using it with real data.

## Environment Variables

```bash
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/milad-dairy
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Milad Dairy
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Seed Demo Data

```bash
npm run seed
```

The seed script asks before clearing existing data. To clear and seed without a prompt:

```bash
npm run seed -- --yes
```

Demo login:

- Email: `admin@miladbdairy.com`
- Password: `milad@1234`

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run seed
```

## Folder Overview

- `src/app` - App Router pages, layouts, route handlers, auth route, offline route
- `src/components` - Layout, dashboard, invoice, shopkeeper, product, and UI components
- `src/models` - Mongoose models for users, shopkeepers, products, and invoices
- `src/lib` - MongoDB connection, Auth.js config, utilities, rate limiting, invoice helpers
- `src/hooks` - Axios/Zustand data hooks
- `src/store` - Zustand app cache and UI state
- `src/validations` - Zod schemas shared by client and server
- `src/scripts/seed.ts` - Demo data seeding script

## Production Notes

- Set a real `NEXTAUTH_SECRET` with at least 32 characters.
- Use HTTPS in production and set `NEXTAUTH_URL` to the deployed URL.
- Run `npm run build` before deployment.
- PWA service workers are disabled in development and enabled for production builds.
