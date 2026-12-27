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
