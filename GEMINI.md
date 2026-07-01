# Project: awb-validator

A Next.js 16 application configured with Prisma, Supabase, TailwindCSS 4, and shadcn/ui.

> [!IMPORTANT]
> **Absolute Source of Truth:** The `prisma/schema.prisma` file is the absolute source of truth for all code implementation, data models, and business logic design. All types, services, and logic must strictly align with this schema.

## Architectural Notes
- **WARNING:** This is a non-standard Next.js 16 environment. APIs, conventions, and file structure may differ from standard documentation. Refer to `node_modules/next/dist/docs/` before implementing significant changes.
- **Database:** Uses Prisma with PostgreSQL (via `@prisma/adapter-pg`).

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server. |
| `npm run build` | Generates Prisma client and builds the application. |
| `npm run lint` | Runs ESLint. |
| `npm run db:generate` | Generates Prisma client. |
| `npm run db:migrate` | Runs Prisma migrations. |
| `npm run db:studio` | Opens Prisma Studio. |

## Development Conventions

- **Styling:** TailwindCSS 4 with shadcn/ui components.
- **State Management:** Zustand, TanStack Query.
- **Forms:** react-hook-form, zod.
- **Auth:** Supabase Auth, bcryptjs, jose.
- **Database:** Prisma ORM.

## Validation & Testing
- Ensure all new features are covered by tests.
- Run `npm run lint` before committing.
