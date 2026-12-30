import { useEffect } from "react";
import { loadDraft, saveDraft } from "@/utils/indexed-db";
import { useBriefStore, type IntakeDraft } from "@/store/brief-store";
import type { BriefProject } from "@/features/brief/types";
import {
  createDefaultProject,
  sampleRequest,
} from "@/features/brief/utils/project";
import { canApproveScope } from "@/features/brief/utils/project-workflow";

interface Workspace {
  integrated?: boolean;
  project: BriefProject;
  others: BriefProject[];
  intakeDraft: IntakeDraft;
}

function recover(value: Partial<BriefProject>): BriefProject {
  const project = { ...createDefaultProject(), ...value };
  if (project.raw === sampleRequest && !project.analysis)
    return createDefaultProject();
  if (
    project.approved &&
    !canApproveScope({ ...project, role: "client", approved: false })
  ) {
    project.approved = false;
    project.reviewCheck = false;
    project.sentToDeveloper = false;
    if (project.proposal)
      project.proposal = { ...project.proposal, status: "draft" };
  }
  if (project.approved) project.sentToDeveloper = true;
  return project;
}

async function readWorkspace(): Promise<Workspace | null> {
  const saved = await loadDraft<Workspace>("guest-workspace");
  if (saved?.integrated) return saved;
  const [draft, intake] = await Promise.all([
    loadDraft<
      | BriefProject
      | { project: BriefProject; archivedProjects?: BriefProject[] }
    >("current-draft"),
    loadDraft<IntakeDraft>("intake-draft"),
  ]);
  if (saved) {
    // The two branches previously persisted independent workspaces under different keys.
    const studio =
      draft && "project" in draft && draft.archivedProjects
        ? [draft.project, ...draft.archivedProjects]
        : [];
    const ids = new Set(
      [saved.project, ...saved.others].map((item) => item.localId),
    );
    const extra = studio.filter(
      (item) => item.localId && !ids.has(item.localId) && item.raw,
    );
    if (!saved.project.raw && extra.length) {
      const [first, ...remaining] = extra;
      if (first)
        return {
          ...saved,
          project: first,
          others: [...saved.others, ...remaining],
        };
    }
    return { ...saved, others: [...saved.others, ...extra] };
  }
  if (!draft && !intake) return null;
  const project =
    draft && "project" in draft
      ? draft.project
      : (draft ?? createDefaultProject());
  return {
    project,
    others: draft && "project" in draft ? (draft.archivedProjects ?? []) : [],
    intakeDraft:
      intake ??
      (project.analysis
        ? { title: "", request: "" }
        : { title: project.title, request: project.raw }),
  };
}

export function useGuestWorkspace() {
  useEffect(() => {
    let active = true;
    let version = 0;
    let unsubscribe: (() => void) | undefined;
    async function hydrate() {
      try {
        const saved = await readWorkspace();
        if (!active) return;
        if (saved)
          useBriefStore
            .getState()
            .restoreWorkspace(
              recover(saved.project),
              saved.others.map(recover),
            );
        useBriefStore.setState({
          ...(saved ? { intakeDraft: saved.intakeDraft } : {}),
          hydrated: true,
          syncStatus: saved ? "recovered" : "idle",
        });
        unsubscribe = useBriefStore.subscribe(
          ({ project, archivedProjects: others, intakeDraft }, prev) => {
            if (
              project === prev.project &&
              others === prev.archivedProjects &&
              intakeDraft === prev.intakeDraft
            )
              return;
            const current = ++version;
            const status = useBriefStore.getState().setSyncStatus;
            status("saving");
            void saveDraft("guest-workspace", {
              integrated: true,
              project,
              others,
              intakeDraft,
            })
              .then(() => {
                if (active && current === version) status("saved");
              })
              .catch(() => {
                if (active && current === version) status("offline");
              });
          },
        );
      } catch {
        if (active)
          useBriefStore.setState({ hydrated: true, syncStatus: "offline" });
      }
    }
    void hydrate();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
}
