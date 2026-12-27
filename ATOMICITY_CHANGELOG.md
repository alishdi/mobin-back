# Atomic API hardening — change log

## Implemented

1. **MongoDB topology enforcement**
   - Application startup checks MongoDB `hello`.
   - Replica Set (`setName`) and sharded (`msg: isdbgrid`) deployments are accepted.
   - Standalone deployments fail fast with an actionable error.
   - Docker Compose MongoDB now starts with replica set `rs0` and initializes it from its healthcheck.

2. **Atomic price update**
   - Price update and PriceHistory insert run in one transaction.
   - Price write is conditional on the previously read price to detect concurrent modifications.
   - A history-write failure aborts the price update.

3. **Atomic bulk sync**
   - Batch size is constrained to 1–100.
   - Empty and duplicate identifiers are rejected.
   - All models are resolved before the first write.
   - Duplicate `externalCode` values and collisions with other models are rejected.
   - Model updates and all price-history inserts run in one transaction.
   - Any failure aborts the whole batch. The API no longer reports partial success.
   - Success response includes `atomic: true`; failures return an error and no partial commit.

4. **Transactional catalog graph mutations**
   - Creating a brand and linking it to its category is transactional.
   - Creating a car and linking it to its brand/category is transactional.
   - Creating a model and linking it to its brand/car is transactional.
   - Editing a model and updating its related brand/car references is transactional.

5. **Installment plan**
   - Upsert is executed in a transaction.
   - Missing top-level second-down-payment fields were added to the schema (they were previously accepted by the DTO but silently discarded by strict Mongoose schema mode).
   - Monetary values and months are validated as non-negative integers / bounded integer periods.

6. **Single-document writes**
   - Availability/active-state update uses one atomic MongoDB update operation.
   - Category upsert uses one atomic `findOneAndUpdate`.

7. **API contract**
   - `INTEGRATION_API.md` now documents all-or-nothing bulk semantics, MongoDB topology requirements, rollback behavior, concurrency behavior, and an acceptance checklist.
   - Swagger operation summaries were updated.
   - `.env.example` contains safe placeholders and the required replica-set URI.
   - The uploaded `.env` and `.git` directory are intentionally excluded from the delivery archive.

## Verification performed

- Parsed all 100 non-declaration TypeScript source files using the installed TypeScript transpiler: **0 syntax diagnostics**.
- Validated `docker-compose.yml` YAML syntax.
- Full NestJS build / type-check and live MongoDB transaction tests could not be run in this environment because dependencies could not be installed (npm registry fetch timed out) and no MongoDB server is available here.

## Mandatory pre-production checks

- Install dependencies with `npm ci`.
- Run `npm run build`.
- Start MongoDB using the updated replica-set compose configuration.
- Confirm `rs.status().ok === 1`.
- Set `MONGO_URI` with `replicaSet=rs0`.
- Run the acceptance scenarios in `INTEGRATION_API.md`.
- Do not deploy until the rollback and concurrency scenarios pass against the actual deployment topology.

## Important scope note

Atomicity is implemented for the operations listed above. A durable Idempotency-Key response cache is not part of this change; therefore, after a client timeout, do not blindly retry a write request. Read the current resource first and compare the result before retrying.
