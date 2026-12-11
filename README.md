# Foodies

A fullstack culinary recipe-sharing platform where users can discover recipes by category, region, and ingredients, save favorites, follow other home chefs, and publish their own recipes.

## Tech Stack

- **Monorepo:** npm Workspaces (`backend/`, `frontend/`)
- **Language:** TypeScript (strict mode)
- **Backend:** Node.js, Express 5, Prisma ORM, PostgreSQL, Zod, JWT, Bcrypt, Multer, Cloudinary, Swagger (OpenAPI 3.0)
- **Frontend:** React, Vite, Redux Toolkit, Formik + Yup *(scaffolded in task F-03)*
- **Infrastructure:** Docker Compose (local PostgreSQL 16), GitHub Actions CI

## Architecture

The backend follows **Clean Architecture** and **SOLID** principles:

```text
backend/src/
├── domain/          # Entities, domain errors, repository interfaces (zero framework coupling)
├── application/     # Use cases, DTOs, external service ports (hasher, token, storage)
├── infrastructure/  # Prisma PostgreSQL adapters, JWT/Bcrypt security, logger
├── presentation/    # Express controllers, routes, middlewares, Zod validators
└── config/          # Validated env config, Swagger setup (JSDoc + zod-to-openapi in config/openapi/), DI composition root
```

## Quick Start (Local Development)

### Prerequisites
- Node.js `>= 20`
- Docker & Docker Compose

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Alexei7ca/foodies.git
cd foodies
git checkout dev
npm install
```

### 2. Configure Environment Variables
```bash
cp backend/.env.template backend/.env
```
Update `JWT_SECRET`. Default `DATABASE_URL` matches `docker-compose.yml`.

Recipe photo uploads need `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. Without them the server still starts; `POST /api/recipes` then answers `503 STORAGE_UNAVAILABLE`. If Cloudinary rejects an upload, the API answers `502 STORAGE_UPLOAD_FAILED` and logs the provider error on the server only.

### 3. Start PostgreSQL, Run Migrations & Seed Data
```bash
npm run db:up
npm run db:migrate
npm run db:seed
```
`npm run db:seed` is **idempotent** and imports all initial areas, categories, ingredients, users, testimonials, recipes, and recipe ingredients from `backend/prisma/seed-data/`.

### 4. Start the Backend Server
```bash
npm run dev:backend
```
- **Health check:** `http://localhost:3000/api/health`
- **Swagger UI:** `http://localhost:3000/api/docs`

## Recipes API

All paths are under `/api`. Authenticated routes need `Authorization: Bearer <token>` from `/auth/login` or `/auth/register`. Full schemas live in Swagger (`/api/docs`, raw spec at `/api/docs.json`).

| Method | Path                     | Auth     | Success         | Notes                                                                                                  |
| ------ | ------------------------ | -------- | --------------- | ------------------------------------------------------------------------------------------------------ |
| GET    | `/recipes`               | optional | 200 page        | Filters `category`, `area`, `ingredient` (ids), `page` (1–999, default 1), `limit` (1–100, default 12) |
| GET    | `/recipes/popular`       | optional | 200 `{ items }` | Ranked by favorites, then newest; `limit` default 4                                                    |
| GET    | `/recipes/:id`           | optional | 200 detail      | Includes `ingredients[]`                                                                               |
| POST   | `/recipes`               | required | 201 detail      | `multipart/form-data`, see below                                                                       |
| DELETE | `/recipes/:id`           | required | 204             | 404 when missing, 403 when owned by someone else                                                       |
| GET    | `/recipes/own`           | required | 200 page        | Caller's recipes                                                                                       |
| GET    | `/recipes/users/:userId` | required | 200 page        | Another user's recipes for `UserPage`; 404 for an unknown user                                         |
| GET    | `/recipes/favorites`     | required | 200 page        | Caller's favorites, newest favorite first                                                              |
| POST   | `/recipes/:id/favorites` | required | 201 / 200       | `{ recipeId, isFavorite: true }`; 200 when it was already a favorite                                   |
| DELETE | `/recipes/:id/favorites` | required | 204             | Idempotent; 404 only when the recipe does not exist                                                    |

- **Page shape:** `{ items, total, page, limit, totalPages }`.
- **`isFavorite`:** every recipe item carries it. It is `true` only for the authenticated viewer's own favorites. On public routes a missing, invalid or revoked token is treated as a guest (`false`), never as `401`.
- **Images:** clients render `thumb`. `preview` stays `null` for new recipes, matching the seed data.

