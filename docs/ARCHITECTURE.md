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

## Data flow

StatusPage → useHealth → API client → Express route → query validator → health controller → JSON → hook state. No service or persistence is needed for liveness. shared/src exports transport types only. Validate runtime inputs independently.

When restoring the original UI, capture its screens and interaction baseline first. Move styles and assets intact, mount the original shell, migrate one feature at a time and compare screenshots and drag behavior at each step.
