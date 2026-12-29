# HackTheFuture Round 2 review

## What changed

The original template editor now starts from a project request. Client Studio supports a manual draft or a server-side Nemotron analysis. The overview separates requirements, ambiguity, missing decisions, inferred information, deliverables and questions. The client compares proposals with immutable source quotations, edits wording and records decisions before approval. A developer edit to a requirement returns it to client review.

Suggested pages start unconfirmed. The design uses project content and editable layout suggestions. The client can add pages, edit text in place, drag sections, adjust individual edges and preview at desktop or mobile width. Developer Studio reads the selected design and client profile, keeps technical questions in Questions and provides an implementation plan, estimate, stack, milestones, risks and agreement terms.

Developer Studio opens Project proposal. The status action leads to incoming projects, unanswered questions or requirements depending on the current brief. Only Client Studio offers answer fields. Developers can ask questions and read saved responses. Agreement terms expand within the proposal. The former agreement URL opens the same workspace.

The developer Deliverables panel tracks work against the brief. Checking off work persists locally without changing the client checklist or approval. Editing the list itself changes scope and requires renewed review.

Both studios share the same [guest workspace](ARCHITECTURE.md). The planned authenticated collaboration remains deferred. Launch the app with the [README instructions](../README.md) and use one browser profile for both roles.

## Validation performed

- 81 Vitest tests across 13 files passed. Coverage includes exact quote matching, pending requirements, approval invalidation, proposed pages, undo, zoom, workspace recovery, provider errors and private project routes.
- A live synthetic library request through the guest UI returned HTTP 200 with two pending requirements, one ambiguity, four missing decisions and four clarification questions. Both requirement quotes matched. Counts vary by request and model.
- A separate Chromium run with a controlled provider exercised rate limiting, retry, editing analysis, copying before approval, confirming evidence, renaming and completing a deliverable, answering a question, approval and reopening a project.
- Manual guest checks covered empty input, loading, malformed output, network failure, manual fallback, a brand clarification, saved answers, both legacy IndexedDB formats, technical planning, proposal feedback, acceptance, reload, Markdown and JSON downloads, print and approval invalidation.
- Chromium screenshots and interaction checks used 100% zoom at 1366×768, 1440×900, 1536×864 and 1920×1080. Both studios also ran with 96 pixels less height to approximate browser chrome. The populated test projects had no horizontal document overflow. The properties area scrolls on short displays.

## Limits

- Evidence validation is case-sensitive substring matching. It cannot establish intent or guarantee complete model coverage. Existing saved review states are preserved. Check older drafts before sharing.
- Optional topic suggestions use English keywords and can miss context or repeat a topic. Users choose which extra questions to add. A manual draft performs no model extraction.
- Browser storage is device and origin specific. Clearing it can erase projects. Export a copy before leaving a shared device. JSON may include client contact details.
- Proposal acceptance is a local review state. No legal signature, payment, public sharing, production collaboration, logo generation or Adaptation AI is provided. Remote submission URLs were outside this validation.
