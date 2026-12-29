import type {
  BriefProject,
  ClientDetails,
  ProjectProposal,
} from "@/features/brief/types";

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
    parseStack(proposal.stack).length > 0 &&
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

export function toggleDeveloperDelivery(
  project: BriefProject,
  item: string,
): BriefProject {
  if (
    project.role !== "developer" ||
    !project.analysis?.deliverables.includes(item)
  )
    return project;
  const completed = project.developerCompleted ?? [];
  return {
    ...project,
    developerCompleted: completed.includes(item)
      ? completed.filter((value) => value !== item)
      : [...completed, item],
  };
}

export function parseStack(value: string): string[] {
  const names = new Map<string, string>();
  for (const part of value.split(/[,;\n]+/)) {
    const name = part.trim();
    const key = name.toLowerCase();
    if (name && !names.has(key)) names.set(key, name);
  }
  return [...names.values()];
}

const technologies = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Express",
  "PostgreSQL",
  "Tailwind CSS",
  "Firebase",
  "Vue",
  "Angular",
  "Svelte",
  "JavaScript",
  "HTML",
  "CSS",
  "Nuxt",
  "Astro",
  "Vite",
  "Flutter",
  "React Native",
  "Swift",
  "Kotlin",
  "Python",
  "Django",
  "FastAPI",
  "Flask",
  "Java",
  "Spring Boot",
  "PHP",
  "Laravel",
  "Ruby on Rails",
  "Go",
  ".NET",
  "C#",
  "MySQL",
  "MongoDB",
  "SQLite",
  "Redis",
  "Supabase",
  "Prisma",
  "GraphQL",
  "REST",
  "Docker",
  "AWS",
  "Vercel",
  "WordPress",
  "Shopify",
];
export function suggestTechnologies(selected: string[], query: string) {
  const used = new Set(selected.map((name) => name.toLowerCase()));
  const term = query.trim().toLowerCase();
  return technologies
    .filter(
      (name) =>
        !used.has(name.toLowerCase()) && name.toLowerCase().includes(term),
    )
    .slice(0, 8);
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
export function formatBudget(raw: string) {
  const budget = raw.trim();
  return /^₹?\s*\d+(?:\.\d{1,2})?$/.test(budget)
    ? formatINR(Number(budget.replace("₹", "").trim()))
    : budget || "To confirm";
}
