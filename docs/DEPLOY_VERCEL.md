# Vercel Deployment Guide

## Goal
Deploy the product as a stable production-grade `Next.js + Prisma + PostgreSQL` application on Vercel.

## What This Setup Includes
- Next.js App Router deployment on Vercel
- Prisma Client generation during install/build
- Production migration application during build via `prisma migrate deploy`
- Environment-variable-driven OpenAI and database integration

## Required Environment Variables
- `DATABASE_URL`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `NEXT_PUBLIC_APP_NAME`
- `NEXT_PUBLIC_APP_ENV`

## Recommended Production Values
- `NEXT_PUBLIC_APP_NAME=Global CV Channel Intelligence & Market Entry Copilot`
- `NEXT_PUBLIC_APP_ENV=production`

## Deployment Steps
1. Push the repository to GitHub.
2. Create a new Vercel project from the repository.
3. Add the required production environment variables in Vercel Project Settings.
4. Confirm the project uses the repository root as the working directory.
5. Deploy.

## Build Behavior
The project includes:
- `postinstall`: `prisma generate`
- `vercel-build`: `prisma generate && prisma migrate deploy && next build`

This means each production build will:
1. Generate the Prisma Client
2. Apply committed Prisma migrations to the production database
3. Build the Next.js application

## Seeding Strategy
Do not automatically seed production unless you intentionally want demo/sample records in the live environment.

If you want seeded records in production, run:

```bash
DATABASE_URL="your-production-database-url" npm run seed
```

## Pre-Go-Live Checklist
- Home page renders correctly
- Countries page loads saved or fallback data correctly
- Distributor discovery works
- Operator view renders
- Workspace renders and saved views persist
- GPT page uses live OpenAI when `OPENAI_API_KEY` is set
- Public web evidence refresh works
- PDF export works
- DOCX export works
- Database-down fallback states remain calm and readable

## Boundaries
- This deployment path does not add auth
- This deployment path does not add CRM features
- This deployment path does not add auto-email sending
- This deployment path does not add DDQ workflows
