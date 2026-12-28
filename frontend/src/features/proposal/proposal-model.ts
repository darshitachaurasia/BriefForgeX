import type { ClientDetails, ProjectProposal } from "@/features/brief/types";

export const emptyClientDetails: ClientDetails = {
  name: "",
  organization: "",
  email: "",
  goal: "",
  budget: "",
  deadline: "",
};
export const newProposal = (): ProjectProposal => ({
  scope: "",
  cost: "",
  days: "",
  advance: "",
  stack: "",
  milestones: [],
  risks: "",
  terms: "",
  status: "draft",
  feedback: "",
});
export function proposalReady(proposal: ProjectProposal): boolean {
  return (
    proposal.scope.trim().length > 0 &&
    proposal.cost.trim().length > 0 &&
    Number.isFinite(Number(proposal.cost)) &&
    Number(proposal.cost) >= 0 &&
    proposal.days.trim().length > 0 &&
    Number.isInteger(Number(proposal.days)) &&
    Number(proposal.days) > 0 &&
    proposal.advance.trim().length > 0 &&
    Number.isFinite(Number(proposal.advance)) &&
    Number(proposal.advance) >= 0 &&
    Number(proposal.advance) <= 100 &&
    proposal.stack.trim().length > 0 &&
    proposal.terms.trim().length > 0 &&
    proposal.milestones.length > 0 &&
    proposal.milestones.every(
      (m) =>
        m.name.trim() && Number.isInteger(Number(m.days)) && Number(m.days) > 0,
    ) &&
    proposal.milestones.reduce((sum, m) => sum + Number(m.days), 0) <=
      Number(proposal.days)
  );
}
