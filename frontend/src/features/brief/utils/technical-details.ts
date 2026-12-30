import type { BriefProject } from "../types";

export const technicalFields = [
  ["apis", "API endpoints"],
  ["dataModels", "Data models"],
  ["acceptanceCriteria", "Acceptance criteria"],
] as const;

export function technicalSections(project: BriefProject) {
  return technicalFields.map(([key, label]) => ({
    key,
    label,
    text: project.technicalDetails?.[key] ?? "",
  }));
}
