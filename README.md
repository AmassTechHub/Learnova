# Learnova MVP

npm package name: `learnova` (folder: `Learnova`).

Learnova is an AI-powered study app MVP with:

- Dashboard and study layout inspired by your references
- In-app PDF reading (upload + page text view)
- Slide keyword search and page jump
- Configurable Pomodoro focus/break timer
- Supabase-ready frontend client setup

## Tech stack

- Frontend: Vite + React + TypeScript
- Backend options:
  - Local API server: `server/src/index.js` (Express)
  - Vercel API routes: `api/search.ts`, `api/pomodoro-recommendation.ts`

## Local setup

### 1) Frontend

```bash
npm install
cp .env.example .env
npm run dev
```

Set these env values in `.env`:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL` (optional; leave empty to use Vercel `/api` routes)

### 2) Local backend (optional for development)

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

If using local backend, set:

- `VITE_API_BASE_URL=http://localhost:4000`

## Vercel deployment

Use `Learnova` as the Vercel project root.

1. Import repo in Vercel
2. Root Directory: `Learnova`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_BASE_URL` (leave empty for same-project `/api`)
6. Deploy

Vercel will automatically deploy:

- Static frontend from `dist`
- API routes from `api/*`

`vercel.json` rewrites non-API paths to `index.html` so React Router works in production.

## Push to GitHub

From the monorepo root (or make `Learnova` its own repo):

```bash
git add Learnova
git commit -m "Add Learnova MVP: reader, search, Pomodoro, Supabase-ready UI"
git remote add origin https://github.com/AmassTechHub/Learnova.git
git push -u origin main
```

Use branch `main` or `master` to match your default branch.
