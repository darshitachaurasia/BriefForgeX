import type { BriefProject } from "../types";

// Optional prompts for a manual draft or a gap left by the analysis provider.
const topics = [
  [
    "Audience",
    /audience|target users|intended users|built for|who (will|should|can)/i,
    "Who will use this, and what are they trying to accomplish?",
  ],
  [
    "Functionality",
    /functional|features|must.have|capabilit|main tasks/i,
    "Which actions must users be able to complete at launch?",
  ],
  [
    "Visual style",
    /design preferences|visual style|colou?r palette|look and feel/i,
    "What visual styles, colors or reference designs should guide the design?",
  ],
  [
    "Brand personality",
    /brand|tone of voice/i,
    "What personality should the brand convey?",
  ],
  [
    "Page count",
    /pages?\b|screens?\b/i,
    "Which pages or screens belong in the first release, and how many are needed?",
  ],
  [
    "Budget",
    /budget|cost limit|spending|\$[0-9]|₹[0-9]/i,
    "What budget range should guide the proposal?",
  ],
  [
    "Deadline",
    /deadline|delivery date|launch date|timeline|due date/i,
    "Is there a delivery deadline or preferred launch date?",
  ],
] as const;

export function suggestedTopics(project: BriefProject) {
  const known = [
    project.raw,
    ...project.questions.map((q) => q.name + " " + q.answer),
    project.clientDetails?.budget && "budget",
    project.clientDetails?.deadline && "deadline",
    project.pageScopeConfirmed && "pages",
  ]
    .filter(Boolean)
    .join(" ");
  return topics
    .filter(
      ([, , prompt]) => !project.questions.some((item) => item.name === prompt),
    )
    .filter(([, pattern]) => !pattern.test(known));
}
