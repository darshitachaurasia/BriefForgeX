import { AnalysisNotes } from "./AnalysisNotes";
import {
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  FileText,
  PanelsTopLeft,
  Copy,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import { Deliverables } from "./Deliverables";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefOverview({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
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
  const answered = project.questions.length - open;
  const percent = project.questions.length
    ? Math.round((answered / project.questions.length) * 100)
    : 100;
  return (
    <>
      <PageHeading
        label="Brief overview"
        title={project.title}
        description="Your local draft connects the original request, open questions and final decisions."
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
                ? "Answer questions"
                : "Review requirements"}
            </Button>
          </>
        }
      />
      <div className="grid3 metrics">
        <div className="card metric">
          <span className="label metric-label">
            <CheckCircle2 size={18} /> Confirmed facts
          </span>
          <div className="stat">{project.requirements.length}</div>
          <span className="small muted">From the request</span>
        </div>
        <div className={`card metric ${open ? "open" : ""}`}>
          <span className="label metric-label">
            <CircleHelp size={18} /> Open questions
          </span>
          <div className="stat">{open}</div>
          <span className="small muted">Need clarification</span>
        </div>
        <div className="card metric">
          <span className="label metric-label">
            <ClipboardCheck size={18} /> Decisions answered
          </span>
          <div className="stat">
            {answered}/{project.questions.length}
          </div>
          <span className="small muted">Client input</span>
        </div>
      </div>
      <div className="overview-grid" style={{ marginTop: "var(--gutter)" }}>
        <div className="stack">
          <div className="panel">
            <div className="panel-head">
              <h2 className="icon-heading">
                <CheckCircle2 size={19} />
                Confirmed requirements
              </h2>
              <Button small onClick={() => navigate("requirements")}>
                Edit requirements
              </Button>
            </div>
            <div className="panel-body stack">
              {!project.requirements.length && (
                <p className="small muted">
                  No source-backed requirements have been generated yet.
                </p>
              )}
              {project.requirements.map((requirement) => (
                <div className="req" key={requirement.id}>
                  <div className="row between">
                    <h3>{requirement.name}</h3>
                    <Pill kind="done">Confirmed</Pill>
                  </div>
                  <div className="quote">“{requirement.quote}”</div>
                  <p className="small muted" style={{ marginTop: 7 }}>
                    Exact phrase from original request
                  </p>
                </div>
              ))}
            </div>
          </div>
          {project.analysis && (
            <>
              <div className="panel">
                <div className="panel-head">
                  <h2>{project.manual ? "Manual draft" : "Generated draft"}</h2>
                  <Pill kind="done">Editable</Pill>
                </div>
                <div className="panel-body stack">
                  <Field label="Project title">
                    <input
                      maxLength={120}
                      value={titleDraft}
                      onChange={(event) => setTitleDraft(event.target.value)}
                    />
                  </Field>
                  <Field label="Summary">
                    <textarea
                      rows={4}
                      maxLength={3000}
                      value={summaryDraft}
                      onChange={(event) => setSummaryDraft(event.target.value)}
                    />
                  </Field>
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
                    The original request and AI source quotations are retained
                    separately and are not changed by these edits.
                  </p>
                </div>
              </div>
              <div className="panel">
                <div className="panel-head">
                  <h2 className="icon-heading">
                    <CircleHelp size={19} />
                    Request analysis
                  </h2>
                </div>
                <div className="panel-body stack">
                  <AnalysisNotes controller={controller} />
                </div>
              </div>
              <div className="panel">
                <div className="panel-head">
                  <h2 className="icon-heading">
                    <ClipboardCheck size={19} />
                    Deliverables
                  </h2>
                </div>
                <div className="panel-body stack">
                  <Deliverables controller={controller} />
                </div>
              </div>
            </>
          )}
        </div>
        <div className="stack">
          <div className="card stack">
            <div className="row between">
              <h2 className="icon-heading">
                <FileText size={19} />
                Original request
              </h2>
              <span className="eyebrow muted">Source</span>
            </div>
            <p className="source">{project.raw}</p>
          </div>
          {project.questions.length > 0 && (
            <div className="card stack">
              <h2>Clarification questions</h2>
              {project.questions.map((question) => (
                <div key={question.id}>
                  <strong>{question.name}</strong>
                  <p>{question.answer || "Awaiting client response"}</p>
                </div>
              ))}
              <Button onClick={() => navigate("questions")}>
                View clarifications
              </Button>
            </div>
          )}
          <div className="card stack">
            <h2 className="icon-heading">
              <CheckCircle2 size={19} />
              Readiness
            </h2>
            <div className="row between">
              <span className="small">Questions answered</span>
              <strong>{percent}%</strong>
            </div>
            <div className="progress">
              <i style={{ width: `${percent}%` }} />
            </div>
            <Pill kind={project.approved ? "done" : open ? "open" : "done"}>
              {project.approved
                ? "Approved"
                : !project.analysis
                  ? "Awaiting analysis"
                  : open
                    ? "Needs clarification"
                    : "Ready for review"}
            </Pill>
            <Button onClick={() => navigate("review")}>
              Review shared scope
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
