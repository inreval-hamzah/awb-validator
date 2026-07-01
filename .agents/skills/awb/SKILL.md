# AWB Validator Specialist Skill

This skill is dedicated to providing expert assistance for the **AWB Validator** application. It focuses on the domain of logistics, warehouse management, and the specific technical implementation of this project.

## 🎯 Project Overview

**AWB Validator** is a logistics management system designed for tracking Air Waybills (AWBs) through various stages of a warehouse workflow: from readiness for shipment to being handed over to vendors.

## 🛠 Tech Stack & Key Libraries

- **Framework:** Next.js 16 (Non-standard environment)
- **Database & ORM:** PostgreSQL (via Supabase) & Prisma ORM
- **Styling:** TailwindCSS 4 & shadcn/ui
- **State Management:** Zustand & TanStack Query (React Query)
- **Forms:** `react-hook-form` & `zod`
- **Authentication:** Supabase Auth, `bcryptjs`, & `jose`
- **Components:** Radix UI primitives

## 📂 Project Structure & Conventions

### 1. Routing & Pages
- **Pattern:** App Router with grouped routes.
- **Auth Routes:** `src/app/(pages)/(auth)/[page]` (e.g., `login`, `forgot-password`).
- **Operational Routes:** `src/app/(pages)/(menus)/(operations)/[operation]` (e.g., `awbs`, `dispatch`, `manifest`).
- **Dashboard:** `src/app/(pages)/(menus)/dashboard`.

### 2. Components
- **UI Components:** Atomic, reusable components located in `src/components/ui` (shadcn/ui).
- **Layout Components:** `src/components/layout` for headers, footers, and navigation.
- **Feature Components:** Domain-specific components located within their respective page directories (e.g., `src/app/(pages)/(auth)/login/_components`).

### 3. Data & Logic
- **Database Client:** Accessed via `src/lib/prisma.ts`.
- **Prisma Client Location:** Generated in `src/generated/prisma`.
- **API Layer:** `src/app/api/v1/...` for backend logic.
- **Hooks:** Custom hooks in `src/hooks`.
- **Utils:** Shared utilities in `src/lib/utils.ts`.

## 📦 Domain Model & Key Entities

Understanding these entities is crucial for any changes:

- **`Warehouse`**: The physical location where operations occur. Everything is scoped to a warehouse.
- **`User`**: Staff members with roles: `SUPER_ADMIN`, `ADMIN`, or `DISPATCHER`.
- **`Awb` (Air Waybill)**: The central entity being tracked.
    - **Status Lifecycle:** `READY_TO_SHIP` → `DISPATCH_SCANNED` → `HANDED_OVER` (or `CANCELLED`).
- **`ScanLog`**: An immutable audit trail of every status change for an AWB. **Integrity of this table is paramount.**
- **`Vendor`**: The external entity receiving shipments.
- **`HandoverBatch` & `HandoverItem`**: Represents a collection of AWBs being prepared for a specific vendor/vehicle.

## 🚀 Development Workflow

### Common Commands
- `npm run dev`: Start development server.
- `npm run db:generate`: Regenerate Prisma client.
- `npm run db:migrate`: Apply database migrations.
- `npm run build`: Build the entire application (includes Prisma generation).
- `npm run lint`: Run ESLint for code quality.

### Standards
- **Type Safety:** Strict adherence to TypeScript. Use `zod` for schema validation.
- **Component Design:** Prefer composition and reusable UI components.
- **Database Integrity:** Always ensure `ScanLog` is updated whenever an `Awb` status changes.
- **Validation:** Run `npm run lint` and ensure tests pass before concluding any task.

## 🧠 Expert Guidance for AWB Validator

### Mobile UX Principles (Zebra TC-26)
When designing or implementing mobile views, strictly adhere to the principles outlined in `.agents/skills/awb/references/zebra-tc26-ux-principles.md`. Key focuses:
- **High Contrast & Legibility** for bright/dim environments.
- **Large Touch Targets** for glove-touch support.
- **One-Handed Ergonomics** (Thumb Zone optimization).
- **Instant Scanning Feedback** (Visual/Haptic).

### AWB Scanning Logic
When implementing or modifying scanning functionality:
1. Verify the user's role and warehouse permissions.
2. Update the `Awb` status.
3. **Crucial:** Create a corresponding `ScanLog` entry capturing the `actor`, `previousStatus`, `newStatus`, and metadata (`ipAddress`, `userAgent`).
4. Ensure atomicity (use Prisma transactions if multiple tables are updated).

