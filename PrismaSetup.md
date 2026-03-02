# Prisma Setup Guide — Express TypeScript Project

A complete guide to integrating **Prisma ORM** with a **Prisma Postgres** database into an Express TypeScript server.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Step 1: Install Dependencies](#step-1-install-dependencies)
- [Step 2: Update tsconfig.json](#step-2-update-tsconfigjson)
- [Step 3: Set Module Type in package.json](#step-3-set-module-type-in-packagejson)
- [Step 4: Initialize Prisma CLI](#step-4-initialize-prisma-cli)
- [Step 5: Initialize Prisma with Postgres Database](#step-5-initialize-prisma-with-postgres-database)
- [Step 6: Update tsconfig Includes & Excludes](#step-6-update-tsconfig-includes--excludes)
- [Step 7: Define Your Schema](#step-7-define-your-schema)
- [Step 8: Run Migrations](#step-8-run-migrations)
- [Step 9: Generate Prisma Client](#step-9-generate-prisma-client)
- [Step 10: Instantiate Prisma Client](#step-10-instantiate-prisma-client)
- [Prisma CLI Reference](#-prisma-cli-reference)
- [Project Structure After Setup](#-project-structure-after-setup)

---

## 🔍 Overview

This guide sets up Prisma ORM with a hosted **Prisma Postgres** database (via `console.prisma.io`). The setup uses the **pg driver adapter** for direct PostgreSQL connectivity and outputs the generated Prisma Client into the `src/` directory for clean imports.

---

## Step 1: Install Dependencies

Install Prisma and the PostgreSQL driver:

**Dev dependencies:**
```bash
pnpm add -D prisma @types/pg
```

**Production dependencies:**
```bash
pnpm add @prisma/client @prisma/adapter-pg pg dotenv
```

| Package | Type | Purpose |
|---------|------|---------|
| `prisma` | dev | Prisma CLI for migrations, generate, studio |
| `@types/pg` | dev | TypeScript types for `pg` |
| `@prisma/client` | prod | Auto-generated Prisma query client |
| `@prisma/adapter-pg` | prod | Prisma driver adapter for PostgreSQL |
| `pg` | prod | PostgreSQL Node.js client |
| `dotenv` | prod | Load environment variables from `.env` |

---

## Step 2: Update tsconfig.json

Prisma Postgres requires ESNext modules. Update your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "target": "ES2023",
    "esModuleInterop": true,
    "ignoreDeprecations": "6.0",
    "strict": true,
    "rootDir": "./src",
    "outDir": "./dist",
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src"],
  "exclude": ["node_modules"]
}
```

**Key changes from the base config:**

| Option | Old Value | New Value | Reason |
|--------|-----------|-----------|--------|
| `module` | `commonjs` | `ESNext` | Required for Prisma Postgres driver adapter |
| `moduleResolution` | _(not set)_ | `bundler` | Works with ESNext module format |
| `target` | _(not set)_ | `ES2023` | Enables modern JS features Prisma relies on |
| `ignoreDeprecations` | _(not set)_ | `"6.0"` | Suppresses deprecation warnings from Prisma |
| `include` | _(not set)_ | `["src"]` | Explicitly scope TypeScript compilation to `src/` |
| `exclude` | _(not set)_ | `["node_modules"]` | Prevent compiling third-party packages |

---

## Step 3: Set Module Type in package.json

Add `"type": "module"` to `package.json` to enable ES module support:

```json
{
  "type": "module"
}
```

> ⚠️ This tells Node.js to treat `.js` files as ES modules. Required for `ESNext` module output to work correctly at runtime.

---

## Step 4: Initialize Prisma CLI

Verify the Prisma CLI is available and working:

```bash
pnpm dlx prisma
```

**Expected output:**

```
Prisma is a modern DB toolkit to query, migrate and model your database (https://prisma.io)

Usage

  $ prisma [command]

Commands

            init   Set up Prisma for your app
             dev   Start a local Prisma Postgres server for development
         generate   Generate artifacts (e.g. Prisma Client)
               db   Manage your database schema and lifecycle
          migrate   Migrate your database
           studio   Browse your data with Prisma Studio
         validate   Validate your Prisma schema
           format   Format your Prisma schema
          version   Displays Prisma version info
            debug   Displays Prisma debug info
              mcp   Starts an MCP server to use with AI development tools
```

---

## Step 5: Initialize Prisma with Postgres Database

Run the following command to scaffold Prisma and create a hosted Prisma Postgres database:

```bash
pnpm dlx prisma init --db --output ../generated/prisma
```

**What happens during this command:**

1. You will be prompted to authenticate with `console.prisma.io`
2. Select your region (e.g., `ap-southeast-1 - Asia Pacific (Singapore)`)
3. Enter a project name (e.g., `My Prisma Project`)
4. Prisma creates and provisions your Postgres database

**Expected success output:**

```
✔ Would you like to authenticate? Yes
✔ Select your region: ap-southeast-1 - Asia Pacific (Singapore)
✔ Enter a project name: My Prisma Project
✔ Success! Your Prisma Postgres database is ready ✅

We created an initial schema.prisma file and a .env file with your
DATABASE_URL environment variable already set.
```

**Files generated:**

- `prisma/schema.prisma` — Your Prisma schema file
- `.env` — Pre-populated with your `DATABASE_URL`

---

## Step 6: Update tsconfig Includes & Excludes

Ensure your `tsconfig.json` explicitly scopes compilation (already covered in Step 2):

```json
{
  "include": ["src"],
  "exclude": ["node_modules"]
}
```

This prevents TypeScript from accidentally compiling files in `dist/`, `generated/`, or `node_modules/`.

---

## Step 7: Define Your Schema

Open `prisma/schema.prisma` and define your models. Also update the `output` path so the generated client goes into `src/`:

```prisma
generator client {
  provider = "prisma-client-js"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Example model
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

> 💡 Setting `output = "../src/generated/prisma"` places the generated client inside `src/` so you can import it with clean relative paths from your source files.

---

## Step 8: Run Migrations

Once your schema is defined, create and apply the initial migration:

```bash
pnpm dlx prisma migrate dev --name init
```

**What this does:**

- Compares your schema against the current database state
- Generates a SQL migration file in `prisma/migrations/`
- Applies the migration to your database
- Generates the Prisma Client automatically

**Expected output:**

```
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma

✔ Generated Prisma Client

The following migration(s) have been applied:

migrations/
  └─ 20240101000000_init/
    └─ migration.sql

Your database is now in sync with your schema.
```

---

## Step 9: Generate Prisma Client

After any schema change, regenerate the Prisma Client:

```bash
pnpm dlx prisma generate
```

This reads `prisma/schema.prisma` and outputs the fully-typed client to `src/generated/prisma` (as configured in your `output` path).

> 🔁 Always run `prisma generate` after modifying `schema.prisma` to keep your client types in sync.

---

## Step 10: Instantiate Prisma Client

Create the Prisma client instance in `src/app/lib/prisma.ts`:

```typescript
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export { prisma };
```

**Why use the driver adapter (`PrismaPg`)?**

The `@prisma/adapter-pg` driver adapter connects Prisma directly to PostgreSQL using the `pg` package. This is required when using **Prisma Postgres** (the hosted offering) and enables features like connection pooling via Prisma Accelerate.

**Usage in a module:**

```typescript
import { prisma } from '../lib/prisma';

const users = await prisma.user.findMany();
```

---

## 📜 Prisma CLI Reference

| Command | Description |
|---------|-------------|
| `pnpm dlx prisma init` | Initialize Prisma in a project |
| `pnpm dlx prisma migrate dev --name <name>` | Create & apply a new migration |
| `pnpm dlx prisma generate` | Generate Prisma Client from schema |
| `pnpm dlx prisma studio` | Open visual database browser (local) |
| `pnpm dlx prisma db push` | Push schema changes without migration |
| `pnpm dlx prisma db pull` | Pull schema from an existing database |
| `pnpm dlx prisma validate` | Validate your Prisma schema |
| `pnpm dlx prisma format` | Auto-format your Prisma schema |
| `pnpm dlx prisma version` | Display Prisma version info |

---

## 📁 Project Structure After Setup

```
project-root/
├── dist/
├── node_modules/
├── prisma/
│   ├── migrations/
│   │   └── 20240101000000_init/
│   │       └── migration.sql
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── lib/
│   │   │   └── prisma.ts        # Prisma client instance
│   │   └── module/
│   ├── generated/
│   │   └── prisma/              # Auto-generated Prisma Client (do not edit)
│   │       └── client/
│   ├── app.ts
│   └── server.ts
├── .env                         # DATABASE_URL and other secrets
├── .gitignore
├── eslint.config.mjs
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

> ⚠️ Add `src/generated/` to `.gitignore` — this folder is auto-generated and should not be committed.

```gitignore
# Prisma generated client
src/generated/
```
