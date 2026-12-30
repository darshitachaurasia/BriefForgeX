import { toggleDeveloperDelivery } from "@/features/proposal/proposal-model";
import {
  removeSelection,
  allPages,
  addPage,
  switchPage,
} from "@/features/editor/studio-model";
import { newProposal } from "@/features/proposal/proposal-model";
import { createBrief } from "./project";
import { expect, test } from "vitest";
import { createDefaultProject } from "@/features/brief/utils/project";
import type { BriefProject } from "@/features/brief/types";
import {
  restoreSnapshot,
  approveScope,
  buildBriefMarkdown,
  canApproveScope,
  commitProjectChange,
} from "./project-workflow";

function readyProject(): BriefProject {
  return {
    ...createDefaultProject(),
    pageScopeConfirmed: true,
    title: "Community event",
    raw: "Build a website with event registration.",
    requirements: [
      {
        id: "req-1",
        name: "Event registration",
        quote: "with event registration",
        kind: "confirmed",
      },
    ],
    questions: [
      {
        id: "q-1",
        name: "Which fields are required?",
        source: "Missing from request",
        answer: "Name and email",
        example: "",
        why: "The form fields were not specified.",
      },
    ],
    blocks: [
      {
        id: "block-1",
        type: "Hero",
        title: "Community event",
        body: "Welcome",
        button: "Register",
      },
    ],
    deliverablesCompleted: ["Registration page"],
    reviewCheck: true,
    approved: true,
    analysis: {
      projectTitle: "Community event",
      originalRequest: "Build a website with event registration.",
      summary: "A website for event registration.",
      confirmedRequirements: [
        {
          id: "req-1",
          name: "Event registration",
          quote: "with event registration",
        },
      ],
      ambiguousStatements: [],
      missingDecisions: [
        {
          id: "missing-1",
          decision: "Event date",
          whyItMatters: "The date is needed before launch.",
        },
      ],
      deliverables: ["Registration page"],
      clarificationQuestions: [
        {
          id: "q-1",
          question: "Which fields are required?",
          reason: "The form fields were not specified.",
          sourceQuote: null,
        },
      ],
      inferredInformation: [
        {
          id: "inferred-1",
          statement: "The site needs a registration form.",
          rationale: "Registration is explicitly requested.",
        },
      ],
    },
  };
}

test("meaningful edits create a revision and invalidate approval without changing evidence", () => {
  const project = readyProject();
  const next = commitProjectChange(
    project,
    "Requirement edited",
    "Updated the display name",
    (current) => ({
      ...current,
      requirements: current.requirements.map((requirement) => ({
        ...requirement,
        name: "Registration capability",
      })),
    }),
  );

  expect(next.revision).toBe(project.revision + 1);
  expect(next.approved).toBe(false);
  expect(next.reviewCheck).toBe(false);
  expect(next.raw).toBe(project.raw);
  expect(next.requirements[0]?.quote).toBe(project.requirements[0]?.quote);
  expect(next.analysis?.originalRequest).toBe(
    project.analysis?.originalRequest,
  );
  expect(next.analysis?.confirmedRequirements[0]?.quote).toBe(
    project.analysis?.confirmedRequirements[0]?.quote,
  );
});

test("approval requires analyzed project, answered questions, completed deliverables, and review", () => {
  const project = readyProject();
  expect(canApproveScope(project)).toBe(false);

  const draft = { ...project, approved: false };
  expect(canApproveScope(draft)).toBe(true);
  expect(approveScope(draft).approved).toBe(true);
  expect(
    canApproveScope({
      ...draft,
      deliverablesCompleted: [],
    }),
  ).toBe(false);
  expect(
    canApproveScope({
      ...draft,
      questions: [{ ...draft.questions[0]!, answer: "" }],
    }),
  ).toBe(false);
  expect(
    canApproveScope({
      ...draft,
      analysis: undefined,
    }),
  ).toBe(false);
});

test("Markdown export contains the request, evidence, decisions, checklist and design", () => {
  const markdown = buildBriefMarkdown(readyProject());
  expect(markdown).toContain("Build a website with event registration.");
  expect(markdown).toContain(
    'Event registration (source: "with event registration")',
  );
  expect(markdown).toContain("Event date");
  expect(markdown).toContain("- [x] Registration page");
  expect(markdown).toContain("Which fields are required? — Name and email");
  expect(markdown).toContain("Hero: Community event — Welcome");
  expect(markdown).toContain("The site needs a registration form.");
});

