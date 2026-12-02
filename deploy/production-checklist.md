# StockMan production checklist

## Identity and access
- [ ] Replace all example secrets with generated values.
- [ ] Keep DB and API tasks in private subnets; only the ALB is public.
- [ ] Use HTTPS and secure headers at the ALB/Nginx edge.
- [ ] Restrict CORS to the deployed UI origin.
- [ ] Decide on HttpOnly Secure SameSite cookies or a BFF token strategy; the sample UI uses localStorage for project simplicity and should not be treated as the final browser-token design.
- [ ] Add login throttling, password reset, email verification and session/token revocation policy.
- [ ] Add admin-managed staff provisioning and audit records for role changes.

## Data and reliability
- [ ] Use managed PostgreSQL with encryption, backups and tested restore procedures.
- [ ] Review Flyway migrations against an empty database and an upgrade from the current schema.
- [ ] Add Testcontainers integration tests and concurrent-order tests.
- [ ] Add idempotency keys to order placement to protect retries from duplicate orders.
- [ ] Add a stock movement ledger (receipt, adjustment, order reservation, cancellation) with actor, reason and timestamp.
- [ ] Decide on order retention, archive and cancellation policy.

## Runtime and operations
- [ ] Configure CPU/memory, JVM and connection-pool sizing for the target workload.
- [ ] Add structured JSON logs with correlation IDs; avoid logging credentials or tokens.
- [ ] Add dashboards/alerts for HTTP errors, latency, DB pool saturation, JVM memory, order failures and low-stock counts.
- [ ] Scan dependencies and container images; pin image digests for release deployments.
- [ ] Document incident, rollback, secret rotation and database restore runbooks.
