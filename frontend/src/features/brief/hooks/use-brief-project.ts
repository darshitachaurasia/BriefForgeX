import { allPages } from "@/features/editor/studio-model";
import { hasProject } from "@/features/brief/workspace";
import { useEffect, useState } from "react";
import { createBrief } from "@/features/brief/utils/project";
import type { BriefProject, CanvasBlock, Role } from "@/features/brief/types";
import { analyzeBrief, BriefApiError } from "@/api/briefs";
import { useGuestWorkspace } from "./use-guest-workspace";
import { BriefAnalyzeRequestSchema } from "@bfx/shared";
import { useBriefStore } from "@/store/brief-store";
import {
  restoreSnapshot,
  buildBriefMarkdown,
  commitProjectChange,
} from "@/features/brief/utils/project-workflow";

export function useBriefProject() {
  const project = useBriefStore((state) => state.project);
  const intakeDraft = useBriefStore((state) => state.intakeDraft);
  useGuestWorkspace();
  const hydrated = useBriefStore((state) => state.hydrated);
  const archived = useBriefStore((state) => state.archivedProjects);
  const [pending, setPending] = useState<AbortController>();
  const [manualCopy, setManualCopy] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const setIntakeDraft = useBriefStore.getState().setIntakeDraft;
  const updateProject = useBriefStore.getState().updateProject;

  useEffect(() => {
    document.documentElement.dataset.theme = project.theme;
  }, [project.theme]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2700);
  }

  function commitProject(
    label: string,
    detail: string,
    update: (current: BriefProject) => BriefProject,
  ) {
    updateProject((current) =>
      commitProjectChange(current, label, detail, update),
    );
  }

  function setRole(role: Role) {
    useBriefStore.getState().setRole(role);
  }

  function toggleTheme() {
    useBriefStore.getState().toggleTheme();
  }

  async function analyzeRequest(title: string, raw: string, manual = false) {
    const parsed = BriefAnalyzeRequestSchema.safeParse({ title, request: raw });
    if (!parsed.success) {
      showToast(
        "Use a title of 1–120 characters and a request of 10–20,000 characters.",
      );
      return false;
    }
    const start = useBriefStore.getState().startProject;
    setError("");
    if (manual) {
      start(createBrief(parsed.data));
      return true;
    }
    const controller = new AbortController();
    setPending(controller);
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(250_000),
    ]);
    try {
      const analysis = await analyzeBrief(parsed.data, signal);
      if (controller.signal.aborted) return false;
      start(createBrief(parsed.data, analysis));
      showToast("Brief generated");
      return true;
    } catch (caught) {
      if (controller.signal.aborted) {
        showToast("Analysis cancelled");
        return false;
      }
      const message =
        caught instanceof BriefApiError
          ? caught.message
          : signal.aborted
            ? "Brief analysis timed out"
            : "Could not reach the brief service";
      setError(message);
      showToast(message);
      return false;
    } finally {
      setPending(undefined);
    }
  }

  function restoreDesign(direction: "undo" | "redo") {
    commitProject(
      direction === "undo" ? "Design undo" : "Design redo",
      "Restored a previous canvas arrangement",
      (current) => restoreSnapshot(current, direction),
    );
  }

  function addBlock(type: CanvasBlock["type"], before: string | null = null) {
    commitProject(
      "Design block added",
      `${type} added to the page`,
      (current) => {
        const templates: Record<CanvasBlock["type"], [string, string, string]> =
          {
            Hero: [current.title, "", "Learn more"],
            Text: ["About", "Add a short description.", ""],
            Form: ["Contact form", "Fields to confirm", ""],
            Features: ["Highlights", "Add key features or benefits.", ""],
            CTA: ["Get started", "Add a call to action.", "Learn more"],
            Footer: ["Contact us", "Add contact information.", ""],
          };
        const [title, body, button] = templates[type];
        const block: CanvasBlock = {
          id: `b${Date.now()}${Math.random().toString(16).slice(2, 6)}`,
          type,
          title,
          body,
          button,
        };
        return {
          ...current,
          blocks: current.blocks.toSpliced(
            before
              ? current.blocks.findIndex((item) => item.id === before)
              : current.blocks.length,
            0,
            block,
          ),
          selected: block.id,
        };
      },
    );
    showToast(`${type} added`);
  }

  function download(format: "md" | "json") {
    const data =
      format === "json"
        ? JSON.stringify(
            {
              project: project.title,
              originalRequest: project.raw,
              revision: project.revision,
              approved: project.approved,
              analysis: project.analysis
                ? {
                    ...project.analysis,
                    confirmedRequirements: project.requirements
                      .filter((item) => item.kind === "confirmed")
                      .map(({ id, name, quote }) => ({ id, name, quote })),
                  }
                : undefined,
              requirements: project.requirements,
              questions: project.questions,
              deliverablesCompleted: project.deliverablesCompleted,
              developerCompleted: project.developerCompleted ?? [],
              blocks: project.blocks,
              pages: allPages(project),
              clientDetails: project.clientDetails,
              activePageId: project.activePageId,
              pageScopeConfirmed: project.pageScopeConfirmed,
              proposal: project.proposal,
              links: project.links,
              technicalReview: project.planReviewed,
              technicalPlan: project.technicalPlan,
              technicalDetails: project.technicalDetails,
              history: project.history,
              origin: project.manual ? "manual" : "ai",
            },
            null,
            2,
          )
        : buildBriefMarkdown(project);
    const blob = new Blob([data], {
      type: format === "json" ? "application/json" : "text/markdown",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `BriefForgeX-r${project.revision}.${format}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Brief downloaded");
  }

  async function copyBriefMarkdown() {
    // Read after canvas blur so the last inline edit is included.
    const markdown = buildBriefMarkdown(useBriefStore.getState().project);
    try {
      await navigator.clipboard.writeText(markdown);
      showToast("Complete brief copied as Markdown");
    } catch {
      setManualCopy(markdown);
    }
  }

  return {
    project,
    intakeDraft,
    hydrated,
    projects: [project, ...archived].filter(hasProject),
    openProject: useBriefStore.getState().openProject,
    clearRequestError: () => setError(""),
    busy: Boolean(pending),
    cancelAnalysis: () => pending?.abort(),
    toast,
    setIntakeDraft,
    updateProject,
    showToast,
    commitProject,
    setRole,
    toggleTheme,
    analyzeRequest,
    restoreDesign,
    addBlock,

    download,
    copyBriefMarkdown,
    manualCopy,
    closeManualCopy: () => setManualCopy(""),
    error,
  };
}

export type BriefController = ReturnType<typeof useBriefProject>;
export interface BriefScreenProps {
  controller: BriefController;
  navigate: (route: string) => void;
}
