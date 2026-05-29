# LLM Output Validator & Schema Enforcer

A production-style Node.js backend that makes LLM responses safer and more predictable by enforcing structured JSON output.

Large language models are powerful, but their responses are not always valid JSON, not always complete, and not always shaped the way an application expects. This project solves that problem by storing reusable response schemas, injecting the selected schema into the LLM system prompt, validating the model response with Zod, retrying invalid outputs, and logging every call and failure for observability.

## What This Project Does

This API acts as a validation layer between your application and an LLM provider.

Instead of calling an LLM directly and hoping the response matches your expected format, you can:

1. Register a JSON schema in the database.
2. Send a prompt with a `schemaId` or `schemaName`.
3. Let the backend call OpenRouter with schema instructions.
4. Parse the LLM response safely as JSON.
5. Validate the parsed response using Zod.
6. Retry invalid responses up to 3 times with correction prompts.
7. Store call logs, validation failures, latency, and estimated token usage.

The result is a cleaner backend pattern for building AI features that need reliable structured output.

## Example Use Cases

- Extracting structured data from user text
- Generating API-ready JSON from prompts
- Validating AI-generated profiles, summaries, reports, or classifications
- Enforcing response contracts before saving data to a database
- Tracking LLM reliability and schema failure patterns
- Building safer AI workflows for dashboards, CRMs, SaaS tools, and internal automation

## Example Schemas And Test Prompts

Example schemas are included in:

```text
examples/schemas/
```

The repo includes schemas for:

- `profile_summary`
- `support_ticket_classification`
- `invoice_extraction`

Test prompts are included in:

```text
examples/test-prompts.md
```

Those prompts include normal cases and prompts designed to trigger correction retries, so the validation and failure logging behavior can be demonstrated during review.

## Tech Stack

- Node.js
- Express.js
- SQLite
- Prisma ORM
- Zod
- OpenRouter API
- Axios
- Winston logger
- Helmet
- CORS
- Express rate limiting
- dotenv

## Core Features

- Professional Express folder structure
- ES modules only, no TypeScript
- SQLite database managed by Prisma
- Schema registry for reusable JSON schemas
- Validated LLM call endpoint
- Safe JSON parsing for messy model responses
- Runtime validation using Zod
- Automatic retry loop for invalid responses
- Correction prompts after parse or validation failures
- Centralized error handling
- Request logging with Winston
- Failure logging for debugging and analysis
- Metrics endpoint for call and validation stats
- Health check endpoint for deployment checks
- Environment-based configuration

## Project Structure

```text
src/
  app.js
  server.js
  config/
    env.js
    logger.js
    prisma.js
  controllers/
    callController.js
    failureController.js
    metricsController.js
    schemaController.js
  middleware/
    asyncHandler.js
    errorHandler.js
    notFoundHandler.js
    requestLogger.js
    validateRequest.js
  routes/
    callRoutes.js
    failureRoutes.js
    healthRoutes.js
    metricsRoutes.js
    schemaRoutes.js
  services/
    failureService.js
    llmService.js
    metricsService.js
    openRouterService.js
    schemaService.js
  utils/
    AppError.js
    jsonParser.js
    tokenEstimator.js
    zodSchemaBuilder.js
  validators/
    callValidator.js
    schemaValidator.js
prisma/
  schema.prisma
  migrations/
```

## Database Models

### SchemaRegistry

Stores reusable JSON schemas that can be used to validate LLM responses.

Important fields:

- `id`
- `name`
- `description`
- `schemaJson`
- `createdAt`
- `updatedAt`

### CallLog

Stores each LLM call, including whether it passed validation.

Important fields:

- `requestId`
- `schemaId`
- `model`
- `prompt`
- `rawResponse`
- `parsedOutput`
- `isValid`
- `retries`
- `latencyMs`
- `estimatedPromptTokens`
- `estimatedCompletionTokens`

### FailureLog

Stores parse errors, schema validation errors, and provider errors.

Important fields:

- `callLogId`
- `schemaId`
- `attempt`
- `errorType`
- `message`
- `rawResponse`
- `validationErrors`

## Request Flow

