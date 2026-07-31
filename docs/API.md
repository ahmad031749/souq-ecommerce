# API Documentation

Base URL: `http://localhost:5000/api`

All responses: `{ "success": true|false, "data"?: …, "message"?: … }`
Protected routes require `Authorization: Bearer <accessToken>`.

## Auth

| Method | Endpoint | Body | Notes |
|---|---|---|---|
| POST | /auth/register | `{name, email, password}` | password ≥ 8 chars; returns user + tokens |
| POST | /auth/login | `{email, password}` | returns user + accessToken + refreshToken |
| POST | /auth/refresh | `{refreshToken}` | rotates the refresh token |
| POST | /auth/logout | `{refreshToken}` | revokes the token |
| POST | /auth/google | `{idToken}` | Google Identity Services token |
| POST | /auth/facebook | `{accessToken}` | Facebook SDK token |
| POST | /auth/apple | `{identityToken}` | Sign in with Apple token |

## Products

| Method | Endpoint | Auth | Notes |
|---|---|---|---|
| GET | /products | — | query: `page, limit, search, categoryId, featured, minPrice, maxPrice`. Redis-cached. |
| GET | /products/:id | — | Redis-cached detail |
| POST | /products | admin/vendor | multipart: `name, price, stock, description?, categoryId?, isFeatured?, image?` |
| PUT | /products/:id | admin/vendor | multipart, partial update |
| DELETE | /products/:id | admin | also deletes the Cloudinary image |

List response data: `{ items, total, page, pages }`.

## Categories

| Method | Endpoint | Auth |
|---|---|---|
| GET | /categories | — |
| POST | /categories | admin (multipart: `name`, `image?`) |
| PUT | /categories/:id | admin |
| DELETE | /categories/:id | admin |

## Hero section

| Method | Endpoint | Auth | Notes |
|---|---|---|---|
| GET | /hero | — | storefront reads this live |
| PUT | /hero | admin | multipart: `title, subtitle, ctaText, ctaLink, enabled, image?, model?(.glb)` |

## Orders

| Method | Endpoint | Auth | Body |
|---|---|---|---|
| POST | /orders | user | `{currency: "USD"|"PKR"|"EUR", items: [{productId, quantity}]}` — transactional, checks stock |
| GET | /orders/me | user | current user's orders with items |

## AI assistant

| Method | Endpoint | Body |
|---|---|---|
| POST | /ai/ask | `{question}` — OpenAI if configured, otherwise catalog-grounded mock |

## Errors
- 400 validation (`errors: [{path, message}]`), 401 auth, 403 role, 404 missing, 429 rate-limited, 500 generic (no internals leaked in production).
