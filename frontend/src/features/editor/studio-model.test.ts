import { describe, expect, it } from "vitest";
import { createDefaultProject } from "@/features/brief/utils/project";
import {
  addPage,
  activePage,
  defaultBlockStyle,
  elementStyle,
  spacingSides,
  allPages,
  proposePages,
  reorderBlocks,
  moveBlockAt,
  sectionDropTarget,
  switchPage,
} from "./studio-model";
import type { BriefAnalysis } from "@bfx/shared";

const analysis: BriefAnalysis = {
  projectTitle: "Campus Connect",
  originalRequest: "Build a modern event website with registration",
  summary: "Event website",
  confirmedRequirements: [],
  ambiguousStatements: [],
  missingDecisions: [],
  deliverables: ["Registration", "Contact page"],
  clarificationQuestions: [],
  inferredInformation: [],
};
describe("studio page scope", () => {
  it("proposes multiple relevant pages without confirming scope", () => {
    expect(proposePages(analysis).map((p) => p.name)).toEqual([
      "Home",
      "Event details",
      "Registration",
      "Contact",
    ]);
    expect(createDefaultProject().pageScopeConfirmed).not.toBe(true);
  });
  it("saves edits per page on switching, and supports an arbitrary new page", () => {
    const pages = proposePages(analysis);
    const first = pages[0]!;
    let project = {
      ...createDefaultProject(),
      designPages: pages,
      activePageId: first.id,
      blocks: first.blocks,
      selected: first.blocks[0]!.id,
    };
    project = {
      ...project,
      blocks: project.blocks.map((b) => ({ ...b, title: "Edited" })),
    };
    const next = switchPage(project, pages[1]!.id);
    expect(next.blocks[0]?.title).toBe("Event details");
    expect(allPages(next)[0]?.blocks[0]?.title).toBe("Edited");
    const added = addPage({ ...next, pageScopeConfirmed: true }, "FAQ");
    expect(allPages(added).at(-1)?.name).toBe("FAQ");
    expect(added.blocks).toEqual([]);
    expect(added.pageScopeConfirmed).toBe(false);
  });
  it("reorders blocks by identity without changing source array", () => {
    const blocks = proposePages(analysis)[0]!.blocks;
    expect(reorderBlocks(blocks, blocks[0]!.id, blocks[1]!.id)[1]?.id).toBe(
      blocks[0]?.id,
    );
    expect(blocks[0]?.type).toBe("Hero");
  });
});

it("inserts sections at explicit drop boundaries and preserves no-op identity", () => {
  const original = proposePages(analysis)[0]!.blocks;
  const a = original[0]!;
  const b = original[1]!;
  const c = { ...a, id: "third" };
  const blocks = [a, b, c];
  expect(moveBlockAt(blocks, a.id, c.id, "after")).toEqual([b, c, a]);
  expect(moveBlockAt(blocks, c.id, a.id, "before")).toEqual([c, a, b]);
  expect(moveBlockAt(blocks, a.id, b.id, "before")).toBe(blocks);
  expect(moveBlockAt(blocks, a.id, "missing", "after")).toBe(blocks);
});

it("does not propose a duplicate landing page beside Home", () => {
  expect(
    proposePages({
      ...analysis,
      deliverables: ["Landing page", "Home page", "Contact page"],
    }).map((p) => p.name),
  ).toEqual(["Home", "Event details", "Registration", "Contact"]);
});

it("respects a single-page request and excludes unwanted registration", () => {
  const pages = proposePages({
    ...analysis,
    originalRequest: "A single-page event website without registration.",
  });
  expect(pages).toHaveLength(1);
  expect(JSON.stringify(pages)).not.toContain("Register now");
});

it("previews the active page with current edits and falls back for legacy drafts", () => {
  const pages = proposePages(analysis);
  const page = pages[1]!;
  const blocks = page.blocks.map((block) => ({
    ...block,
    title: "Updated by client",
  }));
  const current = allPages({
    ...createDefaultProject(),
    activePageId: page.id,
    blocks,
    designPages: pages,
  });
  expect(activePage(current, page.id)?.blocks[0]?.title).toBe(
    "Updated by client",
  );
  expect(activePage(current, "missing")?.id).toBe(pages[0]?.id);
  expect(activePage([])).toBeUndefined();
});

it("reads legacy spacing and retains independent edge values", () => {
  const original = {
    ...defaultBlockStyle,
    margin: 3,
    paddingX: 7,
    paddingY: 4,
  };
  expect(spacingSides(original, "marginSides")).toEqual([3, 3, 3, 3]);
  expect(spacingSides(original, "paddingSides")).toEqual([4, 7, 4, 7]);
  expect(
    spacingSides({ ...original, paddingSides: [1, 2, 3, 4] }, "paddingSides"),
  ).toEqual([1, 2, 3, 4]);
});

it("uses rendered edges for moves and midpoints for insertions", () => {
  const rows = [
    { id: "a", top: 20, bottom: 80 },
    { id: "b", top: 80, bottom: 190 },
  ];
  expect(sectionDropTarget(rows, 40)).toEqual({ id: "a", edge: "before" });
  expect(sectionDropTarget(rows, 75)).toEqual({ id: "b", edge: "before" });
  expect(sectionDropTarget(rows, 210)).toEqual({ id: "b", edge: "after" });
  expect(sectionDropTarget(rows, 85, "a")).toEqual({ id: "b", edge: "after" });
  expect(sectionDropTarget(rows, 75, "b")).toEqual({ id: "a", edge: "before" });
  expect(sectionDropTarget([], 10)).toBeNull();
});

it("sizes draggable text to content while honoring explicit widths", () => {
  const block = {
    id: "test",
    type: "Text" as const,
    title: "Hello",
    body: "World",
    button: "",
  };
  expect(elementStyle(block, "title").width).toBe(0);
  expect(elementStyle(block, "body").width).toBe(0);
  expect(elementStyle(block, "block").width).toBe(100);
  expect(
    elementStyle(
      {
        ...block,
        elementStyles: { body: { ...defaultBlockStyle, width: 65 } },
      },
      "body",
    ).width,
  ).toBe(65);
});

it("formats a single feature label without restyling its siblings", () => {
  const block = {
    id: "features",
    type: "Features" as const,
    title: "Features",
    body: "One · Two",
    button: "",
    elementStyles: { "feature-0": { ...defaultBlockStyle, fontSize: 32 } },
  };
  expect(elementStyle(block, "feature-0").fontSize).toBe(32);
  expect(elementStyle(block, "feature-1").fontSize).toBe(16);
  expect(elementStyle(block, "card-0").width).toBe(100);
});
