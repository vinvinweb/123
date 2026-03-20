# Global CV Channel Intelligence & Market Entry Copilot

A production-oriented web app for:
- global cardiovascular distributor discovery
- country market-entry analysis
- distributor scoring
- decision-maker discovery
- evidence-chain based intelligence
- GPT-assisted strategic search

## Product Goal
Help Vivolight identify, evaluate, and prioritize high-fit cardiovascular distributors and market-entry opportunities globally.

## MVP Scope
- Dashboard
- Country analysis
- Distributor discovery
- Distributor scoring
- Contact discovery
- GPT strategic search
- Report export
- Lightweight operator dashboard

## Core Principles
- Conclusion first, evidence second
- Fit > size
- Clinical access > general distribution
- Strategy > noise
- Evidence must be traceable
- MVP first, not overbuilt enterprise complexity

## Run Locally
1. Install Node.js 20+ and npm.
2. Copy `.env.example` to `.env`.
3. Update `DATABASE_URL` and optionally `OPENAI_API_KEY`.
4. Install dependencies:
   `npm install`
5. Generate Prisma client:
   `npm run prisma:generate`
6. Create and migrate the database:
   `npm run prisma:migrate`
7. Seed the database:
   `npm run seed`
8. Start the app:
   `npm run dev`
9. Optional verification:
   `npm run lint`
   `npm run build`

## Deploy To Vercel
1. Create a managed PostgreSQL database for production.
2. In Vercel, import this repository as a new project.
3. Set the production environment variables:
   - `DATABASE_URL`
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL`
   - `NEXT_PUBLIC_APP_NAME`
   - `NEXT_PUBLIC_APP_ENV=production`
4. Deploy with the included `vercel.json`.
   - Vercel will run `npm run vercel-build`
   - This generates Prisma Client, applies production migrations with `prisma migrate deploy`, and builds the Next.js app
5. After the first successful deployment, seed production data only if you explicitly want demo/sample records in the live environment.
   - Example:
     `DATABASE_URL="your-production-url" npm run seed`

## Production Runbook
- Use a dedicated production PostgreSQL instance rather than a local database.
- Keep `OPENAI_API_KEY` configured in Vercel if you want live GPT web search and public-web evidence retrieval.
- If PostgreSQL is temporarily unavailable, the app degrades gracefully, but durable features such as saved views, decision states, report history, and refresh deltas will not persist.
- The current deployment model is server-rendered on demand and suitable for a launch-candidate production environment.
- Before go-live, test:
  - `/`
  - `/countries`
  - `/distributors`
  - `/operator`
  - `/workspace`
  - `/reports?type=operator&scope=operator-evidence-rollup`
  - public web evidence refresh
  - PDF export
  - Word export

## Recommended Vercel Settings
- Framework preset: `Next.js`
- Root directory: project root
- Build command: `npm run vercel-build`
- Install command: `npm install`
- Node version: `20.x` or newer within the supported range in `package.json`
- Production branch: your main release branch

## Environment Variables
- `DATABASE_URL`: PostgreSQL connection string for Prisma.
- `OPENAI_API_KEY`: Optional. If missing, the GPT page falls back to a safe mock provider.
- `OPENAI_MODEL`: Optional model override for the OpenAI Responses API.
- `NEXT_PUBLIC_APP_NAME`: Optional app display name.
- `NEXT_PUBLIC_APP_ENV`: Optional environment label such as `local`, `staging`, or `production`.

## Data Flow
- Prisma-backed reads are used when the database is available and seeded.
- If Prisma is unavailable or there are no persisted records yet, the app falls back to built-in mock data for MVP continuity.
- GPT queries use the OpenAI Responses API when `OPENAI_API_KEY` is present; otherwise the app returns typed mock responses.