test("reordering, undo and redo track revisions without reviving sign-off", () => {
  const start = { ...readyProject(), planReviewed: true };
  const changed = commitProjectChange(start, "Design edit", "Edited", (p) => ({
    ...p,
    blocks: [],
    selected: "",
  }));
  expect(changed.designUndo).toHaveLength(1);
  const undo = commitProjectChange(changed, "Undo", "", (p) =>
    restoreSnapshot(p, "undo"),
  );
  expect(undo.blocks).toEqual(start.blocks);
  expect(undo).toMatchObject({
    revision: 3,
    approved: false,
    planReviewed: false,
    reviewCheck: false,
  });
  const redo = commitProjectChange(undo, "Redo", "", (p) =>
    restoreSnapshot(p, "redo"),
  );
  expect(redo.blocks).toEqual([]);
  expect(redo.history.map((item) => item.revision)).toEqual([4, 3, 2]);
  expect(
    commitProjectChange(redo, "Redo", "", (p) => restoreSnapshot(p, "redo")),
  ).toBe(redo);
  const other = commitProjectChange(undo, "Different design", "", (p) => ({
    ...p,
    blocks: p.blocks.slice(),
  }));
  expect(other.designRedo).toEqual([]);
});

test("only a client can approve a reviewed, nonempty design", () => {
  const draft = { ...readyProject(), approved: false };
  expect(approveScope({ ...draft, role: "developer" }).approved).toBe(false);
  expect(approveScope({ ...draft, blocks: [] }).approved).toBe(false);
  expect(approveScope({ ...draft, reviewCheck: false }).approved).toBe(false);
  const approved = approveScope(draft);
  const changed = commitProjectChange(approved, "Reopen", "", (p) => ({
    ...p,
    deliverablesCompleted: [],
  }));
  expect(changed.approved).toBe(false);
  expect(changed.history[1]?.label).toBe("Scope approved");
});

test("handoff includes technical notes, canvas actions and history", () => {
  const project = readyProject();
  const text = buildBriefMarkdown({
    ...project,
    technicalPlan: "Validate submissions",
    history: [{ label: "Scope approved", time: "Today", detail: "Revision 1" }],
  });
  for (const value of ["Validate submissions", "Register", "Scope approved"])
    expect(text).toContain(value);
});

test("approval requires page confirmation and deliverables independently of the visible page", () => {
  const initial = readyProject();
  const project = {
    ...addPage(initial, "Details"),
    approved: false,
    reviewCheck: true,
  };
  expect(canApproveScope(project)).toBe(false);
  const confirmed = { ...project, pageScopeConfirmed: true };
  expect(canApproveScope({ ...confirmed, deliverablesCompleted: [] })).toBe(
    false,
  );
  const approved = approveScope(confirmed);
  expect(approved).toMatchObject({ approved: true, sentToDeveloper: true });
  const revised = commitProjectChange(
    { ...approved, proposal: { ...newProposal(), status: "accepted" } },
    "Edit",
    "Summary",
    (p) => ({ ...p, title: "New name" }),
  );
  expect(revised).toMatchObject({
    approved: false,
    sentToDeveloper: false,
    reviewCheck: false,
    proposal: { status: "draft" },
  });
});

test("multi-page snapshots retain inline edits, selection and page confirmation across undo and redo", () => {
  const start = createBrief({
    title: "Meetup",
    request: "Build an event registration website",
  });
  const initial = { ...start, pageScopeConfirmed: true };
  const edited = commitProjectChange(initial, "Edit", "Home", (p) => ({
    ...p,
    blocks: p.blocks.map((item) => ({ ...item, title: "Edited home" })),
  }));
  const second = switchPage(edited, allPages(edited)[1]!.id);
  const added = commitProjectChange(second, "Page added", "More", (p) =>
    addPage(p, "More"),
  );
  const restored = commitProjectChange(added, "Undo", "", (p) =>
    restoreSnapshot(p, "undo"),
  );
  expect(restored.activePageId).toBe(second.activePageId);
  expect(restored.selected).toBe(second.selected);
  expect(restored.pageScopeConfirmed).toBe(true);
  expect(allPages(restored)).toEqual(allPages(second));
  const redo = commitProjectChange(restored, "Redo", "", (p) =>
    restoreSnapshot(p, "redo"),
  );
  expect(redo.pageScopeConfirmed).toBe(false);
  const md = buildBriefMarkdown({
    ...redo,
    proposal: { ...newProposal(), scope: "Launch scope", status: "shared" },
  });
  for (const text of [
    "Edited home",
    "Event details",
    "Registration",
    "More",
    "Launch scope",
  ])
    expect(md).toContain(text);
});

