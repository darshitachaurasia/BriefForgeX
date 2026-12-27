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
