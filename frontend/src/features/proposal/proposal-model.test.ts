import { expect, it } from "vitest";
import {
  formatBudget,
  formatINR,
  newProposal,
  proposalReady,
  parseStack,
  suggestTechnologies,
} from "./proposal-model";
it("does not share incomplete or invalid estimates", () => {
  expect(proposalReady(newProposal())).toBe(false);
  const proposal = {
    ...newProposal(),
    scope: "Event website",
    cost: "25000",
    days: "14",
    advance: "30",
    stack: "React, Node.js",
    terms: "Two revisions",
    milestones: [{ id: "m", name: "Development", days: "14" }],
  };
  expect(proposalReady({ ...proposal, stack: ", ; " })).toBe(false);
  expect(proposalReady(proposal)).toBe(true);
  expect(proposalReady({ ...proposal, advance: "101" })).toBe(false);
  expect(proposalReady({ ...proposal, days: "2" })).toBe(false);
  expect(proposalReady({ ...proposal, cost: "-1" })).toBe(false);
});

it("keeps custom technologies and removes duplicates across pasted lists", () => {
  expect(parseStack("React, react; C++\n.NET, ,C#")).toEqual([
    "React",
    "C++",
    ".NET",
    "C#",
  ]);
  expect(suggestTechnologies(["react"], "REACT")).toEqual(["React Native"]);
  expect(suggestTechnologies([], "gres")).toContain("PostgreSQL");
});

it("formats INR estimates and keeps custom budget ranges", () => {
  expect(formatINR(680)).toBe("₹680");
  expect(formatBudget("1500")).toBe("₹1,500");
  expect(formatBudget("USD 100–200")).toBe("USD 100–200");
  expect(formatBudget("")).toBe("To confirm");
});
