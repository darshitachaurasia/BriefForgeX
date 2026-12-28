# Decisions

The supplied folder had no files or lockfile. npm was available with Node 24. React and Vite support the requested browser stack. Express 5 forwards rejected handler promises. Type-only contracts avoid runtime build ordering. Vitest and native fetch exercise real HTTP without a separate request library.

The temporary connectivity page makes no design assumptions. Reconcile any original checkout and its package manager before importing the BuildX UI. Defer canvas and state libraries until the existing editor and interaction requirements are known.

## Pending approval

- SQLite simplifies local setup but complicates multi-instance writes. PostgreSQL supports concurrent shared editing workflows with more operational overhead. Review hosting, backup and concurrency needs before choosing.
- Managed identity reduces session maintenance but adds provider coupling and quota limits. Self-hosted authentication gives more control and more security maintenance. Review client access and sharing requirements before choosing.
- Define export formats and asset storage limits before selecting integrations. Evaluate Adaptation AI later behind a backend interface after reviewing consent, data handling and free-tier costs. No provider is configured.

## Approved studio redesign

The Client Studio now proposes editable page drafts from the brief; page scope is explicitly confirmed by the client. The visual editor supports per-page blocks, direct text editing, layer selection, style values and drag-to-reorder, with preview and pending decision status. The Developer Studio uses the same studio design system and adds a proposal workspace, client details, read-only page previews and technical questions. Existing source-linked extraction, copy/export and API architecture are retained.

This is a frontend review implementation. The new page metadata, client profile, and proposal are stored in the current IndexedDB guest draft. Cross-device client/developer synchronization, authenticated ownership, and shared persistence of these additional fields must be connected through the existing PostgreSQL project API before a production collaboration claim. The role toggle is a local demo switch, not authorization. Proposal acceptance records UI status, not a payment or legal signature.

## Workspace polish and new requests

Use an independent Inkloom-inspired near-neutral cream, charcoal and orange palette, with white, lightly bordered cards, generous separation and no decorative shadows. Bundle Instrument Sans and Jost locally. Preserve the approved studio column structure; group navigation, page scope, design properties, decision alerts and proposal sections into separate cards.

An empty client workspace opens the new-project request form. Generating a new brief archives the previous project in IndexedDB and assigns a stable local ID to the new project. Existing single-draft data is restored without a database migration. My projects lets clients reopen prior drafts, and the New project action remains available. These projects are local guest drafts, not synchronized shared PostgreSQL records.

## Approved usability review

Use a white header, pale near-neutral background, restrained orange actions, and aligned card spacing. First-time visitors select a role; clients land on the request form, while developers enter their incoming-project list. Secondary navigation stays collapsed. The request form separates the input from the guidance steps. Its heading spans its own grid row, so navigation, the form, and guidance cards share the same top edge and 24px desktop gutters. Shared components standardize iconography, spacing, and typography across screens. The client's generated website has its own editable palette rather than matching the editor chrome.

Replace the small native HTML drag handle with pointer-captured section movement, an insertion indicator and a drag label. Text remains directly editable. Move up/down buttons and arrow keys on the handle provide alternatives to dragging. Page creation is available inside the page list. This is a responsive block-flow editor; section order and layout properties are editable without requiring arbitrary absolute coordinates.

Reference patterns: Nielsen Norman Group usability heuristics (recognition, consistency, visibility of system status); Notion's documented block handle; W3C WCAG 2.5.7 non-drag alternatives. These inform interaction patterns, not copies of their interfaces.

The request workspace hides the previous project's section links and open decisions, while retaining a direct return action and My projects. Its desktop sidebar uses normal document scrolling; the mobile drawer still scrolls independently if necessary. Primary actions and notification counts use white text over a deeper orange (#C84915, approximately 4.75:1 contrast); the vivid brand accent is retained for highlights and disabled primary actions use neutral colors. Generated site palettes remain independent.
