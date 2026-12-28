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
- Default model: `nvidia/nemotron-3.5-lightning-30b-a3b`
- Timeout: `NVIDIA_TIMEOUT_MS` (240 seconds by default)

The model and endpoint are overridable only through server-side environment variables. No NVIDIA credential is exposed to Vite or the browser.

Official provider references:

- <https://docs.api.nvidia.com/nim/reference/llm-apis>
- Check model availability with the configured NVIDIA endpoint’s `GET /models` route.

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

### Guest workflow

1. Choose Client Studio or Developer Studio and start a request. Analyze request sends only the title and request to the configured analysis service. Create manually works without an API key.
2. Edit the summary, add requirements with exact source quotes, and maintain the deliverables checklist. In Developer Studio add questions and save implementation notes. Switch to Client Studio to answer questions.
3. Click or drag sections onto the canvas. Apply property changes, reorder sections and use undo or redo. Preview desktop and mobile layouts.
4. Answer all questions, complete the checklist, keep at least one design section and confirm scope as the client. Saved scope edits reopen approval and developer review. Role, theme, selection and preview changes preserve approval.
5. Inspect revision history, copy Markdown, download Markdown or JSON, or print the handoff. Drafts are labelled before approval.

Zustand holds the active editor state. IndexedDB stores projects and unfinished intake in the current browser. Start a new request to create another project and use Projects to reopen older ones. If local storage is unavailable, export before leaving. Studio roles are workspace views, not verified identities. Guest projects never sync to PostgreSQL.

The optional PostgreSQL API is separate. Authentication and authorization are deferred. Keep project endpoints private until identity and access checks exist.

Work from a dedicated repository root. Avoid staging files from a parent home directory. See [architecture](docs/ARCHITECTURE.md), [API](docs/API.md), [decisions](docs/DECISIONS.md) and [contributor rules](AGENTS.md).
