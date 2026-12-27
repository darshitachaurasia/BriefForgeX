# BriefForgeX engineering rules

Inspect the current tree, requirements, README, lockfile, scripts and affected UI before edits. Preserve BuildX visuals, theme, interactions and working behavior. Explain migrations first. Obtain approval before destructive changes, major stack changes, paid dependencies, database or auth provider selection, pushes and deployments. Explain tradeoffs first. Prefer free tiers. Never commit credentials or log sensitive inputs. Keep Adaptation AI deferred.

Use npm workspaces, strict TypeScript, named exports where practical, PascalCase React components and types, camelCase variables/functions and kebab-case non-component filenames. Use @/ for frontend source and @bfx/shared for portable contracts. Use explicit .js relative imports in Node ESM. Avoid any, duplication, large files, speculative abstractions, unnecessary dependencies and empty scaffolding. Apply SOLID, DRY and KISS.

Follow [the directory and domain map](docs/ARCHITECTURE.md). Keep pages thin and domain code inside features. Share reusable UI deliberately. Centralize HTTP in api. Keep remote state separate from editor state. Never import backend internals into the browser.

Keep Express app construction separate from startup. Routes wire middleware and controllers. Validators check untrusted input. Controllers translate HTTP, services own business rules, repositories own persistence and models define data. Use interfaces at persistence and external boundaries when useful. Validate environment settings, retain CORS, Helmet and safe logging, use versioned endpoints and consistent response envelopes with appropriate status codes. Return async promises to Express 5 for centralized error handling.

Add tests for changed behavior. Run npm run format, npm run lint, npm run typecheck, npm test and npm run build. Update docs, examples and lockfile when relevant. Report failures and unverified behavior.
