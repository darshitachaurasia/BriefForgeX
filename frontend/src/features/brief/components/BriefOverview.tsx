import "./brief-overview.css";
import { RequirementStatus } from "./RequirementStatus";
import { AnalysisNotes } from "./AnalysisNotes";
import {
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  FileText,
  PanelsTopLeft,
  Copy,
  MessageCircle,
  PencilLine,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Panel,
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import { Deliverables } from "./Deliverables";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefOverview({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  useEffect(() => {
    if (window.location.hash === "#brief?deliverables")
      document
        .getElementById("scope-deliverables")
        ?.scrollIntoView({ block: "center" });
  }, []);
  const [titleDraft, setTitleDraft] = useState(project.title);
  const [summaryDraft, setSummaryDraft] = useState(
    project.analysis?.summary ?? "",
  );
  useEffect(() => setTitleDraft(project.title), [project.title]);
  useEffect(
    () => setSummaryDraft(project.analysis?.summary ?? ""),
    [project.analysis?.summary],
  );
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const pending = project.requirements.filter(
    (item) => item.kind === "pending",
  ).length;
  const hasNotes = Boolean(
    project.analysis &&
      (project.analysis.ambiguousStatements.length ||
        project.analysis.missingDecisions.length ||
        project.analysis.inferredInformation.length),
  );
  const answered = project.questions.length - open;
  return (
    <>
      <PageHeading
        label="Brief overview"
        title={project.title}
        description="Check the evidence and resolve open decisions."
        actions={
          <>
            <Button onClick={() => navigate("studio")}>
              <PanelsTopLeft size={17} /> View design
            </Button>
            <Button onClick={() => void controller.copyBriefMarkdown()}>
              <Copy size={16} />
              Copy complete brief
            </Button>
            <Button
              primary
              onClick={() =>
                navigate(
                  project.role === "client" ? "questions" : "requirements",
                )
              }
            >
              {project.role === "client"
                ? open
                  ? "Answer questions"
                  : "View questions"
                : "Review requirements"}
            </Button>
          </>
        }
      />
      <div className="brief-metrics">
        {(
          [
            [CheckCircle2, "Confirmed", project.requirements.length - pending],
            [CircleHelp, "Open questions", open],
            [ClipboardCheck, "Answered", answered],
          ] as const
        ).map(([Icon, label, value]) => (
          <div key={label} className="card brief-metric">
            <span className="icon-heading">
              <Icon size={18} />
              {label}
            </span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="brief-review">
      <div className={`brief-columns${hasNotes ? "" : " brief-simple"}`}>
        <div className="brief-main">
          <Panel
            title="Requirements and evidence"
            icon={CheckCircle2}
            status={
              <Button small onClick={() => navigate("requirements")}>
                Edit requirements
              </Button>
            }
          >
            {!project.requirements.length && (
              <p className="small muted">
                No source-backed requirements have been generated yet.
              </p>
            )}
            {pending > 0 && (
              <p className="small muted">
                Check each quote before confirming. You can edit or remove a requirement.
              </p>
            )}
            {project.requirements.map((requirement) => (
              <div className="scope-entry" key={requirement.id}>
                <div className="row between wrap">
                  <h3>{requirement.name}</h3>
                  <RequirementStatus
                    controller={controller}
                    item={requirement}
                  />
                </div>
                <blockquote>“{requirement.quote}”</blockquote>
              </div>
            ))}
          </Panel>
          {project.analysis && (
            <>
              <Panel
                title={project.manual ? "Manual draft" : "Generated draft"}
                icon={PencilLine}
              >
                <div className="draft-fields">
                  <Field label="Project title">
                    <input
                      maxLength={120}
                      value={titleDraft}
                      onChange={(event) => setTitleDraft(event.target.value)}
                    />
                  </Field>
                  <Field label="Summary">
                    <textarea
                      rows={2}
                      maxLength={3000}
                      value={summaryDraft}
                      onChange={(event) => setSummaryDraft(event.target.value)}
                    />
                  </Field>
                </div>
                <div className="row between wrap draft-save">
                  <Button
                    primary
                    onClick={() => {
                      if (!titleDraft.trim() || !summaryDraft.trim()) {
                        controller.showToast("Enter a title and summary.");
                        return;
                      }
                      if (
                        titleDraft.trim() === project.title &&
                        summaryDraft === project.analysis?.summary
                      ) {
                        controller.showToast("There are no draft changes.");
                        return;
                      }
                      controller.commitProject(
                        "Brief edited",
                        "Project title or summary updated",
                        (current) => ({
                          ...current,
                          title: titleDraft.trim(),
                          analysis: current.analysis
                            ? {
                                ...current.analysis,
                                projectTitle: titleDraft.trim(),
                                summary: summaryDraft,
                              }
                            : undefined,
                        }),
                      );
                      controller.showToast("Brief edits saved");
                    }}
                  >
                    Save brief edits
                  </Button>
                  <p className="small muted">
                    Original request and quotes are preserved.
                  </p>
                </div>
              </Panel>
              <Panel
                title={<span id="scope-deliverables">Deliverables</span>}
                icon={ClipboardCheck}
              >
                <Deliverables controller={controller} />
              </Panel>
            </>
          )}
        </div>
        <aside className="brief-context">
          <Panel title="Original request" icon={FileText}>
            <blockquote>{project.raw}</blockquote>
          </Panel>
          {hasNotes && (
              <Panel title="Request analysis" icon={CircleHelp}>
                <AnalysisNotes controller={controller} />
              </Panel>
            )}
        </aside>
      </div>
      {project.questions.length > 0 && (
        <Panel
          title="Clarification questions"
          icon={MessageCircle}
          status={
            <Button small onClick={() => navigate("questions")}>
              View clarifications
            </Button>
          }
        >
          <ol className="brief-questions">
            {project.questions.map((question, index) => (
              <li key={question.id}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{question.name}</strong>
                  <p className="small muted">
                    {question.answer || "Awaiting client response"}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
      )}
      <div className="brief-footer">
          <Panel title="Scope review" icon={CheckCircle2}>
            <Pill
              kind={
                project.approved ? "done" : open || pending ? "open" : "done"
              }
            >
              {project.approved
                ? "Approved"
                : !project.analysis
                  ? "Awaiting analysis"
                  : pending
                    ? "Requirements need confirmation"
                    : open
                      ? "Needs clarification"
                      : "Ready for review"}
            </Pill>
            <Button onClick={() => navigate("review")}>
              Review shared scope
            </Button>
          </Panel>
      </div>
      </div>
    </>
  );
}
