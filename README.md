# StockMan

**StockMan** is a full-stack stock, inventory and order management application. The project is structured as a Spring Boot modular monolith with a React operations console and PostgreSQL persistence. It is intended as a portfolio project that demonstrates backend engineering, authentication, transactional stock handling, testing, containerization and CI.

## What's included

- Product catalogue: list, search, create, update and archive products.
- Inventory: one stock record per product for the initial single-warehouse model, low-stock detection, stock receipt and stock reduction.
- Orders: customer order placement, stock validation and reservation in one database transaction, customer order history and cancellation with stock restoration.
- Security: BCrypt password hashing, stateless signed JWT bearer tokens, CUSTOMER / STAFF / ADMIN roles, protected stock operations and admin-only catalogue writes.
- API: request validation, consistent JSON errors and health endpoints.
- Database: PostgreSQL 17 and Flyway schema migration.
- Frontend: responsive React console with overview, catalogue, inventory, order desk, dialogs, toasts and stock-health summary.
- Delivery: Dockerfiles, Docker Compose and GitHub Actions CI workflow.

## Architecture

```text
Browser (React + Vite, served by Nginx)
        | same-origin /api proxy
        v
Spring Boot REST API
  ├── auth       registration, login, JWT, roles
  ├── product    catalogue management
  ├── inventory  stock rules, low-stock query, row locking
  ├── orders     order placement/cancellation, stock reservation
  ├── dashboard  operations summary
  └── common     API errors and exception mapping
        |
        v
PostgreSQL 17 (Flyway-managed schema)
```

The first version uses a **single warehouse** assumption: each Product has one Inventory record. The `product_id` foreign key is unique. Multi-warehouse support would replace this with a Warehouse entity and a unique `(warehouse_id, product_id)` inventory key.

## Requirements

- Java 21
- Maven 3.9+
- Node.js 22+ and npm
- PostgreSQL 17 for local development, or Docker Desktop for Compose

The source POM follows the Spring Boot **4.1.2** version from the supplied project snapshot. If your Maven repository cannot resolve that version in your environment, use the exact Spring Boot version available to your organization and keep all Spring Boot starter versions managed by the parent POM.

## Quick start with Docker Compose

1. Copy `.env.example` to `.env`.
2. Change `POSTGRES_PASSWORD`, `JWT_SECRET`, and `STOCKMAN_ADMIN_PASSWORD`. Use a unique random JWT secret at least 32 bytes long. Never commit `.env`.
3. Run:

   ```bash
   docker compose up --build -d
   ```

4. Open `http://localhost:8088`.
5. Sign in with the administrator email/password configured in `.env`.
6. Health check: `http://localhost:8088/actuator/health`.

The Compose stack contains PostgreSQL, the API and the Nginx-served React UI. PostgreSQL is not published to the host by default; the API reaches it over the private Compose network.

**Local default credentials are examples only. Replace them before starting the stack and absolutely before any public deployment.** The admin bootstrap creates an ADMIN account only when both `STOCKMAN_ADMIN_EMAIL` is set and `STOCKMAN_ADMIN_PASSWORD` is at least 12 characters. It does not reset an existing administrator password on subsequent starts.

## Run locally without Docker

### Database

Create a local database and user, for example:

```sql
CREATE USER stockman WITH PASSWORD 'use-a-local-password';
CREATE DATABASE stockman OWNER stockman;
```

Set environment variables in your shell (PowerShell example):

```powershell
$env:DB_URL = 'jdbc:postgresql://localhost:5432/stockman'
$env:DB_USERNAME = 'stockman'
$env:DB_PASSWORD = 'your-local-password'
$env:JWT_SECRET = 'a-long-random-local-secret-at-least-32-bytes'
$env:STOCKMAN_ADMIN_EMAIL = 'admin@stockman.local'
$env:STOCKMAN_ADMIN_PASSWORD = 'a-strong-local-admin-password'
```

### Backend

