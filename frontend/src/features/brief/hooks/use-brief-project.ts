import { useEffect, useState } from "react";
import { createDefaultProject } from "@/features/brief/mock/project";
import type {
  BriefProject,
  CanvasBlock,
  DesignSnapshot,
  Role,
  Theme,
} from "@/features/brief/types";
import { analyzeBrief, BriefApiError } from "@/api/briefs";
import { loadDraft, saveDraft } from "@/utils/indexed-db";
import { allPages, proposePages } from "@/features/editor/studio-model";
import { hasProject } from "@/features/brief/workspace";
import { useBriefStore } from "@/store/brief-store";

export function useBriefProject() {
  const project = useBriefStore((state) => state.project);
  const hydrated = useBriefStore((state) => state.hydrated);
  const archivedProjects = useBriefStore((state) => state.archivedProjects);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [retryRequest, setRetryRequest] = useState<
    { title: string; request: string } | undefined
  >();

  const setProject = useBriefStore.getState().setProject;
  const updateProject = useBriefStore.getState().updateProject;

  useEffect(() => {
    document.documentElement.dataset.theme = project.theme;
  }, [project.theme]);

  useEffect(() => {
    let cancelled = false;
    void loadDraft<{
      project: BriefProject;
      archivedProjects?: BriefProject[];
      savedAt: number;
    }>("current-draft")
      .then((draft) => {
        if (cancelled) return;
        if (draft) {
          useBriefStore
            .getState()
            .restoreWorkspace(draft.project, draft.archivedProjects ?? []);
          useBriefStore.getState().setSyncStatus("recovered");
        }
      })
      .catch(() => {
        if (!cancelled) useBriefStore.getState().setSyncStatus("offline");
      })
      .finally(() => {
        if (!cancelled) useBriefStore.getState().setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    useBriefStore.getState().setSyncStatus("saving");
    const timer = window.setTimeout(() => {
      void saveDraft("current-draft", {
        project,
        archivedProjects,
        savedAt: Date.now(),
      })
        .then(() => useBriefStore.getState().setSyncStatus("saved"))
        .catch(() => useBriefStore.getState().setSyncStatus("offline"));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [hydrated, project, archivedProjects]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2700);
  }

  function logChange(label: string, detail: string) {
    updateProject((current) => ({
      ...current,
      history: [
        {
          label,
          detail,
          time: new Date().toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...current.history,
      ],
    }));
  }

  function revise(label: string, detail: string) {
    updateProject((current) => {
      const nextRevision = current.revision + 1;
      return {
        ...current,
        approved: false,
        reviewCheck: false,
        planReviewed: false,
        revision: nextRevision,
        history: [
          {
            label,
            detail,
            time: new Date().toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
          ...current.history,
        ],
      };
    });
  }

  function commitProject(
    label: string,
    detail: string,
    update: (current: BriefProject) => BriefProject,
  ) {
    updateProject((current) => {
      const next = update(current);
      if (next === current) return current;
      return {
        ...next,
        sentToDeveloper: false,
        proposal: next.proposal
          ? { ...next.proposal, status: "draft" }
          : undefined,
        revision: current.revision + 1,
        approved: false,
        reviewCheck: false,
        planReviewed: false,
        history: [
          {
            label,
            detail,
            time: new Date().toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
          ...current.history,
        ],
      };
    });
  }

  function setRole(role: Role) {
    useBriefStore.getState().setRole(role);
  }

  function setTheme(theme: Theme) {
    useBriefStore.getState().setTheme(theme);
  }

  function toggleTheme() {
    useBriefStore.getState().toggleTheme();
  }

  function resetDemo() {
    const reset = createDefaultProject();
    useBriefStore.getState().startProject(reset);
  }

  async function analyzeRequest(title: string, raw: string) {
    const cleanTitle = title.trim();
    const cleanRaw = raw.trim();
    if (!cleanTitle || !cleanRaw) {
      showToast("Enter a project name and request.");
      return false;
    }
    setBusy(true);
    setError("");
    setRetryRequest({ title: cleanTitle, request: cleanRaw });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 125_000);
    try {
      const analysis = await analyzeBrief(
        { title: cleanTitle, request: cleanRaw },
        controller.signal,
      );
      const current = useBriefStore.getState().project;
      const pages = proposePages(analysis);
      const generatedBlocks = pages[0]?.blocks ?? [];
      useBriefStore.getState().startProject({
        ...createDefaultProject(),
        role: current.role,
        roleChosen: true,
        theme: current.theme,
        title: analysis.projectTitle,
        raw: analysis.originalRequest,
        analysis,
        requirements: analysis.confirmedRequirements.map((item) => ({
          id: item.id,
          name: item.name,
          quote: item.quote,
          kind: "confirmed" as const,
        })),
        questions: analysis.clarificationQuestions.map((item) => ({
          id: item.id,
          name: item.question,
          source: item.sourceQuote || "Missing from request",
          answer: "",
          example: "",
          why: item.reason,
        })),
        blocks: generatedBlocks,
        designPages: pages,
        activePageId: pages[0]?.id,
        pageScopeConfirmed: false,
        deliverablesCompleted: [],
        selected: generatedBlocks[0]?.id || "",
        revision: 1,
        approved: false,
        reviewCheck: false,
        history: [
          {
            label: "AI brief generated",
            detail: `${analysis.confirmedRequirements.length} confirmed facts and ${analysis.clarificationQuestions.length} clarification questions`,
            time: "Just now",
          },
        ],
      });
      showToast("Brief generated");
      return true;
    } catch (caught) {
      const message =
        caught instanceof BriefApiError
          ? caught.message
          : controller.signal.aborted
            ? "Brief analysis timed out"
            : "Could not reach the brief service";
      setError(message);
      showToast(message);
      return false;
    } finally {
      window.clearTimeout(timeout);
      setBusy(false);
    }
  }

  function rememberDesign() {
    updateProject((current) => {
      const snapshot: DesignSnapshot = {
        blocks: current.blocks,
        selected: current.selected,
        designPages: allPages(current),
        activePageId: current.activePageId,
      };
      return {
        ...current,
        designUndo: [...current.designUndo, JSON.stringify(snapshot)].slice(
          -25,
        ),
        designRedo: [],
      };
    });
  }

  function restoreDesign(direction: "undo" | "redo") {
    updateProject((current) => {
      const source =
        direction === "undo" ? current.designUndo : current.designRedo;
      if (!source.length) return current;
      const lastSnapshot = source.at(-1);
      if (!lastSnapshot) return current;
      const snapshot = JSON.parse(lastSnapshot) as DesignSnapshot;
      const currentSnapshot: DesignSnapshot = {
        blocks: current.blocks,
        selected: current.selected,
        designPages: allPages(current),
        activePageId: current.activePageId,
      };
      return {
        ...current,
        sentToDeveloper: false,
        proposal: current.proposal
          ? { ...current.proposal, status: "draft" }
          : undefined,
        pageScopeConfirmed: false,
        blocks: snapshot.blocks,
        selected: snapshot.selected,
        designPages: snapshot.designPages,
        activePageId: snapshot.activePageId,
        approved: false,
        reviewCheck: false,
        planReviewed: false,
        revision: current.revision + 1,
        designUndo:
          direction === "undo"
            ? current.designUndo.slice(0, -1)
            : [...current.designUndo, JSON.stringify(currentSnapshot)],
        designRedo:
          direction === "redo"
            ? current.designRedo.slice(0, -1)
            : [...current.designRedo, JSON.stringify(currentSnapshot)],
      };
    });
  }

  function addBlock(type: CanvasBlock["type"]) {
    rememberDesign();
    commitProject(
      "Design block added",
      `${type} added to the page`,
      (current) => {
        const templates: Record<CanvasBlock["type"], [string, string, string]> =
          {
            Hero: ["Your headline", "Add a short introduction.", "Learn more"],
            Text: ["About", "Add a short description.", ""],
            Form: ["Registration form", "Fields to confirm", ""],
            Features: ["Highlights", "Add key features or benefits.", ""],
            CTA: ["Join us", "Add a call to action.", ""],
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
          blocks: [...current.blocks, block],
          selected: block.id,
        };
      },
    );
    showToast(`${type} added`);
  }

  function moveBlock(offset: number) {
    rememberDesign();
    commitProject("Design reordered", "Moved selected section", (current) => {
      const index = current.blocks.findIndex(
        (block) => block.id === current.selected,
      );
      const target = index + offset;
      if (index < 0 || target < 0 || target >= current.blocks.length) {
        return current;
      }
      const blocks = [...current.blocks];
      const sourceBlock = blocks[index];
      const targetBlock = blocks[target];
      if (!sourceBlock || !targetBlock) return current;
      [blocks[index], blocks[target]] = [targetBlock, sourceBlock];
      return {
        ...current,
        blocks,
      };
    });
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
              analysis: project.analysis,
              requirements: project.requirements,
              questions: project.questions,
              deliverablesCompleted: project.deliverablesCompleted,
              pages: allPages(project),
              clientDetails: project.clientDetails,
              proposal: project.proposal,
              blocks: project.blocks,
              technicalReview: project.planReviewed,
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
    try {
      await navigator.clipboard.writeText(buildBriefMarkdown(project));
      showToast("Complete brief copied as Markdown");
    } catch {
      showToast("Clipboard is unavailable. Use Download Markdown instead.");
    }
  }

  function retryAnalysis() {
    if (!retryRequest) return Promise.resolve(false);
    return analyzeRequest(retryRequest.title, retryRequest.request);
  }

  return {
    project,
    projects: [project, ...archivedProjects].filter(hasProject),
    openProject: useBriefStore.getState().openProject,
    clearRequestError: () => {
      setError("");
      setRetryRequest(undefined);
    },
    hydrated,
    busy,
    toast,
    setProject,
    updateProject,
    showToast,
    logChange,
    revise,
    commitProject,
    setRole,
    setTheme,
    toggleTheme,
    resetDemo,
    analyzeRequest,
    rememberDesign,
    restoreDesign,
    addBlock,
    moveBlock,
    download,
    copyBriefMarkdown,
    error,
    retryAnalysis,
  };
}

function buildBriefMarkdown(project: BriefProject): string {
  const analysis = project.analysis;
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
    ...(project.requirements.length
      ? project.requirements.map(
          (item) => `- ${item.name} (source: "${item.quote}")`,
        )
      : ["- None confirmed"]),
    "",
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
            `- ${item.name} — ${item.answer || "Unanswered"}${item.source && item.source !== "Missing from request" ? ` (source: "${item.source}")` : ""}`,
        )
      : ["- None"]),
    "",
    "## Visual design",
    ...(allPages(project).length
      ? allPages(project).flatMap((page) => [
          `### ${page.name} (${project.pageScopeConfirmed ? "page scope confirmed" : "proposed page"})`,
          ...page.blocks.map(
            (block) =>
              `- ${block.type}: ${block.title}${block.body ? ` — ${block.body}` : ""}`,
          ),
        ])
      : ["- No canvas sections"]),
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
  return lines.join("\n");
}
