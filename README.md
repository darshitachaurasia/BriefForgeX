# BriefForgeX

BuildX visual design editor for clients who want to customize templates by dragging and dropping elements. This checkout contains a connectivity screen and API foundation. No original BuildX UI was present.

## Local development

Use Node 24 and npm 11 at the project root.

```powershell
npm ci
Copy-Item .env.example .env
npm run dev
```

Copy the example only on first setup. Defaults also work without a file. Open http://localhost:5173 and look for “API online”. The server reads PORT and CLIENT_ORIGIN. Set VITE_API_ORIGIN to the public API origin before building. Vite exposes VITE_ values to browsers. Keep secrets out of them.

Run `npm run format` to rewrite formatting. CI runs `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Serve frontend/dist as static files and run `npm start -w backend` with environment variables injected after building. shared/dist contains declarations only.

Work from a dedicated repository root. Avoid staging files from a parent home directory. See [architecture](docs/ARCHITECTURE.md), [API](docs/API.md), [decisions](docs/DECISIONS.md) and [contributor rules](AGENTS.md).
