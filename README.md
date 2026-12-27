# BriefForgeX

From vague requests to build-ready briefs. A BuildX HackTheFuture project that helps non-technical clients and developers agree on the requirements, design and scope of a web project.

## Original interactive prototype

The original Round 1 frontend is preserved, unmodified, in `frontend/prototype/`. It is a functional browser-only demo, not yet a React application or production backend.

- Client Studio: intake, source-linked sample requirements, clarifications, visual block editor, approval.
- Developer Studio: requirements register, evidence, technical plan, shared brief.
- Shared flow: revision history, browser-local demo persistence, and handoff exports.
- Responsive navy/cream theme, restrained red accents, light/dark modes.

Run the prototype locally from the repository root:

```bash
python3 -m http.server 8080 --directory frontend/prototype
```

Open [http://localhost:8080](http://localhost:8080). On Windows, use `py -m http.server 8080 --directory frontend/prototype` if Python is installed as `py`.

The [original private preview](https://briefforgex-screen-prototype.shapedblade4.chatgpt.site) also remains available to the owner.

## Development

Read [AGENTS.md](AGENTS.md) before implementing the next phase. Keep the original prototype as a UI/UX and behavior reference while breaking the production frontend into reusable components, pages and features, and the backend into MVC, service and repository layers.

The existing analysis is simulated and the storage is localStorage. Real AI extraction, server persistence, authentication and authorization, and deployment have not been implemented. The previously proposed stack was Next.js/React, TypeScript, Tailwind, dnd-kit, Zod, Zustand + IndexedDB, and NVIDIA NIM/Nemotron. Confirm final stack choices and free-tier constraints before adding dependencies. Adaptation AI is planned for Round 3.

## Repository

```text
BriefForgeX/
├── frontend/
│   └── prototype/
│       ├── index.html
│       ├── styles.css
│       └── app.js
├── AGENTS.md
├── README.md
└── .gitignore
```

Build the production foundation in a separate branch. The source of the original demo should remain available for comparison throughout development.
