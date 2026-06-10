# MakeItShorter

A simple, beautiful link shortener. Anyone can paste a link and get a short
URL. Users who sign in with Google get a dashboard to manage and track their
links, with a free plan limit of 1,000 links.

## Stack

- **Next.js 14** (App Router, TypeScript, Tailwind CSS)
- **Prisma** ORM with **SQLite** for local development
- **NextAuth (Auth.js v4)** with Google OAuth and the Prisma adapter

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | SQLite file path for local dev (`file:./dev.db`). Switch to a Postgres connection string for Cloud SQL later. |
| `NEXTAUTH_SECRET` | Random secret used to encrypt sessions. Generate with `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | Base URL of the app, e.g. `http://localhost:3000`. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth credentials from Google Cloud Console. |
| `NEXT_PUBLIC_BASE_URL` | Base URL used to build the short links shown to users. |

### 3. Set up Google OAuth

1. Go to the [Google Cloud Console credentials page](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth client ID** of type **Web application**.
3. Add an authorized redirect URI:
   - Local: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://yourdomain.com/api/auth/callback/google`
4. Copy the generated Client ID and Client Secret into `.env`.

### 4. Set up the database

```bash
npx prisma migrate dev --name init
```

This creates `prisma/dev.db` (SQLite) with all required tables.

### 5. Run the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## Project structure

```
src/
  app/
    page.tsx              # Home page with the shorten form
    pricing/page.tsx       # Pricing page
    login/page.tsx         # Google sign-in page
    dashboard/page.tsx      # Protected dashboard (requires login)
    [code]/route.ts         # Redirect handler for short links
    api/
      shorten/route.ts      # Create a short link, enforces free plan limit
      links/[id]/route.ts   # Delete a link
      auth/[...nextauth]/route.ts  # NextAuth handler
  components/               # UI components
  lib/
    prisma.ts                # Prisma client singleton
    auth.ts                  # NextAuth configuration
    plans.ts                 # Plan definitions and link limits
    shortcode.ts              # Short code generator
prisma/
  schema.prisma              # Database schema
```

## Plans

- **Free** — shorten and host up to 1,000 links, Google sign-in, basic click
  tracking. The limit is defined in `src/lib/plans.ts` (`PLAN_LIMITS.FREE`).
- **Pro** — placeholder plan for unlimited links and advanced analytics
  (billing not yet wired up).

## Moving to Google Cloud SQL

This project uses SQLite for local development. To use Google Cloud SQL
(Postgres) in production:

1. Create a Cloud SQL for PostgreSQL instance.
2. In `prisma/schema.prisma`, change the datasource provider:

   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. Set `DATABASE_URL` to your Cloud SQL connection string, e.g.:

   ```
   postgresql://USER:PASSWORD@HOST:5432/DBNAME
   ```

4. Run `npx prisma migrate deploy` to apply the schema.

## Sign-in requirement

Shortening a link requires signing in with Google. Visitors who aren't signed
in are prompted to sign in when they try to shorten a link. Every link is
tied to the signed-in user's account, shown on `/dashboard`, and counted
against their plan's link limit (1,000 for the free plan).

## Running with Docker

The project includes a multi-stage `Dockerfile` and a `docker-compose.yml`
that runs the app with a persistent SQLite database.

### 1. Configure environment variables

Make sure `.env` exists (see [Configure environment variables](#2-configure-environment-variables)).
`docker-compose.yml` reads secrets like `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`,
and `GOOGLE_CLIENT_SECRET` from this file via `env_file`. `DATABASE_URL` is
overridden automatically to point at a Docker volume, so the value in `.env`
is only used for local (non-Docker) development.

### 2. Build and start

```bash
docker compose up --build
```

This will:

- Build the Next.js app (running `prisma generate` and `next build`).
- On container start, run `npx prisma migrate deploy` against
  `/app/data/dev.db` (a named Docker volume `sqlite-data`, so data persists
  across restarts/rebuilds).
- Start the app on [http://localhost:3000](http://localhost:3000).

### 3. Configuration notes

- `NEXT_PUBLIC_BASE_URL` is baked into the client bundle at **build time**.
  If you deploy behind a different domain, set it in `.env` (or pass
  `--build-arg NEXT_PUBLIC_BASE_URL=https://yourdomain.com`) and rebuild.
- Update `NEXTAUTH_URL` and your Google OAuth redirect URI to match the
  domain you're running under.
- To run Prisma commands against the containerized database, e.g.:

  ```bash
  docker compose exec app npx prisma studio
  ```
