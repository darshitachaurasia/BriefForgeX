import { describe, expect, it } from "vitest";
import { createDefaultProject } from "./project";

describe("BriefForgeX mock project", () => {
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
