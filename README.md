# Foodies

A fullstack culinary recipe-sharing platform where users can discover recipes by category, region, and ingredients, save favorites, follow other home chefs, and publish their own recipes.

## Tech Stack

- **Monorepo:** npm Workspaces (`backend/`, `frontend/`)
- **Language:** TypeScript (strict mode)
- **Backend:** Node.js, Express 5, Prisma ORM, PostgreSQL, Zod, JWT, Bcrypt, Swagger (OpenAPI 3.0)
- **Frontend:** React, Vite, Redux Toolkit, Formik + Yup *(scaffolded in task F-03)*
- **Infrastructure:** Docker Compose (local PostgreSQL 16), GitHub Actions CI

## Architecture

The backend follows **Clean Architecture** and **SOLID** principles:

```text
backend/src/
├── domain/          # Entities, domain errors, repository interfaces (zero framework coupling)
├── application/     # Use cases, DTOs, external service ports (hasher, token, storage)
├── infrastructure/  # Prisma PostgreSQL adapters, JWT/Bcrypt security, logger
├── presentation/    # Express controllers, routes + Swagger JSDoc, middlewares
└── config/          # Validated env config, Swagger setup, DI composition root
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
Update `JWT_SECRET` (and Cloudinary keys when working on media uploads). Default `DATABASE_URL` matches `docker-compose.yml`.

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

## Quality & Team Conventions

- **Branches:** `main` (production) · `dev` (integration) · `feat/<scope>-<name>` / `fix/<scope>-<name>` / `chore/<name>`
- **Naming:** Lowercase English filenames (`kebab-case`), `camelCase` variables/functions, `PascalCase` classes/types, `UPPER_SNAKE_CASE` constants.
- **Verification commands:**
  ```bash
  npm run typecheck:backend
  npm run lint:backend
  npm run build:backend
  ```

  
