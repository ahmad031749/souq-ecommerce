# Souq — Full-Stack E-Commerce Application

A modern, scalable e-commerce platform built for the Full Stack Developer technical assignment.

**Stack:** React 18 + TypeScript + Tailwind CSS + React Router + Axios · Node.js + Express + TypeScript (Repository Pattern) · PostgreSQL · Redis · Cloudinary · JWT + Refresh Tokens + Social Login · Web Speech API · AI Assistant · Three.js (WebGL).

## Features

- **Auth:** Register/login with bcrypt-hashed passwords, JWT access tokens (15m) + rotating refresh tokens (7d), Google / Facebook / Apple login endpoints.
- **Admin dashboard:** Full CRUD for products & categories with Cloudinary image upload, plus Hero Section management (title, subtitle, CTA, image, 3D model, enable/disable) — changes appear on the storefront instantly, no code changes.
- **Redis caching:** Product list, product details, categories, hero and search results are cached; every CRUD operation invalidates the relevant keys.
- **Cloudinary:** All product, category and hero media is streamed straight to Cloudinary from memory — nothing is stored locally.
- **Voice:** Voice Search (navbar, admin panel) and Voice Ordering (cart: "order two coffee maker") via the Web Speech API, in English, Urdu and Arabic.
- **AI assistant:** Floating chat widget; uses OpenAI if `OPENAI_API_KEY` is set, otherwise a catalog-grounded mock AI.
- **Multi-language:** English, Urdu (اردو), Arabic (العربية) with automatic RTL layout.
- **Multi-currency:** USD, PKR, EUR with live price conversion in the UI.
- **Security:** Helmet, CORS allow-list, global + auth rate limiting, Zod validation, env-based secrets, production-safe error handling (no stack leaks).
- **Bonus:** Docker + docker-compose, Jest tests, GitHub Actions CI, pagination, category/price filtering, dark/light mode, responsive UI, loading skeletons.

## Project structure

```
backend/
  src/
    config/        env, PostgreSQL pool, Redis, Cloudinary
    middleware/    auth (JWT + roles), validation (Zod), rate limiting, errors, upload
    repositories/  Repository Pattern — the only layer touching the DB
    services/      business logic (auth, products+cache, uploads, AI)
    controllers/   HTTP layer
    routes/        Express routes + Zod schemas
    db/            schema.sql, migrate.ts, seed.ts
frontend/
  src/
    api/           Axios client with automatic token refresh
    context/       auth, cart, language (RTL), currency, dark mode
    hooks/         useVoice (Web Speech API)
    components/    Navbar, Hero, WebGL ModelViewer, ProductCard, AIAssistant…
    pages/         Home, ProductDetails, Cart, Login, Register, admin/*
```

## Quick start

### Prerequisites
Node.js 20+, PostgreSQL 14+, Redis 6+ (or just Docker).

### Option A — Docker (easiest)
```bash
cp backend/.env.example backend/.env   # fill in Cloudinary + secrets
docker compose up --build
# then, once backend is up:
docker compose exec backend npx ts-node src/db/migrate.ts
docker compose exec backend npx ts-node src/db/seed.ts
```
Frontend: http://localhost:5173 · API: http://localhost:5000

### Option B — Manual
```bash
# 1. Database
createdb ecommerce
redis-server &

# 2. Backend
cd backend
cp .env.example .env        # fill in values (see below)
npm install
npm run migrate
npm run seed
npm run dev                 # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

### Seeded accounts
| Role  | Email            | Password  |
|-------|------------------|-----------|
| Admin | admin@shop.com   | Admin@123 |
| User  | user@shop.com    | User@123  |
| Vendor| vendor@shop.com  | User@123  |

## Redis setup
- Local: `redis-server` (default `redis://localhost:6379`), or use the Docker service.
- Cached keys: `products:list:*`, `products:detail:*`, `products:categories`, `products:hero`.
- Any product/category/hero CRUD call invalidates the affected keys immediately.
- The app degrades gracefully if Redis is down (falls back to PostgreSQL).

## Cloudinary setup
1. Create a free account at cloudinary.com.
2. Dashboard → copy **Cloud name**, **API Key**, **API Secret** into `backend/.env`.
3. Uploads land in the `ecommerce/products`, `ecommerce/categories` and `ecommerce/hero` folders. 3D models (.glb) are uploaded as `raw` resources.

## OAuth setup
**Google** — console.cloud.google.com → Credentials → OAuth Client ID (Web). Put the client ID in both `backend/.env` (`GOOGLE_CLIENT_ID`) and `frontend/.env` (`VITE_GOOGLE_CLIENT_ID`). Load Google Identity Services on the login page; POST the returned `idToken` to `/api/auth/google` (the backend verifies it with google-auth-library).

**Facebook** — developers.facebook.com → create app → add Facebook Login. Put App ID/Secret in `backend/.env`. The FB JS SDK returns an `accessToken`; POST it to `/api/auth/facebook` (verified against the Graph API).

**Apple** — developer.apple.com → Certificates → Services ID with Sign in with Apple. POST the returned `identityToken` to `/api/auth/apple`. (For production, enable JWKS signature verification in `authService.appleLogin`.)

## API documentation
See [`docs/API.md`](docs/API.md) and import [`postman_collection.json`](postman_collection.json) into Postman.

## Testing
```bash
cd backend && npm test
```

## Evaluation mapping
Frontend (React+TS+Tailwind+Router+Axios) · Backend (Express+TS) · Repository Pattern (`backend/src/repositories`) · PostgreSQL (`db/schema.sql`) · Auth (JWT+refresh+bcrypt+social) · CRUD (products/categories/hero) · Redis (`utils/cache.ts`) · Voice (`hooks/useVoice.ts`, navbar/cart/admin) · AI (`services/aiService.ts`) · WebGL (`components/ModelViewer.tsx`) · Cloudinary (`services/uploadService.ts`) · Docs (this file + docs/ + Postman) · Bonus: Docker, Jest, CI, pagination, filtering, dark mode, skeletons.
