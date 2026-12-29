import "./brief-overview.css";
import { RequirementStatus } from "./RequirementStatus";
import { AnalysisNotes } from "./AnalysisNotes";
import {
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  Quote,
  ArrowUpRight,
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
  const [editing, setEditing] = useState(false);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [answerId, setAnswerId] = useState("");
  const [answer, setAnswer] = useState("");
  const selectedQuestion = project.questions.find((q) => q.id === answerId);
  function saveAnswer() {
    if (!selectedQuestion || project.role !== "client" || !answer.trim())
      return;
    if (answer.trim() !== selectedQuestion.answer) {
      controller.commitProject(
        "Client clarification answered",
        selectedQuestion.name,
        (current) => ({
          ...current,
          questions: current.questions.map((q) =>
            q.id === answerId ? { ...q, answer: answer.trim() } : q,
          ),
        }),
      );
      controller.showToast("Answer saved to local brief");
    }
    setAnswerId("");
  }
  return (
    <>
      <PageHeading
        label="Project brief"
        title={project.title}
        description=""
        badge={
          <Pill kind={project.approved ? "done" : "open"}>
            {project.approved ? "Approved" : "In review"}
          </Pill>
        }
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
              <ArrowRight size={17} />
              {project.role === "client"
                ? open
                  ? "Answer questions"
                  : "View questions"
                : "Review requirements"}
            </Button>
          </>
        }
      />

      <div className="brief-review">
        <section className="panel brief-intro">
          <div>
            <h2>
              <Quote size={17} />
              Original request
            </h2>
            <p>“{project.raw}”</p>
          </div>
          {project.analysis && (
            <div>
              <h2>
                <PencilLine size={17} /> Brief summary{" "}
                <button
                  className="text-action"
                  onClick={() => {
                    setTitleDraft(project.title);
                    setSummaryDraft(project.analysis?.summary ?? "");
                    setEditing(!editing);
                  }}
                >
                  <PencilLine size={14} />
                  {editing ? "Cancel" : "Edit"}
                </button>
              </h2>
              {editing ? (
                <>
                  {" "}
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
                        onChange={(event) =>
                          setSummaryDraft(event.target.value)
                        }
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
                        setEditing(false);
                        controller.showToast("Brief edits saved");
                      }}
                    >
                      Save brief edits
                    </Button>
                    <p className="small muted">
                      Original request and quotes are preserved.
                    </p>
                  </div>
                </>
              ) : (
                <p>{project.analysis.summary}</p>
              )}
            </div>
          )}
        </section>
        <div className="brief-pair">
          <Panel
            title="Requirements & evidence"
            icon={CheckCircle2}
            status={
              <button
                className="text-action"
                onClick={() => navigate("requirements")}
              >
                <PencilLine size={14} /> Edit
              </button>
            }
          >
            {!project.requirements.length && (
              <p className="small muted">
                No requirements extracted. Add one from the original request in
                Edit.
              </p>
            )}
            {project.requirements.map((r) => (
              <div className="brief-req" key={r.id}>
                <div>
                  <h3>{r.name}</h3>
                  <p className="small muted">“{r.quote}”</p>
                </div>
                <RequirementStatus item={r} controller={controller} />
              </div>
            ))}
          </Panel>
          {project.analysis && (
            <Panel
              title={<span id="scope-deliverables">Deliverables</span>}
              icon={ClipboardCheck}
            >
              <Deliverables controller={controller} compact />
            </Panel>
          )}
        </div>
        <Panel
          title={
            <>
              Clarification questions{" "}
              <span className="question-count">{open}</span>
            </>
          }
          icon={MessageCircle}
          status={
            hasNotes ? (
              <button
                className="text-action"
                aria-expanded={analysisOpen}
                onClick={() => setAnalysisOpen(!analysisOpen)}
              >
                {analysisOpen ? "Hide analysis" : "View full analysis"}
                <ArrowUpRight size={16} />
              </button>
            ) : undefined
          }
        >
          {analysisOpen && (
            <div className="brief-context analysis-drawer">
              <AnalysisNotes controller={controller} />
            </div>
          )}
          {!project.questions.length && (
            <p className="small muted">
              No open questions. Review the request for decisions you want to
              add.
            </p>
          )}
          <ol className="brief-questions">
            {project.questions.map((q, i) => (
              <li key={q.id}>
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <small className="topic">
                  {/budget|timeline|launch date|deadline|cost/i.test(q.name)
                    ? "Budget & timeline"
                    : /who|audience|join|users|target/i.test(q.name)
                      ? "Audience"
                      : /features|functionality/i.test(q.name)
                        ? "Core features"
                        : q.source === "Developer question"
                          ? "Developer"
                          : "Project details"}
                </small>
                <div>
                  <strong>{q.name}</strong>
                  <p className="small muted">
                    {q.answer || q.why || "Awaiting client response"}
                  </p>
                  {answerId === q.id && (
                    <div className="stack quick-answer">
                      <Field label="Your answer">
                        <textarea
                          autoFocus
                          rows={2}
                          value={answer}
                          onChange={(e) => setAnswer(e.target.value)}
                        />
                      </Field>
                      <div className="row wrap">
                        <Button
                          primary
                          small
                          disabled={!answer.trim()}
                          onClick={saveAnswer}
                        >
                          Save answer
                        </Button>
                        <Button small onClick={() => setAnswerId("")}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
                {project.role === "client" && answerId !== q.id && (
                  <Button
                    small
                    onClick={() => {
                      setAnswerId(q.id);
                      setAnswer(q.answer);
                    }}
                  >
                    <ArrowRight size={15} />
                    {q.answer ? "Edit" : "Answer"}
                  </Button>
                )}
              </li>
            ))}
          </ol>
        </Panel>
        <section className="panel brief-bottom">
          <ClipboardCheck size={19} />
          <div>
            <h3>Scope review</h3>
            <p className="small muted">
              {pending} to confirm · {open} questions to answer
            </p>
          </div>
          <Button onClick={() => navigate("review")}>
            <ChevronRight size={16} />
            Review scope
          </Button>
        </section>
      </div>
    </>
  );
}