```bash
cd backend
mvn spring-boot:run
```

Flyway runs the initial schema migration at startup. Hibernate validates the mapping against the migration schema (`ddl-auto: validate`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server proxies `/api` and `/actuator` to `http://localhost:8080`. Open `http://localhost:5173`.

## Authentication and roles

- `POST /api/auth/register` creates a CUSTOMER account. Public registration cannot choose a role.
- `POST /api/auth/login` returns a signed JWT.
- ADMIN and STAFF can manage inventory and view the dashboard summary.
- ADMIN can create/update/archive products.
- Authenticated customers can create orders, view their own orders and cancel their own placed orders.
- Product GET endpoints are public in this portfolio baseline.

The first ADMIN is bootstrapped through environment variables. To create STAFF users or administer users in a later iteration, add an admin-only user-management endpoint or update the role using a controlled database operation. Never expose a public role field on registration.

## Main API routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/products?search=` | Public |
| POST / PUT / DELETE | `/api/products/**` | ADMIN |
| GET | `/api/inventory` | ADMIN, STAFF |
| GET | `/api/inventory/products/{productId}` | ADMIN, STAFF |
| POST | `/api/inventory/products/{productId}` | ADMIN, STAFF |
| PATCH | `/api/inventory/products/{productId}/stock/add` | ADMIN, STAFF |
| PATCH | `/api/inventory/products/{productId}/stock/reduce` | ADMIN, STAFF |
| GET | `/api/inventory/low-stock` | ADMIN, STAFF |
| POST | `/api/orders` | Authenticated |
| GET | `/api/orders/mine` | Authenticated (own orders) |
| GET | `/api/orders/{id}` | Authenticated (own order) |
| PATCH | `/api/orders/{id}/cancel` | Authenticated (own order) |
| GET | `/api/dashboard/summary` | ADMIN, STAFF |
| GET | `/actuator/health` | Public health only |

All JSON API errors use a consistent shape with timestamp, status, error, message, path and optional field errors.

## Order consistency

Order placement is transactional. Each requested product's inventory row is loaded with a pessimistic write lock before checking and decrementing stock. Product IDs are processed in a deterministic order to reduce deadlock risk for multi-line carts. If any line cannot be fulfilled, the transaction rolls back, so earlier stock deductions in that order are not committed. Cancellation locks the order and inventory rows before restoring quantities.

This is a solid baseline, not a substitute for load testing. Before production, add idempotency keys for order creation, rate limits, database connection-pool sizing, retry policy for transient transaction failures, audit history for stock movements and tests for concurrent orders.

## Testing

```bash
cd backend
mvn test
```

The bundle includes ProductService, InventoryService and OrderService unit tests plus a Spring application-context smoke test. The context test uses the dedicated `test` profile and a separate `stockman_test` PostgreSQL database. The GitHub Actions workflow starts an isolated PostgreSQL service for the test job. Add Testcontainers-backed repository/controller integration tests and browser-level end-to-end tests before treating the suite as production-grade.

## Before a public deployment

- Replace every example secret and password; use a secrets manager or deployment platform secrets.
- Configure HTTPS at the load balancer/reverse proxy; do not expose the API or database directly to the public internet.
- Restrict CORS to the actual frontend origin.
- Use a managed PostgreSQL service with private networking, backups and restore drills.
- Decide on a safer browser token strategy for production (prefer secure, HttpOnly, SameSite cookies or a backend-for-frontend over long-lived tokens in browser localStorage).
- Add refresh-token/session revocation policy, login rate limiting, account recovery and audit trails.
- Add Testcontainers, controller tests for auth/roles, order concurrency tests and end-to-end smoke tests.
- Add observability (structured logs, metrics, tracing) and alerting.
- Pin container image versions/digests and run dependency/image vulnerability scans.
- Review data retention, privacy and operational runbooks.

## Project identity

Product name: **StockMan**  
Tagline: **Clear stock. Confident decisions.**

## CI workflow practice
