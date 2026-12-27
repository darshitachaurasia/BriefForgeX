# BriefForgeX engineering guidelines

## Product and scope

BriefForgeX converts vague client requests into evidence-linked, build-ready briefs. Client Studio supports intake, clarifications, visual block editing and scope approval. Developer Studio supports evidence-backed requirements, technical planning, blockers and a shared handoff; revisions invalidate stale approvals. Preserve the existing navy/cream theme, restrained red, light/dark modes, responsive layouts and meaningful interactions. Keep the Round 1 prototype in `frontend/prototype/` unchanged unless explicitly approved.

Do not claim simulated flows are real AI. Extract only source-supported facts; flag gaps as questions and preserve the original request. Adaptation AI is a planned Round 3 feature. Use free-tier or local tooling; ask before paid services, destructive changes, major framework changes, or deployment.

## Structure and responsibilities

Plan the production structure before moving or creating files. Prefer TypeScript. The proposed frontend stack is Next.js/React, Tailwind, dnd-kit, Zod and Zustand; inspect and explain final choices before installing dependencies. Keep an independent backend with MVC + service + repository layers.

```text
frontend/
  prototype/               # unchanged original reference
  src/
    app/                   # app setup and router; Next.js routes when chosen
    assets/
    components/
      ui/
      layout/
      common/
    pages/                 # thin page/view composition, only if router supports it
    features/              # intake, briefs, clarifications, editor, approval, handoff
    api/                   # typed network clients
    hooks/
    contexts/
    store/
    types/
    utils/
    constants/
    config/
    styles/
backend/
  src/
    config/
    controllers/
    services/
    repositories/
    models/
    routes/
    middleware/
    validators/
    integrations/
    errors/
    types/
    utils/
    constants/
    app.ts
    server.ts
  tests/
shared/
  types/
  schemas/
  constants/
docs/
```

Create only folders/files actually needed. Avoid empty placeholder layers and premature abstraction. If using Next.js App Router, compose route pages in `app/` and keep reusable domain views in `features/` rather than creating a conflicting router directory. Keep pages thin, shared UI generic, and feature state near its domain. Keep API calls centralized and separate server state from canvas/editor state.

Backend flow: route -> middleware/validation -> controller -> service -> repository -> model/database. Controllers handle HTTP; services own business rules; repositories own persistence. Separate `app.ts` (export testable server app) from `server.ts` (startup). Centralize error mapping, request validation, environment validation, logging, security and API response shapes. Use versioned API routes, appropriate HTTP status codes and health checks. Keep AI/storage integrations behind testable interfaces when useful.

## Coding conventions

- Strict TypeScript, meaningful identifiers, PascalCase components/types, camelCase functions/variables, consistent kebab-case other filenames.
- Keep functions and components cohesive; prefer composition, SOLID, DRY and KISS without over-engineering.
- Use named exports when practical, clear boundaries, path aliases as needed, ESLint and Prettier.
- No hardcoded secrets, unnecessary dependencies, untyped `any`, duplicated business rules or oversized modules. Use `.env.example` for required variables only.
- Accessibility: semantic elements, keyboard navigation, visible focus, labels, contrast, responsive behavior, and meaningful loading/error/empty states.
- Add tests for key behavior, including clarification completion, approval invalidation, revision state, validation and authorization.
- Verify changes with relevant lint, typecheck, tests and build commands. Report what ran and what remains unverified. Never claim a check passed unless it did.

## Workflow

1. Inspect existing source and project constraints; propose migration and architecture decisions first.
2. Preserve the original prototype. Implement foundation in a new branch, then migrate one flow at a time while comparing with the prototype.
3. Document setup, decisions, API contracts and feature boundaries in README and docs.
4. Do not implement unrelated features. Ask before destructive operations, a paid service, or a major technology choice.
5. Use clear commit messages; make small reviewable changes; do not publish, deploy or expose private code without explicit authorization.
