import type { BriefAnalysis } from "@bfx/shared";

export type Role = "client" | "developer";
export type Theme = "light" | "dark";
export type BlockType =
  "Hero" | "Text" | "Form" | "Features" | "CTA" | "Footer";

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
  style?: BlockStyle;
  elementStyles?: Partial<Record<CanvasElement, BlockStyle>>;
}

export type CanvasElement = "block" | "title" | "body" | "button";

export interface BlockStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
  background: string;
  paddingX: number;
  paddingY: number;
  margin: number;
  align: "left" | "center" | "right";
  width: number;
  minHeight: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
}

export interface DesignPage {
  id: string;
  name: string;
  blocks: CanvasBlock[];
}

export interface ClientDetails {
  name: string;
  organization: string;
  email: string;
  goal: string;
  budget: string;
  deadline: string;
}

export interface ProjectProposal {
  cost: string;
  days: string;
  advance: string;
  stack: string;
  scope: string;
  milestones: { id: string; name: string; days: string }[];
  risks: string;
  terms: string;
  status: "draft" | "shared" | "accepted";
  feedback: string;
}

export interface HistoryEntry {
  label: string;
  detail: string;
  time: string;
}

export interface DesignSnapshot {
  blocks: CanvasBlock[];
  selected: string;
  designPages?: DesignPage[] | undefined;
  activePageId?: string | undefined;
}

export interface BriefProject {
  localId?: string;
  roleChosen?: boolean;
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
  designPages?: DesignPage[] | undefined;
  activePageId?: string | undefined;
  pageScopeConfirmed?: boolean;
  clientDetails?: ClientDetails;
  proposal?: ProjectProposal | undefined;
  sentToDeveloper?: boolean;
  analysis?: BriefAnalysis | undefined;
}
