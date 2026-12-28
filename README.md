# BriefForgeX

BuildX visual design editor for clients who want to customize templates by dragging and dropping elements. This checkout contains the migrated BuildX-style BriefForgeX UI and a server-side AI brief analysis foundation.

## Local development

Use Node 24 and npm 11 at the project root.

```powershell
npm ci
npm run prisma:generate -w backend
Copy-Item .env.example .env
npm run dev
```

Copy the example only on first setup. Defaults also work without a file. Open http://localhost:5173. The server reads PORT and CLIENT_ORIGIN. Set VITE_API_ORIGIN to the public API origin before building. Vite exposes VITE_ values to browsers. Keep secrets out of them.

Run `npm run format` to rewrite formatting. CI runs `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Serve frontend/dist as static files and run `npm start -w backend` with environment variables injected after building. shared/dist contains declarations only.

## NVIDIA brief analysis

Set `NVIDIA_API_KEY` in `.env` to enable `POST /api/v1/briefs/analyze`. The server uses NVIDIA's OpenAI-compatible NIM chat completions endpoint by default:

- Base URL: `https://integrate.api.nvidia.com/v1`
- Endpoint: `POST /chat/completions`
- Default model: `meta/llama-3.3-70b-instruct`
- Timeout: `NVIDIA_TIMEOUT_MS` (30 seconds by default)

The model and endpoint are overridable only through server-side environment variables. No NVIDIA credential is exposed to Vite or the browser.

Official provider references:

- <https://docs.api.nvidia.com/nim/reference/llm-apis>
- <https://docs.api.nvidia.com/nim/reference/meta-llama-3_3-70b-instruct>

## PostgreSQL and local recovery

Set `DATABASE_URL` to a PostgreSQL connection string. Generate the Prisma client and deploy migrations:

```powershell
npm run prisma:generate -w backend
npm run prisma:migrate:deploy -w backend
```

For a local development database:

```powershell
npm run prisma:migrate:dev -w backend
```

The frontend uses IndexedDB for autosave and draft recovery. PostgreSQL remains the authoritative shared source; IndexedDB never replaces server synchronization. Authentication and authorization are intentionally deferred.

Work from a dedicated repository root. Avoid staging files from a parent home directory. See [architecture](docs/ARCHITECTURE.md), [API](docs/API.md), [decisions](docs/DECISIONS.md) and [contributor rules](AGENTS.md).
