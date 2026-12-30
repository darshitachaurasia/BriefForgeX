import { z } from "zod";

export type Health = { status: "ok" };
export type ApiResponse<T> =
  { data: T } | { error: { code: string; message: string } };

export const BriefAnalyzeRequestSchema = z.object({
  title: z.string().trim().min(1).max(120),
  request: z.string().trim().min(10).max(20_000),
});

export type BriefAnalyzeRequest = z.infer<typeof BriefAnalyzeRequestSchema>;

const sourceQuoteSchema = z.string().trim().min(1).max(4_000);

export const BriefRequirementSchema = z.object({
  id: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(500),
  quote: sourceQuoteSchema,
});

export const BriefAmbiguitySchema = z.object({
  id: z.string().trim().min(1).max(100),
  statement: z.string().trim().min(1).max(1_000),
  quote: sourceQuoteSchema,
  reason: z.string().trim().min(1).max(1_000),
});

export const BriefMissingDecisionSchema = z.object({
  id: z.string().trim().min(1).max(100),
  decision: z.string().trim().min(1).max(1_000),
  whyItMatters: z.string().trim().min(1).max(1_000),
});

export const BriefClarificationQuestionSchema = z.object({
  id: z.string().trim().min(1).max(100),
  question: z.string().trim().min(1).max(1_000),
  reason: z.string().trim().min(1).max(1_000),
  sourceQuote: sourceQuoteSchema.nullable(),
});

export const InferredInformationSchema = z.object({
  id: z.string().trim().min(1).max(100),
  statement: z.string().trim().min(1).max(1_000),
  rationale: z.string().trim().min(1).max(1_000),
});

export const BriefAnalysisSchema = z.object({
  projectTitle: z.string().trim().min(1).max(120),
  originalRequest: z.string().trim().min(10).max(20_000),
  summary: z.string().trim().min(1).max(3_000),
  confirmedRequirements: z.array(BriefRequirementSchema).max(100),
  ambiguousStatements: z.array(BriefAmbiguitySchema).max(100),
  missingDecisions: z.array(BriefMissingDecisionSchema).max(100),
  deliverables: z.array(z.string().trim().min(1).max(500)).max(100),
  clarificationQuestions: z.array(BriefClarificationQuestionSchema).max(100),
  inferredInformation: z.array(InferredInformationSchema).max(100),
});

export type BriefAnalysis = z.infer<typeof BriefAnalysisSchema>;

export function hasExactEvidence(analysis: BriefAnalysis, request: string) {
  return (
    analysis.originalRequest === request &&
    analysis.confirmedRequirements.every((item) =>
      request.includes(item.quote),
    ) &&
    analysis.ambiguousStatements.every((item) =>
      request.includes(item.quote),
    ) &&
    analysis.clarificationQuestions.every(
      (item) => item.sourceQuote === null || request.includes(item.sourceQuote),
    )
  );
}

export const SharedRequirementSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(500),
  quote: z.string().trim().min(1).max(4_000),
  kind: z.enum(["confirmed", "inferred", "missing"]),
});

export const SharedClarificationSchema = z.object({
  id: z.string(),
  question: z.string().trim().min(1).max(1_000),
  answer: z.string().max(2_000).nullable(),
  sourceQuote: z.string().max(4_000).nullable(),
  reason: z.string().trim().min(1).max(1_000),
});

export const SavedDesignSchema = z.object({
  blocks: z
    .array(
      z.object({
        id: z.string(),
        type: z.enum(["Hero", "Text", "Form", "Features", "CTA", "Footer"]),
        title: z.string(),
        body: z.string(),
        button: z.string(),
      }),
    )
    .max(500),
  selected: z.string(),
  device: z.enum(["desktop", "mobile"]),
});

export const SharedProjectSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1).max(120),
  originalRequest: z.string().trim().min(10).max(20_000),
  summary: z.string().max(3_000),
  status: z.enum(["draft", "needs_clarification", "ready", "approved"]),
  revision: z.number().int().min(1),
  approved: z.boolean(),
  requirements: z.array(SharedRequirementSchema),
  clarifications: z.array(SharedClarificationSchema),
  design: SavedDesignSchema.nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type SharedRequirement = z.infer<typeof SharedRequirementSchema>;
export type SharedClarification = z.infer<typeof SharedClarificationSchema>;
export type SavedDesign = z.infer<typeof SavedDesignSchema>;
export type SharedProject = z.infer<typeof SharedProjectSchema>;

export const CreateProjectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  originalRequest: z.string().trim().min(10).max(20_000),
  summary: z.string().max(3_000).default(""),
});

export const SyncProjectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  originalRequest: z.string().trim().min(10).max(20_000),
  summary: z.string().max(3_000),
  status: z
    .enum(["draft", "needs_clarification", "ready", "approved"])
    .optional(),
  approved: z.boolean().optional(),
  requirements: z.array(SharedRequirementSchema),
  clarifications: z.array(SharedClarificationSchema),
  design: SavedDesignSchema.nullable(),
});

export type CreateProject = z.infer<typeof CreateProjectSchema>;
export type SyncProject = z.infer<typeof SyncProjectSchema>;
