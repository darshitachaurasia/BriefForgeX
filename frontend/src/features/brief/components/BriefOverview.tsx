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
            <Button onClick={() => void controller.copyBriefMarkdown()}>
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
          <span className="label">Source-linked facts</span>
          <div className="stat">{project.requirements.length}</div>
          <span className="small muted">From the request</span>
        </div>
        <div className={`card metric ${open ? "open" : ""}`}>
          <span className="label">Open questions</span>
          <div className="stat">{open}</div>
          <span className="small muted">Need clarification</span>
        </div>
        <div className="card metric">
          <span className="label">Decisions answered</span>
          <div className="stat">
            {answered}/{project.questions.length}
          </div>
          <span className="small muted">Client input</span>
        </div>
      </div>
      <div className="overview-grid" style={{ marginTop: 20 }}>
        <div className="stack">
          <div className="panel">
            <div className="panel-head">
              <h2>Confirmed requirements</h2>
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
                  <h2>Ambiguities and missing decisions</h2>
                </div>
                <div className="panel-body stack">
                  {!project.analysis.ambiguousStatements.length &&
                    !project.analysis.missingDecisions.length &&
                    !project.analysis.inferredInformation.length && (
                      <p className="small muted">No analysis notes recorded.</p>
                    )}
                  {project.analysis.ambiguousStatements.map((item) => (
                    <div className="req" key={item.id}>
                      <strong>{item.statement}</strong>
                      <div className="quote">“{item.quote}”</div>
                      <p className="small muted">{item.reason}</p>
                    </div>
                  ))}
                  {project.analysis.missingDecisions.map((item) => (
                    <div className="req" key={item.id}>
                      <strong>{item.decision}</strong>
                      <p className="small muted">{item.whyItMatters}</p>
                    </div>
                  ))}
                  {project.analysis.inferredInformation.map((item) => (
                    <div className="req" key={item.id}>
                      <Pill>Inferred</Pill>
                      <strong style={{ display: "block", marginTop: 8 }}>
                        {item.statement}
                      </strong>
                      <p className="small muted">{item.rationale}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="panel">
                <div className="panel-head">
                  <h2>Deliverables</h2>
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
              <h2>Original request</h2>
              <span className="eyebrow muted">Source</span>
            </div>
            <p className="source">{project.raw}</p>
          </div>
          <div className="card stack">
            <h2>Readiness</h2>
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
