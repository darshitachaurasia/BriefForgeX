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
  }
  return project;
}

async function readWorkspace(): Promise<Workspace | null> {
  const saved = await loadDraft<Workspace>("guest-workspace");
  if (saved)
    return {
      ...saved,
      project: recover(saved.project),
      others: saved.others.map(recover),
    };
  const [draft, intake] = await Promise.all([
    loadDraft<BriefProject | { project: BriefProject }>("current-draft"),
    loadDraft<IntakeDraft>("intake-draft"),
  ]);
  if (!draft && !intake) return null;
  const project = recover(
    draft && "project" in draft ? draft.project : (draft ?? {}),
  );
  return {
    project,
    others: [],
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
        useBriefStore.setState({
          ...saved,
          hydrated: true,
          syncStatus: saved ? "recovered" : "idle",
        });
        unsubscribe = useBriefStore.subscribe(
          ({ project, others, intakeDraft }, prev) => {
            if (
              project === prev.project &&
              others === prev.others &&
              intakeDraft === prev.intakeDraft
            )
              return;
            const current = ++version;
            const status = useBriefStore.getState().setSyncStatus;
            status("saving");
            void saveDraft("guest-workspace", { project, others, intakeDraft })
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
