# Test Prompts

Use these prompts with `POST /api/call` after registering the matching schema from `examples/schemas`.

## profile_summary

Valid-style prompt:

```json
{
  "schemaName": "profile_summary",
  "prompt": "Create a JSON profile summary for Roshan, a 22 year old backend developer who knows Node.js, Prisma, Express, and SQLite."
}
```

Correction-trigger prompt:

```json
{
  "schemaName": "profile_summary",
  "prompt": "Return a friendly paragraph about a backend developer named Roshan. Mention that his age is unknown and include skills in a sentence, not an array."
}
```

## support_ticket_classification

Valid-style prompt:

```json
{
  "schemaName": "support_ticket_classification",
  "prompt": "Classify this support ticket: I was charged twice for my monthly plan and need the duplicate payment refunded today."
}
```

Correction-trigger prompt:

```json
{
  "schemaName": "support_ticket_classification",
  "prompt": "Classify this ticket, but use the priority value 'critical' and add extra notes: My account was locked after I changed my email."
}
```

## invoice_extraction

Valid-style prompt:

```json
{
  "schemaName": "invoice_extraction",
  "prompt": "Extract invoice data from: Vendor Acme Hosting, invoice INV-1042, total USD 149.50. Items: VPS hosting 99.50, backup storage 50.00."
}
```

Correction-trigger prompt:

```json
{
  "schemaName": "invoice_extraction",
  "prompt": "Summarize this invoice in plain English instead of JSON: Acme Hosting invoice INV-1042 total USD 149.50, VPS hosting 99.50 and backup storage 50.00."
}
```

## Quick curl examples

Register a schema:

```bash
curl -X POST http://localhost:5000/api/schemas \
  -H "Content-Type: application/json" \
  -d @examples/schemas/profile_summary.json
```

Make a validated call:

```bash
curl -X POST http://localhost:5000/api/call \
  -H "Content-Type: application/json" \
  -d "{\"schemaName\":\"profile_summary\",\"prompt\":\"Create a JSON profile summary for Roshan, a 22 year old backend developer who knows Node.js, Prisma, Express, and SQLite.\"}"
```

View failure analysis:

```bash
curl "http://localhost:5000/api/failures?limit=20"
```
