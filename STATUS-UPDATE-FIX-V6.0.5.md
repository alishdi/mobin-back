# V6.0.5 — External catalog status update fix

## Problem
`PATCH /api/v1/external/catalog/models/{identifier}/status` returned `400 MONGO_VALIDATION_ERROR` when changing `isAvailable` on an existing legacy model.

## Root cause addressed
The previous implementation loaded a complete Mongoose document, changed one status property, then called `document.save()`. `save()` revalidated every required schema path. Older catalog records may predate the required `car`/`brand` relationship fields, so an unrelated availability change could fail validation.

## Changes
- Status updates now use `findOneAndUpdate()` with `$set` containing only explicitly supplied `isActive` and/or `isAvailable`.
- `runValidators: true` remains enabled for the changed fields.
- Empty status payloads return HTTP 400 with a clear message.
- The response returns the persisted values and `updatedAt`.
- The global exception filter logs Mongoose validation path details server-side while keeping the public error response generic.

## No migration or seed required
This is a code-only fix. Do not run `yarn seed:all` for this change.

## Test
After replacing the backend source and restarting NestJS:

```bash
curl -i -X PATCH \
  "http://localhost:3000/api/v1/external/catalog/models/6b1d04bb4bb9362ab4cd28e7/status" \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_ROTATED_API_KEY" \
  -d '{"isAvailable":false}'
```

Then verify:

```bash
curl -sS \
  "http://localhost:3000/api/v1/external/catalog/models?search=KMC" \
  -H "x-api-key: YOUR_ROTATED_API_KEY"
```

Expected for KMC K7: `isActive: true`, `isAvailable: false`.

## Validation status
The modified TypeScript files passed TypeScript transpilation/parser diagnostics. A full NestJS build and live MongoDB request were not run in this environment.
