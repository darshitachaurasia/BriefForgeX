# HTTP API

GET /api/v1/health checks process liveness without authentication or downstream checks. Send no query parameters. A successful request returns HTTP 200.

```json
{ "data": { "status": "ok" } }
```

Unexpected query parameters return HTTP 400.

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "Health accepts no query parameters"
  }
}
```

Unknown routes return 404 NOT_FOUND. JSON parser failures use INVALID_BODY with 400 for malformed JSON, 413 above 100 KB or 415 for unsupported encoding. Unexpected failures return 500 INTERNAL_ERROR without stack traces. Browser access uses CLIENT_ORIGIN. CORS does not authenticate clients.

## POST /api/v1/briefs/analyze

Analyzes a natural-language project request with the server-side NVIDIA NIM integration.

```json
{
  "title": "Event website",
  "request": "Build a modern event website quickly, with registration."
}
```

Success returns HTTP 200:

```json
{
  "data": {
    "projectTitle": "Event website",
    "originalRequest": "Build a modern event website quickly, with registration.",
    "summary": "Build an event website with registration.",
    "confirmedRequirements": [
      {
        "id": "r1",
        "name": "Event registration",
        "quote": "with registration"
      }
    ],
    "ambiguousStatements": [],
    "missingDecisions": [],
    "deliverables": ["Event website"],
    "clarificationQuestions": [],
    "inferredInformation": []
  }
}
```

The AI response is schema-validated by Zod. `originalRequest` must exactly match the submitted request. Every returned source quote must appear verbatim in that request. Ambiguities are never silently resolved, and inferred information remains separate from confirmed requirements.

Provider failures use stable error codes:

- `AI_NOT_CONFIGURED` (503): NVIDIA API credentials are missing.
- `AI_TIMEOUT` (504): provider timeout.
- `AI_RATE_LIMITED` (429): provider rate limit reached.
- `AI_PROVIDER_AUTH` (502): provider authentication failed.
- `AI_PROVIDER_UNAVAILABLE` (502): provider could not be reached.
- `AI_PROVIDER_ERROR` (502): provider returned another upstream error.
- `AI_INVALID_RESPONSE` or `AI_INVALID_SOURCE` (502): output was malformed or evidence could not be verified.
- `INVALID_BODY` (400): request validation failed.

## Shared project persistence

PostgreSQL is the authoritative shared data source. When `DATABASE_URL` is configured, the backend exposes:

- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `GET /api/v1/projects/:id`
- `PUT /api/v1/projects/:id`
- `POST /api/v1/projects/:id/approve`
- `DELETE /api/v1/projects/:id`

Create a project:

```json
{
  "title": "Event website",
  "originalRequest": "Build an event website with registration.",
  "summary": "Event registration website"
}
```

Synchronize an existing draft with requirements, clarifications and saved design state:

```json
{
  "title": "Event website",
  "originalRequest": "Build an event website with registration.",
  "summary": "Event registration website",
  "status": "needs_clarification",
  "approved": false,
  "requirements": [],
  "clarifications": [],
  "design": {
    "blocks": [],
    "selected": "",
    "device": "desktop"
  }
}
```

Each synchronization creates a new revision snapshot and clears approval even if the payload still carries an approved flag or status. Only the approval endpoint marks the current shared revision approved. Guest studios keep independent local projects in IndexedDB and do not call shared project routes.

Authentication and authorization are deferred. Do not expose these routes publicly until an identity boundary is implemented.
