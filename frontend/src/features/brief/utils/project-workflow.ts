import { technicalSections } from "./technical-details";
import { allPages } from "@/features/editor/studio-model";
import type { BriefProject, DesignSnapshot } from "@/features/brief/types";

function snapshot(project: BriefProject) {
  const { blocks, selected, activePageId, pageScopeConfirmed } = project;
  return JSON.stringify({
    blocks,
    selected,
    activePageId,
    pageScopeConfirmed,
    designPages: allPages(project),
  });
}
export function restoreSnapshot(
  current: BriefProject,
  direction: "undo" | "redo",
): BriefProject {
  const undo = direction === "undo";
  const source = undo ? current.designUndo : current.designRedo;
  const last = source.at(-1);
  if (!last) return current;
  const { blocks, selected, activePageId, pageScopeConfirmed, designPages } =
    JSON.parse(last) as DesignSnapshot;
  return {
    ...current,
    blocks,
    selected,
    activePageId,
    pageScopeConfirmed,
    designPages,
    designUndo: undo
      ? source.slice(0, -1)
      : [...current.designUndo, snapshot(current)],
    designRedo: undo
      ? [...current.designRedo, snapshot(current)]
      : source.slice(0, -1),
  };
}

export function commitProjectChange(
  current: BriefProject,
  label: string,
  detail: string,
  update: (project: BriefProject) => BriefProject,
  changedAt = new Date(),
): BriefProject {
  const next = update(current);
  if (next === current) return current;
  return {
    ...next,
    developerCompleted:
      next.developerCompleted?.filter((item) =>
        next.analysis?.deliverables.includes(item),
      ) ?? [],
    ...((next.blocks !== current.blocks ||
      next.designPages !== current.designPages ||
      next.pageScopeConfirmed !== current.pageScopeConfirmed) &&
    next.designUndo === current.designUndo
      ? {
          designUndo: [...current.designUndo, snapshot(current)].slice(-25),
          designRedo: [],
        }
      : {}),
    revision: current.revision + 1,
    approved: false,
    sentToDeveloper: false,
    proposal: next.proposal ? { ...next.proposal, status: "draft" } : undefined,
    reviewCheck: false,
    planReviewed: false,
    history: [
      {
        revision: current.revision + 1,
        label,
        detail,
        time: changedAt.toLocaleString(undefined, {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...current.history,
    ],
  };
}

export function canApproveScope(project: BriefProject): boolean {
  const allQuestionsAnswered = project.questions.every(
    (question) => question.answer.trim().length > 0,
  );
  const allDeliverablesComplete = (project.analysis?.deliverables ?? []).every(
    (deliverable) => project.deliverablesCompleted.includes(deliverable),
  );
  return (
    project.role === "client" &&
    Boolean(project.analysis) &&
    project.raw.trim().length > 0 &&
    project.title.trim().length > 0 &&
    !project.approved &&
    project.reviewCheck &&
    project.pageScopeConfirmed === true &&
    allPages(project).some((page) => page.blocks.length > 0) &&
    project.requirements.every(
      (item) =>
        item.kind === "confirmed" &&
        !!item.quote.trim() &&
        project.raw.includes(item.quote),
    ) &&
    allQuestionsAnswered &&
    allDeliverablesComplete
  );
}

export function approveScope(
  project: BriefProject,
  approvedAt = new Date(),
): BriefProject {
  if (!canApproveScope(project)) return project;
  return {
    ...project,
    approved: true,
    sentToDeveloper: true,
    history: [
      {
        revision: project.revision,
        label: "Scope approved",
        detail: `Client approved revision ${project.revision}`,
        time: approvedAt.toLocaleString(),
      },
      ...project.history,
    ],
  };
}

export function buildBriefMarkdown(project: BriefProject): string {
  const analysis = project.analysis;
  const confirmed = project.requirements.filter(
    (item) => item.kind === "confirmed",
  );
  const pending = project.requirements.filter(
    (item) => item.kind === "pending",
  );
  const lines = [
    `# ${project.title || "Untitled project"}`,
    "",
    `Revision ${project.revision} · ${project.approved ? "Approved" : "Draft"}`,
    "",
    "## Original request",
    project.raw || "No request entered.",
    "",
    "## Summary",
    analysis?.summary || "No AI-generated summary yet.",
    "",
    "## Confirmed requirements",
    ...(confirmed.length
      ? confirmed.map((item) => `- ${item.name} (source: "${item.quote}")`)
      : ["- None confirmed"]),
    "",
    ...(pending.length
      ? [
          "## Proposed requirements awaiting client review",
          ...pending.map(
            (item) => "- " + item.name + ' (source: "' + item.quote + '")',
          ),
          "",
        ]
      : []),
    "## Ambiguous statements",
    ...(analysis?.ambiguousStatements.length
      ? analysis.ambiguousStatements.map(
          (item) =>
            `- ${item.statement} (source: "${item.quote}") — ${item.reason}`,
        )
      : ["- None identified"]),
    "",
    "## Missing decisions",
    ...(analysis?.missingDecisions.length
      ? analysis.missingDecisions.map(
          (item) => `- ${item.decision} — ${item.whyItMatters}`,
        )
      : ["- None identified"]),
    "",
    "## Deliverables checklist",
    ...(analysis?.deliverables.length
      ? analysis.deliverables.map(
          (item) =>
            `- [${project.deliverablesCompleted.includes(item) ? "x" : " "}] ${item}`,
        )
      : ["- None identified"]),
    "",
    ...(project.developerCompleted?.length
      ? [
          "## Developer progress",
          ...project.developerCompleted.map((item) => "- Delivered: " + item),
          "",
        ]
      : []),
    "## Inferred information",
    ...(analysis?.inferredInformation.length
      ? analysis.inferredInformation.map(
          (item) => `- ${item.statement} — ${item.rationale}`,
        )
      : ["- None identified"]),
    "",
    "## Clarification questions and responses",
    ...(project.questions.length
      ? project.questions.map(
          (item) =>
            `- ${item.name} — ${item.answer || "Unanswered"}${item.source && project.raw.includes(item.source) && !["Developer question", "Not specified in request", "Missing from request"].includes(item.source) ? ` (source: "${item.source}")` : ""}`,
        )
      : ["- None"]),
    "",
    "## Visual design",
    ...allPages(project).flatMap((page) => [
      `### ${page.name} (${project.pageScopeConfirmed ? "page scope confirmed" : "proposed page"})`,
      ...page.blocks.flatMap((block) => {
        const removed = new Set<string>(block.removedElements);
        const title = removed.has("title") ? "" : block.title;
        const body = removed.has("body")
          ? ""
          : block.type === "Features"
            ? block.body
                .split(" · ")
                .filter((_, i) => !removed.has(`card-${i}`))
                .join(" · ")
            : block.body;
        const button = removed.has("button") ? "" : block.button;
        return [
          `- ${block.type}: ${title}${body ? ` — ${body}` : ""}${button ? ` [${button}]` : ""}`,
          ...Object.entries(block.labels ?? {})
            .filter(([key]) => !removed.has(key))
            .map(([, value]) => "  - Canvas label: " + value),
        ];
      }),
    ]),
    "",
    "## Technical plan",
    project.technicalPlan || "No implementation notes yet.",
    ...technicalSections(project).flatMap(({ label, text }) => [
      "### " + label,
      text.trim() || "Not specified",
    ]),
    project.planReviewed ? "Developer reviewed" : "Developer review pending",
    "",
    "## Revision history",
    ...project.history.map(
      (entry) => `- ${entry.time} · ${entry.label} — ${entry.detail}`,
    ),
  ];
  if (project.proposal) {
    const p = project.proposal;
    lines.push(
      "",
      `## Project proposal (${p.status})`,
      p.scope,
      `Cost: ${p.cost || "Not set"} INR; Delivery: ${p.days || "Not set"} days; Advance: ${p.advance || "Not set"}%`,
      `Stack: ${p.stack}`,
      ...p.milestones.map((m) => `- ${m.name}: ${m.days} days`),
      `Risks: ${p.risks}`,
      `Terms: ${p.terms}`,
    );
  }
  if (project.links?.source || project.links?.demo) {
    lines.push("", "## Project links");
    if (project.links.source)
      lines.push("- Source repository: " + project.links.source);
    if (project.links.demo) lines.push("- Live project: " + project.links.demo);
  }
  return lines.join("\n");
}
