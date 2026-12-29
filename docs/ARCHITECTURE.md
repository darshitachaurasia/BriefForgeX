# Architecture

Three npm packages share a lockfile. docs is a documentation directory. Create the following directories when code needs them.

## frontend/src

- app mounts React and composes providers. pages assemble screens. assets holds static resources and styles holds global styles and theme tokens.
- components/ui contains primitives, components/layout contains shells and components/common holds reusable compositions.
- features owns domain components, hooks and logic. projects owns saved documents, templates owns starting designs, editor owns tools, selection and undo, canvas-elements owns geometry and rendering, assets owns media, authentication owns session UI, export owns output options and ai owns future suggestions.
- api handles network calls. Shared hooks own remote loading and error state. store holds client state such as tool selection and unsaved edits. contexts supplies scoped dependencies. Keep server snapshots separate from the working document.
- types, utils, constants and config hold cross-feature types, pure helpers, stable values and runtime settings.

## backend/src

server.ts reads config and binds a port. app.ts assembles middleware and routes without listening. Requests pass through middleware, routes and validators to controllers. When behavior grows, controllers call services which use repositories for storage or integrations for external calls. models describe domain data. errors holds application errors. types, utils and constants are for shared backend concerns. Mirror frontend domain names within layers where needed.

## Round 2 data flow

BriefForgePage assembles routes in BriefShell. The brief feature owns intake, review, handoff and question screens. The editor feature owns pages, canvas rendering, element styles and zoom. The proposal feature uses the same page selection and canvas renderer in read-only mode. Shared theme variables live in frontend/src/styles.css and shell sizing in workspace.css.

The browser sends only the validated title and request through frontend/src/api/briefs.ts. The Express router runs the request validator before the controller calls BriefAnalysisService. NvidiaNimProvider handles upstream cancellation, timeouts and JSON parsing. Both the service and the browser use the shared schema and evidence checks before the draft enters Zustand. Manual creation skips the network.

The working list keeps pending and confirmed requirements separate from the original model extraction. Scope changes pass through commitProjectChange to increment the revision, clear approvals and reset proposals. The guest workspace hook restores the active project, archived projects and intake draft from IndexedDB. Older design snapshots use their original symmetric spacing unless an edge is changed.

The PostgreSQL repository and service remain separate from the guest store. The public router mounts health and brief analysis only. See [HTTP API](API.md).
