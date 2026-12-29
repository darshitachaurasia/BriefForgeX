import { suggestedTopics } from "./clarifications";
import { describe, expect, it } from "vitest";
import { createBrief, createDefaultProject } from "./project";

describe("Guest project", () => {
  it("creates independent empty guest drafts", () => {
    const first = createDefaultProject();
    const second = createDefaultProject();

    first.raw = "Build an event website";
    first.title = "Event website";
    expect(first.questions).not.toBe(second.questions);

    expect(second.questions).toHaveLength(0);
    expect(second.raw).toBe("");
    expect(second.title).toBe("");
  });

  it("does not claim requirements or questions before analysis", () => {
    const project = createDefaultProject();

    expect(project.requirements).toHaveLength(0);
    expect(project.questions).toHaveLength(0);
    expect(project.blocks).toHaveLength(0);
    expect(project.approved).toBe(false);
  });
});

it("normalizes duplicate provider keys without losing source text", () => {
  const input = { title: "Catalog", request: "List all books" };
  const manual = createBrief(input);
  expect(manual.analysis?.confirmedRequirements).toEqual([]);
  const item = { id: "duplicate", name: "Catalog", quote: "books" };
  const ai = createBrief(input, {
    ...manual.analysis!,
    confirmedRequirements: [item, item],
    deliverables: ["Catalog", "Catalog"],
  });
  expect(ai.analysis?.deliverables).toEqual(["Catalog"]);
  expect(ai.requirements[0]?.id).not.toBe(ai.requirements[1]?.id);
  expect(ai.requirements[1]?.quote).toBe("books");
  expect(ai.manual).toBe(false);
});

it("offers optional clarifications without assigning requirements or repeating project decisions", () => {
  const project = createBrief({
    title: "Library",
    request: "Make a site for a library",
  });
  expect(suggestedTopics(project)).toHaveLength(7);
  const topics = suggestedTopics({
    ...project,
    pageScopeConfirmed: true,
    raw: "Our budget and deadline are fixed.",
  }).map(([name]) => name);
  expect(topics).toEqual([
    "Audience",
    "Functionality",
    "Visual style",
    "Brand personality",
  ]);
  expect(project.questions).toEqual([]);
});
