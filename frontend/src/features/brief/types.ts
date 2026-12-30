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
  kind: "confirmed" | "pending";
}

export interface Question {
  id: string;
  name: string;
  source: string;
  answer: string;
  example: string;
  why: string;
}

export type ElementPosition = { x: number; y: number; layer?: number };
export interface CanvasBlock {
  positions?: Partial<
    Record<"desktop" | "mobile", Record<string, ElementPosition>>
  >;
  id: string;
  type: BlockType;
  title: string;
  body: string;
  button: string;
  style?: BlockStyle;
  labels?: Partial<Record<CanvasLabel, string>>;
  removedElements?: CanvasElement[];
  elementStyles?: Partial<Record<CanvasElement, BlockStyle>>;
}

export type CanvasLabel =
  | `feature-${number}`
  | `card-${number}`
  | "field-name"
  | "field-email"
  | "field-note"
  | "brand"
  | `link-${string}`;
export type CanvasElement = CanvasLabel | "block" | "title" | "body" | "button";

export interface BlockStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
  background: string;
  paddingSides?: [number, number, number, number];
  marginSides?: [number, number, number, number];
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
  revision?: number;
  label: string;
  detail: string;
  time: string;
}

export interface DesignSnapshot {
  pageScopeConfirmed?: boolean | undefined;
  blocks: CanvasBlock[];
  selected: string;
  designPages?: DesignPage[] | undefined;
  activePageId?: string | undefined;
}

export interface BriefProject {
  links?: { source: string; demo: string };
  localId?: string;
  roleChosen?: boolean;
  role: Role;
  theme: Theme;
  title: string;
  raw: string;
  requirements: Requirement[];
  questions: Question[];
  deliverablesCompleted: string[];
  developerCompleted?: string[];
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
  pageScopeConfirmed?: boolean | undefined;
  clientDetails?: ClientDetails;
  proposal?: ProjectProposal | undefined;
  sentToDeveloper?: boolean;
  manual?: boolean;
  technicalPlan?: string;
  technicalDetails?: Partial<
    Record<"apis" | "dataModels" | "acceptanceCriteria", string>
  >;
  analysis?: BriefAnalysis | undefined;
}