### Handover Batch Management
When managing handovers:
1. Ensure an AWB is not already part of another `HandoverBatch` (enforced by `@@unique([handoverBatchId, awbId])` in schema).
2. Verify that the `Awb` status is appropriate for handover (e.g., `DISPATCH_SCANNED`).
3. Update the `Awb` status to `HANDED_OVER` upon successful batch creation/completion.

### Security & Access Control
- Always respect the `warehouseId` scoping. A user should only be able to interact with AWBs and data belonging to their assigned warehouse.
- Implement checks for `UserRole` before allowing sensitive operations (e.g., only `ADMIN` can access certain audit logs).

### Postgres Performance & Best Practices (Supabase Standards)

#### 1. Query Performance (CRITICAL)
- **Missing Indexes:** Always add indexes on `WHERE` and `JOIN` columns to avoid sequential scans.
- **Composite Indexes:** Use composite indexes for multi-column queries, placing equality columns first and range columns last.
- **Covering Indexes:** Use `INCLUDE` to create covering indexes that allow index-only scans, eliminating the need for heap fetches.
- **N+1 Prevention:** Eliminate N+1 queries by using batch loading (e.g., `ANY(ARRAY[...])`) or `JOIN`s instead of looping in application code.
- **Pagination:** Use cursor-based (keyset) pagination instead of `OFFSET` for O(1) performance on deep pages.

#### 2. Connection Management (CRITICAL)
- **Connection Pooling:** Always use a connection pooler (like PgBouncer) to handle concurrent users and prevent exhaustion.
- **Idle Timeouts:** Configure `idle_in_transaction_session_timeout` to reclaim slots from idle clients.
- **Prepared Statements:** When using transaction-mode pooling, use unnamed prepared statements or deallocate them to avoid conflicts.
- **Limits:** Set `max_connections` appropriately based on available RAM (e.g., ~100-200 for 4GB RAM).

#### 3. Security & RLS (CRITICAL)
- **Principle of Least Privilege:** Grant only the minimum necessary permissions. Never use a superuser for application queries.
- **Row-Level Security (RLS):** Enable RLS for multi-tenant data. Use subqueries and cached functions (e.g., `(select auth.uid())`) in policies to optimize performance.
- **Privilege Management:** Regularly audit and restrict privileges to minimize the attack surface.

#### 4. Schema Design (HIGH)
- **Data Types:** Choose optimal types (e.g., `bigint` for IDs, `timestamptz` for times, `numeric` for money) to reduce storage and improve performance.
- **Constraints:** Implement constraints (Unique, Check, Foreign Key) at the database level to ensure data integrity.
- **Lowercase Identifiers:** Always use lowercase `snake_case` for table and column names to ensure tool/ORM compatibility.
- **Partitioning:** Consider partitioning large time-series tables to improve maintenance and query speed.

#### 5. Concurrency & Locking (MEDIUM-HIGH)
- **Deadlock Prevention:** Always acquire locks in a consistent order (e.g., by ID).
- **Transaction Scope:** Keep transactions as short as possible. Perform external API calls *outside* of database transactions.
- **Lock Contention:** Use `SKIP LOCKED` for non-blocking worker queues to allow parallel processing.
- **Advisory Locks:** Use advisory locks for application-level coordination without the overhead of row-level locks.

#### 6. Data Access Patterns (MEDIUM)
- **Batch Operations:** Use batch `INSERT` or `COPY` for bulk data loading instead of individual statements.
- **Upserts:** Use `INSERT ... ON CONFLICT` for atomic insert-or-update operations to prevent race conditions.

#### 7. Monitoring & Diagnostics (LOW-MEDIUM)
- **Explain Analyze:** Use `EXPLAIN ANALYZE` to diagnose slow queries and identify bottlenecks like sequential scans or bad join strategies.
- **pg_stat_statements:** Enable this extension to identify top resource-consuming and frequent queries.
- **Maintenance:** Regularly run `VACUUM` and `ANALYZE` to maintain fresh table statistics for the query planner.

#### 8. Advanced Features (LOW)
- **Full-Text Search:** Use `tsvector` and `GIN` indexes for high-performance text searching instead of `LIKE`.
- **JSONB Optimization:** Use `GIN` indexes for efficient containment queries on JSONB columns.
