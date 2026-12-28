import type { BriefAnalysis } from "@bfx/shared";

export type Role = "client" | "developer";
export type Theme = "light" | "dark";
export const blockTypes = [
  "Hero",
  "Text",
  "Form",
  "Features",
  "CTA",
  "Footer",
] as const;
export type BlockType = (typeof blockTypes)[number];

export interface Requirement {
  id: string;
  name: string;
  quote: string;
  kind: "confirmed";
}

export interface Question {
  id: string;
  name: string;
  source: string;
  answer: string;
  example: string;
  why: string;
}

export interface CanvasBlock {
  id: string;
  type: BlockType;
  title: string;
  body: string;
  button: string;
}

export interface HistoryEntry {
  revision?: number;
  label: string;
  detail: string;
  time: string;
}

export interface DesignSnapshot {
  blocks: CanvasBlock[];
  selected: string;
}

export interface BriefProject {
  role: Role;
  theme: Theme;
  title: string;
  raw: string;
  requirements: Requirement[];
  questions: Question[];
  deliverablesCompleted: string[];
  blocks: CanvasBlock[];
  approved: boolean;
  selected: string;
  device: "desktop" | "mobile";
  history: HistoryEntry[];
  revision: number;
  planReviewed: boolean;
  reviewCheck: boolean;
  designUndo: string[];
  designRedo: string[];
  manual?: boolean;
  technicalPlan?: string;
  analysis?: BriefAnalysis | undefined;
}
