# BriefForgeX

BriefForgeX turns a natural-language request into a reviewable brief, editable visual design and developer proposal. Client Studio and Developer Studio share one guest workspace in the current browser.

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

The server retains the submitted title and request, checks the response schema and verifies each evidence quote against the request. Review generated interpretations before approving. On network, timeout or validation errors, use **Retry** or **Create manually**. Manual drafts use your request without contacting NVIDIA.

## PostgreSQL and local recovery

No database or login is required. Project routes remain unregistered even with DATABASE_URL configured. Prisma models, migrations, repository and service tests are retained for future authorized sharing. Do not run migrations for a guest demo.

### Guest workflow

1. Choose Client Studio and start a new project. Generate project brief sends the title and request to the configured analysis service. Create manually works without an API key.
2. Use **Copy complete brief** immediately for Markdown. Save title, summary, requirement and analysis note edits. Quotes remain attached to the original request. Answer questions and complete the deliverables checklist.
3. In Page scope, enter client details and confirm the proposed pages. In Design, drag sections by their handles, edit text inline or use Block properties. Undo and redo span pages.
4. In Review & export, approve the scope to send it to Incoming projects on this device. Switch to Developer Studio to inspect the read-only design, edit requirements, ask questions and document the implementation plan, API endpoints, data models and acceptance criteria. Save the plan before navigating away. Scope edits require renewed client approval and return any previous proposal to draft.
5. Fill in the project proposal, including milestones and terms, then share it. In Client Studio, open Developer proposal to request changes or accept. Use the handoff to print or download the revision. Markdown includes every page, and structured JSON also includes client details. Review the file before sharing it.

Zustand holds the active editor state. IndexedDB stores projects and unfinished intake in the current browser. Start a new request to create another project and use Projects to reopen older ones. If local storage is unavailable, export before leaving. Studio roles are workspace views, not verified identities. Guest projects never sync to PostgreSQL.

For a recovery check, reload, reopen the first project and compare the saved answers and exported plan. Change the summary after acceptance and verify that approval clears and the proposal returns to draft. Acceptance records a local status only. Cross-device collaboration, legal signatures, payments and Adaptation AI are outside this release.

Work from a dedicated repository root. Avoid staging files from a parent home directory. See [architecture](docs/ARCHITECTURE.md), [API](docs/API.md), [decisions](docs/DECISIONS.md) and [contributor rules](AGENTS.md).
