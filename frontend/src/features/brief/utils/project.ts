import { proposePages } from "@/features/editor/studio-model";
import type { BriefAnalysis, BriefAnalyzeRequest } from "@bfx/shared";
import type { BriefProject } from "@/features/brief/types";

export const sampleRequest =
  "Build a modern event website quickly, with registration.";

export function createDefaultProject(): BriefProject {
  return {
    role: "client",
    theme: "light",
    title: "",
    raw: "",
    requirements: [],
    questions: [],
    blocks: [],
    deliverablesCompleted: [],
    approved: false,
    selected: "",
    device: "desktop",
    history: [],
    revision: 1,
    planReviewed: false,
    reviewCheck: false,
    designUndo: [],
    designRedo: [],
    analysis: undefined,
  };
}

export function createBrief(
  input: BriefAnalyzeRequest,
  result?: BriefAnalysis,
): BriefProject {
  const analysis: BriefAnalysis = result
    ? { ...result, deliverables: [...new Set(result.deliverables)] }
    : {
        projectTitle: input.title,
        originalRequest: input.request,
        summary: input.request.slice(0, 3000),
        confirmedRequirements: [],
        ambiguousStatements: [],
        missingDecisions: [],
        inferredInformation: [],
        clarificationQuestions: [],
        deliverables: [],
      };
  const pages = proposePages(analysis);
  const blocks = pages[0]?.blocks ?? [];
  return {
    ...createDefaultProject(),
    title: input.title,
    raw: input.request,
    analysis,
    manual: !result,
    requirements: analysis.confirmedRequirements.map((item, index) => ({
      ...item,
      id: `r-${index}`,
      kind: "confirmed",
    })),
    questions: analysis.clarificationQuestions.map((item, index) => ({
      id: `q-${index}`,
      name: item.question,
      source: item.sourceQuote || "Missing from request",
      answer: "",
      example: "",
      why: item.reason,
    })),
    blocks,
    designPages: pages,
    activePageId: pages[0]?.id,
    pageScopeConfirmed: false,
    selected: blocks[0]?.id ?? "",
    history: [
      {
        revision: 1,
        label: result ? "AI brief generated" : "Manual brief created",
        detail: input.title,
        time: new Date().toLocaleString(),
      },
    ],
  };
}