### Creating a recipe

`POST /api/recipes` takes `multipart/form-data`; every field is required. The owner is always the authenticated user.

| Key            | Type | Rules                                                                                 |
| -------------- | ---- | ------------------------------------------------------------------------------------- |
| `thumb`        | file | One JPEG, PNG or WebP image, at most 5 MB; the file content must match its type       |
| `title`        | text | 1–255 characters                                                                      |
| `description`  | text | 1–200 characters                                                                      |
| `instructions` | text | 1–1000 characters                                                                     |
| `categoryId`   | text | Category id from `GET /api/categories`                                                |
| `areaId`       | text | Area id from `GET /api/areas`                                                         |
| `time`         | text | Whole minutes, 1–10000                                                                |
| `ingredients`  | text | JSON array of 1–50 unique `{ "ingredientId", "measure" }`; `measure` 1–100 characters |

```bash
curl -X POST http://localhost:3000/api/recipes \
  -H "Authorization: Bearer $TOKEN" \
  -F thumb=@borscht.jpg \
  -F title="Borscht" \
  -F description="Classic beet soup" \
  -F instructions="Simmer the beets, add the vegetables and cook for 40 minutes." \
  -F categoryId=6462a6cd4c3d0ddd28897f8a \
  -F areaId=6462a6f04c3d0ddd28897f9b \
  -F time=60 \
  -F 'ingredients=[{"ingredientId":"640c2dd963a319ea671e367e","measure":"2 pcs"}]'
```

The category, area and ingredients are checked before the image is uploaded. If saving the recipe fails, the uploaded image is deleted again. Images are stored in Cloudinary as `foodies/recipes/<recipeId>`, so deleting a recipe also removes its uploaded image; seeded images are never touched.

## User Profile API

All three endpoints require `Authorization: Bearer <token>`.

| Method | Path | Response (200) |
| ------ | ---- | -------------- |
| GET | `/api/users/current` | `id`, `avatar`, `name`, `email`, `recipesCount`, `favoritesCount`, `followersCount`, `followingCount` |
| GET | `/api/users/:id` | `id`, `avatar`, `name`, `email`, `recipesCount`, `followersCount`, `isFollowing` |
| PATCH | `/api/users/avatars` | `{ avatar: "https://..." }` |

`isFollowing` describes whether the authenticated viewer follows the requested user.
Malformed user ids return 400; unknown users return 404. Credentials are never included in profile responses.

Avatar uploads use `multipart/form-data` with one file in the `avatar` field: JPEG, PNG or WebP, up to 5 MB. The caller is always the owner. Cloudinary credentials are required (503 if missing, 502 if the provider rejects the upload). Each upload gets a unique asset id; failed database writes trigger cleanup of the new image. After a successful update, the previous avatar is deleted only if it belongs to this user's managed Cloudinary avatar folder. Cleanup failures are logged without undoing a successful update.

## Testing

```bash
npm run test:backend
```

Unit tests need no database or Cloudinary account.

Integration tests run the HTTP API against a real, disposable PostgreSQL database with a fake image storage (no Cloudinary calls). `TEST_DATABASE_URL` must point to `localhost`/`127.0.0.1` and a database whose name ends in `_test`; the suite applies migrations and the seed there before running.

```bash
docker run -d --rm --name foodies-test-pg -e POSTGRES_USER=foodies -e POSTGRES_PASSWORD=foodies \
  -e POSTGRES_DB=foodies_test -p 127.0.0.1:5544:5432 postgres:16-alpine
TEST_DATABASE_URL="postgresql://foodies:foodies@127.0.0.1:5544/foodies_test?schema=public" \
  npm run test:backend:integration
docker stop foodies-test-pg
```

## Quality & Team Conventions

- **Branches:** `main` (production) · `dev` (integration) · `feat/<scope>-<name>` / `fix/<scope>-<name>` / `chore/<name>`
- **Naming:** Lowercase English filenames (`kebab-case`), `camelCase` variables/functions, `PascalCase` classes/types, `UPPER_SNAKE_CASE` constants.
- **Verification commands:**
  ```bash
  npm run typecheck:backend
  npm run typecheck:test --workspace=backend
  npm run lint:backend
  npm run build:backend
  npm run test:backend
  ```