```text
Client
  -> POST /api/call
  -> Fetch schema from SQLite
  -> Convert schema to Zod validator
  -> Add schema to LLM system prompt
  -> Call OpenRouter
  -> Parse JSON safely
  -> Validate parsed output
  -> Retry with correction prompt if invalid
  -> Store call log and failures
  -> Return validated output or validation errors
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file:

```bash
cp .env.example .env
```

Then update `OPENROUTER_API_KEY` with your real OpenRouter API key.

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Run Database Migration

```bash
npm run prisma:migrate
```

### 5. Start The Server

```bash
npm run dev
```

For production-style startup:

```bash
npm start
```

The server runs on:

```text
http://localhost:5000
```


## API Endpoints

### Health Check

```http
GET /health
```

Returns server status, uptime, and timestamp.

### Create Schema

```http
POST /api/schemas
```

Registers a JSON schema that can be used later for LLM response validation.

Request body:

```json
{
  "name": "profile_summary",
  "description": "Validates a user profile summary",
  "schemaJson": {
    "type": "object",
    "required": ["name", "age", "skills"],
    "properties": {
      "name": { "type": "string" },
      "age": { "type": "integer" },
      "skills": {
        "type": "array",
        "items": { "type": "string" }
      }
    }
  }
}
```

### List Schemas

```http
GET /api/schemas
```

Returns all registered schemas, ordered by newest first.

### Make A Validated LLM Call

```http
POST /api/call
```

Calls OpenRouter, validates the response against the selected schema, and retries invalid output up to 3 attempts.

Request body:

```json
{
  "schemaName": "profile_summary",
  "model": "openai/gpt-4o-mini",
  "prompt": "Create a profile summary for a backend developer named Anaya who is 28 and knows Node, Prisma, and SQLite."
}
```

You can also use `schemaId` instead of `schemaName`.

Successful response shape:

```json
{
  "success": true,
  "data": {
    "requestId": "uuid",
    "schemaId": "uuid",
    "schemaName": "profile_summary",
    "model": "openai/gpt-4o-mini",
    "isValid": true,
    "output": {
      "name": "Anaya",
      "age": 28,
      "skills": ["Node", "Prisma", "SQLite"]
    },
    "validationErrors": null,
    "retries": 0,
    "latencyMs": 1200,
    "estimatedTokens": {
      "prompt": 150,
      "completion": 40,
      "total": 190
    }
  }
}
```

### Metrics

```http
GET /api/metrics
```

Returns aggregate system metrics:

- total schemas
- total calls
- valid calls
- failed calls
- validation success rate
- total failure events
- average latency
- estimated token usage

### Failure Analysis

```http
GET /api/failures
```

Returns recent failure logs with schema and call details.

Optional query:

```http
GET /api/failures?limit=20
```

## Validation Behavior

The system handles three main failure types:

- `JSON_PARSE_ERROR`: the model returned malformed JSON.
- `SCHEMA_VALIDATION_ERROR`: the JSON parsed correctly but did not match the schema.
- `OPENROUTER_ERROR`: the provider request failed or the API key is missing.

When a response fails, the backend adds a correction prompt and retries until the output is valid or the maximum attempt count is reached.

## Correction Prompt Design

The correction loop is implemented in `src/services/llmService.js`.

Initial requests use a strict system message with three constraints:

- The model acts as a JSON API.
- The response must contain only a JSON object with no markdown or commentary.
- The response must match the selected JSON schema exactly.

If parsing fails, the next user message includes the invalid response and the JSON parse error, then asks the model to return valid JSON only. If schema validation fails, the next user message includes the invalid response and the Zod validation issues, then asks for corrected JSON.

The retry limit is intentionally small: `MAX_ATTEMPTS = 3`. This prevents runaway provider calls while still giving the model a chance to fix common problems such as extra prose, missing fields, wrong enum values, or invalid types.

## Injection Strategy Comparison

I tested three prompt injection strategies while building the project:

| Strategy | Result | Notes |
| --- | --- | --- |
| User prompt only | Least reliable | The model often answered naturally or added prose when the user prompt asked for an explanation. |
| System prompt with schema only | Better | JSON shape improved, but invalid outputs still happened when the user prompt requested conflicting formatting. |
| System prompt plus correction retries | Best | The system could recover from malformed JSON, missing fields, extra fields, and enum/type mismatches in many cases. |

The final implementation uses the third strategy. The schema is injected into the system message before the user prompt, and invalid responses are followed by targeted correction messages that include the concrete parser or validation failure.

## Failure Logging Approach

Every failed attempt is stored in the `FailureLog` table with:

- `schemaId`
- `attempt`
- `errorType`
- `message`
- `rawResponse`
- `validationErrors`

After the call finishes, failures from that request window are linked to the final `CallLog`. This makes it possible to inspect both the final result and the intermediate invalid attempts. The `/api/failures` endpoint exposes recent failure events for analysis, while `/api/metrics` gives an aggregate view of reliability.

This is useful because a successful final call can still contain valuable failure data. For example, if attempt 1 fails because `age` was returned as a string and attempt 2 succeeds, the system still records that mismatch for later schema and prompt analysis.

## Loom Walkthrough Checklist

A 3-4 minute demo video should show:

1. Start the server with `npm run dev`.
2. Register an example schema with `POST /api/schemas`.
3. Make a call using a correction-trigger prompt from `examples/test-prompts.md`.
4. Show the response, including `retries`, `isValid`, and any final `validationErrors`.
5. Open `/api/failures?limit=20` to show recorded parse or validation failures.
6. Open `/api/metrics` to show aggregate validation statistics.

## Reflection

The hardest schemas to enforce reliably are schemas that require reasoning beyond surface formatting. Deeply nested objects, long arrays of objects, strict enum choices, numeric constraints, and fields that require calculation are harder than flat string/object schemas. The model may produce valid JSON while still misunderstanding a business rule, such as choosing the wrong category or calculating a total incorrectly.

The system handles recoverable failures by retrying with a correction prompt that includes the exact parse or validation error. If the LLM fundamentally cannot produce the required output after 3 attempts, the API returns a failed validation response with status `422`, stores the final call log, and keeps the failure records available through `/api/failures`. In other words, the system does not silently accept bad output; it makes the failure explicit and inspectable.

## Supported Schema Features

The schema-to-Zod utility supports a practical subset of JSON Schema:

- `object`
- `array`
- `string`
- `number`
- `integer`
- `boolean`
- `null`
- `required`
- `properties`
- `items`
- `enum`
- `minimum`
- `maximum`
- `minLength`
- `maxLength`
- `nullable`
- `additionalProperties`

This keeps the implementation approachable while still covering common structured-output use cases.

## Logging

Winston writes logs to:

```text
logs/combined.log
logs/error.log
```

Request logs include:

- HTTP method
- route path
- status code
- request latency

Failure logs are stored in SQLite and can be inspected through `/api/failures`.

## Scripts

```bash
npm run dev
npm start
npm run prisma:generate
npm run prisma:migrate
npm run prisma:studio
```

## Notes

- This project uses JavaScript only.
- The app uses ES modules through `"type": "module"`.
- `OPENROUTER_API_KEY` must be configured before real LLM calls will work.
- Token usage is estimated locally and is not provider-billed token data.
- SQLite is suitable for local development and small deployments. For larger production workloads, the Prisma models can be moved to PostgreSQL with minimal service-layer changes.
