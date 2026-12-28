import { expect, it } from "vitest";
import { newProposal, proposalReady } from "./proposal-model";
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
  expect(proposalReady(proposal)).toBe(true);
  expect(proposalReady({ ...proposal, advance: "101" })).toBe(false);
  expect(proposalReady({ ...proposal, days: "2" })).toBe(false);
  expect(proposalReady({ ...proposal, cost: "-1" })).toBe(false);
});
