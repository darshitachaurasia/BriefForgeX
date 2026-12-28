import type { BriefProject } from "./types";

/** A fresh guest draft is not a project until it has real brief content. */
export function hasProject(project: BriefProject): boolean {
  return Boolean(project.title.trim() && project.raw.trim());
}

/** A new request is a separate context, even when a previous draft is active. */
export function shouldShowProjectNavigation(
  route: string,
  project: BriefProject,
): boolean {
  return route !== "intake" && hasProject(project);
}

export function identifyProject(project: BriefProject): BriefProject {
  return project.localId
    ? project
    : { ...project, localId: globalThis.crypto.randomUUID() };
}

export function archiveActive(
  project: BriefProject,
  archived: BriefProject[],
): BriefProject[] {
  if (!hasProject(project)) return archived;
  const identified = identifyProject(project);
  return [
    identified,
    ...archived.filter((item) => item.localId !== identified.localId),
  ];
}

export function defaultWorkspaceRoute(project: BriefProject): string {
  if (!hasProject(project) && !project.roleChosen) return "welcome";
  if (project.role === "developer")
    return hasProject(project) ? "technical" : "projects";
  return hasProject(project) ? "brief" : "intake";
}

/** Keep a previously submitted project visible while its next revision is reviewed. */
export function wasSubmitted(project: BriefProject): boolean {
  return Boolean(
    project.sentToDeveloper ||
    project.history.some((entry) => entry.label === "Scope approved"),
  );
}
