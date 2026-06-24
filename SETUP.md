# VendorGo AI — Setup Guide

## Prerequisites

- **Node.js 18+** or **Bun**
- A free [Supabase](https://supabase.com) account

---

## Step 1 — Create your Supabase project

1. Go to https://supabase.com → **New project**
2. Choose a name, set a database password, pick a region close to you

### Run the database migrations

In your Supabase project → **SQL Editor**, run both files in order:

1. `supabase/migrations/20260624103428_a2b3a444-197d-4099-9990-21c95bceef3d.sql`
2. `supabase/migrations/20260624103449_164e701d-6ee3-47c9-8f51-1296e2191a02.sql`

### Disable email confirmation (important — fixes "email not confirmed" error)

Go to **Authentication → Providers → Email** and turn off:
- ✅ **Confirm email** → set to **OFF**

This lets you sign up and sign in immediately without checking your inbox.

---

## Step 2 — Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in your values from **Supabase → Project Settings → API**:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Optional — for AI features (Insights page):

```
VITE_GEMINI_API_KEY=your-gemini-key
```

Get a free Gemini key at: https://aistudio.google.com/app/apikey

---

## Step 3 — Install and run

### Using npm:
```bash
npm install
npm run dev
```

### Using Bun:
```bash
bun install
bun dev
```

Open http://localhost:5173

---

## Quick Demo Sign-in

On the login page, click **"Customer demo"** or **"Vendor demo"** to auto-create and sign into a demo account. This only works if email confirmation is disabled in Supabase (Step 1).

---

## Build for production

```bash
npm run build
# or
bun run build
```

Output goes to `dist/` — host it on Vercel, Netlify, or any static host.

---

## Project Structure

```
src/
  routes/
    index.tsx          — Landing page
    auth.tsx           — Sign up / Sign in
    home.tsx           — Customer: vendor discovery
    map.tsx            — Customer: map view
    vendor.index.tsx   — Vendor: dashboard
    vendor.inventory.tsx — Vendor: manage stock
    vendor.insights.tsx  — Vendor: AI recommendations
    vendor.$id.tsx     — Customer: vendor detail
    onboarding.vendor.tsx — Vendor setup
  lib/
    ai.ts              — Gemini AI helper
    auth.tsx           — Auth hooks
    geo.ts             — Geolocation helpers
  integrations/supabase/
    client.ts          — Supabase client
    types.ts           — Database types
supabase/migrations/   — SQL schema
```
