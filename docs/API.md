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

Accepts a title of 1–120 characters and a natural-language request of 10–20,000 characters after trimming. The server sends these fields to NVIDIA NIM. Manual creation runs entirely in the browser.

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
    "ambiguousStatements": [
      {
        "id": "a1",
        "statement": "The deadline is vague",
        "quote": "quickly",
        "reason": "No date is given"
      }
    ],
    "missingDecisions": [
      {
        "id": "m1",
        "decision": "Registration fields",
        "whyItMatters": "Defines the data to collect"
      }
    ],
    "deliverables": ["Event website"],
    "clarificationQuestions": [
      {
        "id": "q1",
        "question": "When should the site launch?",
        "reason": "Set a deadline",
        "sourceQuote": "quickly"
      }
    ],
    "inferredInformation": []
  }
}
```

The AI response is schema-validated by Zod. `originalRequest` must exactly match the submitted request. Every returned source quote must appear verbatim in that request. The server supplies the submitted title and original request when omitted by the model and rejects conflicting values. Review interpretations separately from verified quotes. Inferences contain an id, statement and rationale. Guest edits, answers, proposed pages, technical plans, approvals and exports stay in the browser.

The existing response field named **confirmedRequirements** carries source-linked model extractions. It does not record client approval. The browser stages each new extraction as pending, even with a valid quote. Only client-confirmed items enter the confirmed section of the Markdown and JSON exports. The JSON requirements list also includes pending entries with their review status. Approval, question answers and checklist state are local operations.

Provider failures use stable error codes:

- `AI_NOT_CONFIGURED` (503): NVIDIA API credentials are missing.
- `AI_TIMEOUT` (504): provider timeout.
- `AI_RATE_LIMITED` (429): provider rate limit reached.
- `AI_PROVIDER_AUTH` (502): provider authentication failed.
- `AI_PROVIDER_UNAVAILABLE` (502): provider could not be reached.
- `AI_PROVIDER_ERROR` (502): provider returned another upstream error.
- `AI_INVALID_RESPONSE` or `AI_INVALID_SOURCE` (502): output was malformed or evidence could not be verified.
- `INVALID_BODY` (400): request validation failed.

- AI_MODEL_UNAVAILABLE (502) indicates an unavailable model or provider endpoint.

## Project persistence

Project collection, item and approval routes under /api/v1/projects return HTTP 404 even when DATABASE_URL is set. No project controller is registered until authentication and ownership checks are available. Browser role selection provides no server authorization.