test("requires explicit page confirmation even for recovered drafts", () => {
  expect(
    canApproveScope({ ...readyProject(), pageScopeConfirmed: undefined }),
  ).toBe(false);
});
test("includes technical decisions in handoff and reopens approval on edits", () => {
  const project = approveScope(readyProject());
  expect(project.approved).toBe(true);
  const technicalDetails = {
    apis: "POST /entries",
    dataModels: "Entry",
    acceptanceCriteria: "Reject duplicate entries",
  };
  const next = commitProjectChange(
    { ...project, planReviewed: true },
    "Plan",
    "Edited",
    (current) => ({ ...current, technicalDetails }),
  );
  expect(next).toMatchObject({
    approved: false,
    planReviewed: false,
    sentToDeveloper: false,
  });
  for (const value of Object.values(technicalDetails))
    expect(buildBriefMarkdown(next)).toContain(value);
});

test("a real quote alone cannot confirm an AI interpretation", () => {
  const original = readyProject();
  const generated = createBrief(
    { title: original.title, request: original.raw },
    original.analysis,
  );
  const project = { ...original, requirements: generated.requirements };
  expect(project.requirements[0]?.kind).toBe("pending");
  expect(canApproveScope(project)).toBe(false);
  const markdown = buildBriefMarkdown(project);
  expect(markdown).toContain("None confirmed");
  expect(markdown).toContain("Proposed requirements awaiting client review");
  expect(
    canApproveScope({
      ...original,
      requirements: original.requirements.map((r) => ({
        ...r,
        quote: "not in request",
      })),
    }),
  ).toBe(false);
});

test("developer progress stays separate from client scope and drops removed items", () => {
  const client = approveScope(readyProject());
  const item = client.analysis!.deliverables[0]!;
  expect(toggleDeveloperDelivery(client, item)).toBe(client);
  const dev = { ...client, role: "developer" as const };
  expect(toggleDeveloperDelivery(dev, "Other")).toBe(dev);
  const done = toggleDeveloperDelivery(dev, item);
  expect(done.developerCompleted).toEqual([item]);
  expect(done.approved).toBe(true);
  expect(done.revision).toBe(client.revision);
  expect(done.deliverablesCompleted).toEqual(client.deliverablesCompleted);
  expect(toggleDeveloperDelivery(done, item).developerCompleted).toEqual([]);
  const changed = commitProjectChange(done, "Removed", item, (p) => ({
    ...p,
    analysis: { ...p.analysis!, deliverables: [] },
  }));
  expect(changed.developerCompleted).toEqual([]);
  expect(changed.approved).toBe(false);
});

test("includes custom canvas labels in the exported design", () => {
  const project = readyProject();
  project.blocks[0]!.labels = { brand: "Neighborhood fair" };
  expect(buildBriefMarkdown(project)).toContain(
    "Canvas label: Neighborhood fair",
  );
});

test("removing a button keeps the section and supports undo, redo and export", () => {
  const start = { ...readyProject(), selected: "block-1" };
  const removed = commitProjectChange(start, "Delete", "", (p) =>
    removeSelection(p, "button"),
  );
  expect(removed.blocks).toHaveLength(1);
  expect(buildBriefMarkdown(removed)).not.toContain("[Register]");
  expect(buildBriefMarkdown(removed)).toContain("Community event — Welcome");
  const undo = restoreSnapshot(removed, "undo");
  expect(buildBriefMarkdown(undo)).toContain("[Register]");
  expect(restoreSnapshot(undo, "redo").blocks).toEqual(removed.blocks);
  expect(removeSelection(start, "block").blocks).toHaveLength(0);
  const developer = { ...start, role: "developer" as const };
  expect(removeSelection(developer, "block")).toBe(developer);
});
