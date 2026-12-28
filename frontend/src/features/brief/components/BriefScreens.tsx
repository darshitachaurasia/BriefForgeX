import { useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import type { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import { hasProject, wasSubmitted } from "@/features/brief/workspace";
import { sampleRequest } from "@/features/brief/mock/project";
import { allPages, newId } from "@/features/editor/studio-model";

type BriefController = ReturnType<typeof useBriefProject>;

export function BriefWelcome({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  function enter(role: "client" | "developer") {
    controller.setRole(role);
    navigate(
      role === "client" && !hasProject(controller.project)
        ? "intake"
        : "projects",
    );
  }
  return (
    <main className="welcome">
      <div className="eyebrow muted">HackTheFuture / Round 2</div>
      <div className="welcome-grid">
        <div className="stack gap24">
          <div>
            <h1>
              Make the brief
              <br />
              <em>build-ready.</em>
            </h1>
            <p className="intro">
              Turn a vague request into a clear project brief. Clarify what
              matters, shape the design together and agree on what gets built.
            </p>
          </div>
          <div className="roles">
            <div className="label muted">Explore your workspace</div>
            <button className="rolecard" onClick={() => enter("client")}>
              <span className="role-ico">▧</span>
              <span className="text">
                <strong>Client Studio</strong>
                <br />
                <span className="small muted">
                  Submit a request, answer questions and design visually.
                </span>
              </span>
              <span className="strong">›</span>
            </button>
            <button className="rolecard" onClick={() => enter("developer")}>
              <span className="role-ico">⌘</span>
              <span className="text">
                <strong>Developer Studio</strong>
                <br />
                <span className="small muted">
                  Inspect evidence, draft technical scope and resolve blockers.
                </span>
              </span>
              <span className="strong">›</span>
            </button>
          </div>
          <div className="row wrap">
            <span className="small muted">
              Guest workspace · local draft recovery
            </span>
            <Button small onClick={() => navigate("architecture")}>
              View product plan
            </Button>
          </div>
        </div>
        <div className="hero-art">
          <div className="eyebrow" style={{ opacity: 0.8 }}>
            Example brief
          </div>
          <div className="quote-art">“{sampleRequest}”</div>
          <div className="mini-rule" />
          <div className="art-row">
            <div className="art-card">
              <span className="eyebrow">Confirmed</span>
              <h2>Event registration</h2>
              <span className="small">Source: “with registration”</span>
            </div>
            <div className="art-card open-art">
              <span className="eyebrow accent">Needs clarity</span>
              <h2>Registration fields</h2>
              <span className="small">Ask the client first.</span>
            </div>
          </div>
          <div className="art-card">
            <div className="row between">
              <h3>Shared brief</h3>
              <Pill>Draft</Pill>
            </div>
            <p className="small">
              Visual design + technical requirements + client decisions
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

export function BriefProjects({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project, projects } = controller;
  const client = project.role === "client";
  const visible = client ? projects : projects.filter(wasSubmitted);
  return (
    <>
      <div className="studio-heading projects-heading">
        <div>
          <h1>{client ? "Your projects" : "Incoming projects"}</h1>
          <p className="muted">
            {client
              ? "Review a draft or start a new request."
              : "Projects submitted by the client, including revisions."}
          </p>
        </div>
        {client && (
          <Button primary onClick={() => navigate("intake")}>
            ＋ New project
          </Button>
        )}
      </div>
      {!visible.length ? (
        <div className="panel empty-projects">
          <h2>{client ? "No projects yet" : "No incoming projects yet"}</h2>
          <p className="muted">
            {client
              ? "Describe your project to generate an editable brief and proposed design."
              : "Approved client requests appear here."}
          </p>
          {client && (
            <Button primary onClick={() => navigate("intake")}>
              Create your first project
            </Button>
          )}
        </div>
      ) : (
        <section className="panel">
          {visible.map((item) => {
            const open = item.questions.filter((q) => !q.answer.trim()).length;
            return (
              <div className="project-row" key={item.localId}>
                <div className="row">
                  <div className="project-avatar">
                    {item.title.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3>{item.title}</h3>
                    <div className="small muted">
                      Revision {item.revision} ·{" "}
                      {item.approved
                        ? "Approved"
                        : open
                          ? "Needs clarification"
                          : "Draft"}
                    </div>
                  </div>
                </div>
                <div className="project-status">
                  <Pill kind={item.approved ? "done" : open ? "open" : ""}>
                    {item.approved
                      ? "Approved"
                      : open
                        ? `${open} open questions`
                        : "Draft"}
                  </Pill>
                </div>
                <div className="project-date small muted">
                  {item.questions.length - open}/{item.questions.length}{" "}
                  answered
                </div>
                <Button
                  onClick={() => {
                    if (item.localId) controller.openProject(item.localId);
                    navigate(client ? "brief" : "requirements");
                  }}
                >
                  Open
                </Button>
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}

export function BriefIntake({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [request, setRequest] = useState("");
  async function analyze() {
    if (await controller.analyzeRequest(title, request)) navigate("brief");
  }
  return (
    <section className="request-screen">
      <div className="request-heading">
        <h1>What would you like to build?</h1>
        <p className="muted">
          Describe your idea. We'll turn it into a clear project brief,
          questions to resolve, and an editable starter design.
        </p>
      </div>
      <form
        className="request-card panel"
        onSubmit={(event) => {
          event.preventDefault();
          void analyze();
        }}
      >
        <div className="row between">
          <h2>New project</h2>
          <Button
            small
            disabled={controller.busy}
            onClick={() => {
              setTitle("Campus Connect");
              setRequest(sampleRequest);
            }}
          >
            Use sample
          </Button>
        </div>
        <Field label="Project name">
          <input
            value={title}
            disabled={controller.busy}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Campus Connect"
            maxLength={120}
            required
          />
        </Field>
        <Field label="Describe your project">
          <textarea
            value={request}
            disabled={controller.busy}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="I want to build a modern event website with registration…"
            rows={6}
            maxLength={20000}
            minLength={10}
            required
          />
        </Field>
        <div className="request-actions">
          <p className="small muted">
            Be as specific or as brief as you like. Don't include credentials or
            sensitive data.
          </p>
          <Button
            primary
            type="submit"
            disabled={
              controller.busy || !title.trim() || request.trim().length < 10
            }
          >
            {controller.busy ? "Generating brief…" : "Generate project brief"}
          </Button>
        </div>
        {controller.error && (
          <div className="notice" role="alert">
            <strong>Analysis failed.</strong> {controller.error}
            <div style={{ marginTop: 10 }}>
              <Button
                small
                disabled={controller.busy}
                onClick={async () => {
                  if (await controller.retryAnalysis()) navigate("brief");
                }}
              >
                Retry
              </Button>
            </div>
          </div>
        )}
      </form>
      <div className="request-next">
        <span>Project brief</span>
        <span aria-hidden="true">→</span>
        <span>Clarify decisions</span>
        <span aria-hidden="true">→</span>
        <span>Review proposed design</span>
      </div>
      {controller.projects.length > 0 && (
        <button
          className="text-link request-back"
          onClick={() => navigate("projects")}
        >
          View your existing projects
        </button>
      )}
    </section>
  );
}

export function BriefOverview({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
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
        description="One shared draft connects the original request, open questions and final decisions."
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
              <Pill kind="done">Source checked</Pill>
            </div>
            <div className="panel-body stack">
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
                  <h2>Generated draft</h2>
                  <Pill kind="done">Editable</Pill>
                </div>
                <div className="panel-body stack">
                  <Field label="Project title">
                    <input
                      value={project.title}
                      onChange={(event) =>
                        controller.updateProject((current) => ({
                          ...current,
                          title: event.target.value,
                          analysis: current.analysis
                            ? {
                                ...current.analysis,
                                projectTitle: event.target.value,
                              }
                            : undefined,
                        }))
                      }
                    />
                  </Field>
                  <Field label="Summary">
                    <textarea
                      rows={4}
                      value={project.analysis.summary}
                      onChange={(event) =>
                        controller.updateProject((current) => ({
                          ...current,
                          analysis: current.analysis
                            ? {
                                ...current.analysis,
                                summary: event.target.value,
                              }
                            : undefined,
                        }))
                      }
                    />
                  </Field>
                </div>
              </div>
              <div className="panel">
                <div className="panel-head">
                  <h2>Ambiguities and missing decisions</h2>
                </div>
                <div className="panel-body stack">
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
                  {project.analysis.deliverables.map((deliverable) => (
                    <div className="req" key={deliverable}>
                      <label className="row">
                        <input
                          type="checkbox"
                          checked={project.deliverablesCompleted.includes(
                            deliverable,
                          )}
                          onChange={(e) =>
                            controller.updateProject((c) => ({
                              ...c,
                              deliverablesCompleted: e.target.checked
                                ? [...c.deliverablesCompleted, deliverable]
                                : c.deliverablesCompleted.filter(
                                    (d) => d !== deliverable,
                                  ),
                            }))
                          }
                        />
                        {deliverable}
                      </label>
                    </div>
                  ))}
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

export function BriefQuestions({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const [technicalQuestion, setTechnicalQuestion] = useState("");
  function askQuestion() {
    const question = technicalQuestion.trim();
    if (project.role !== "developer" || !question) return;
    controller.commitProject(
      "Technical question raised",
      question,
      (current) => ({
        ...current,
        questions: [
          ...current.questions,
          {
            id: newId(),
            name: question,
            source: "Developer question",
            answer: "",
            example: "",
            why: "Technical clarification",
          },
        ],
      }),
    );
    setTechnicalQuestion("");
  }
  const [answers, setAnswers] = useState(
    () =>
      Object.fromEntries(
        project.questions.map((question) => [question.id, question.answer]),
      ) as Record<string, string>,
  );
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const done = project.questions.length - open;
  const percent = project.questions.length
    ? Math.round((done / project.questions.length) * 100)
    : 100;
  function saveAnswer(id: string) {
    if (project.role !== "client") return;
    const answer = (answers[id] || "").trim();
    if (!answer) {
      controller.showToast("Enter an answer before saving.");
      return;
    }
    controller.updateProject((current) => ({
      ...current,
      sentToDeveloper: false,
      proposal: current.proposal
        ? { ...current.proposal, status: "draft" }
        : undefined,
      approved: false,
      reviewCheck: false,
      revision: current.revision + 1,
      questions: current.questions.map((question) =>
        question.id === id ? { ...question, answer } : question,
      ),
    }));
    controller.showToast("Answer saved to shared brief");
  }
  return (
    <>
      <PageHeading
        label="Clarifications"
        title="Resolve the missing details"
        description="Answer each question in plain language. Saved responses become part of the shared brief."
        actions={
          <>
            <Button
              primary
              onClick={() =>
                navigate(project.role === "client" ? "studio" : "technical")
              }
            >
              {project.role === "client"
                ? "Continue to design"
                : "Technical plan"}
            </Button>
          </>
        }
      />
      {project.role === "developer" && (
        <section
          className="panel panel-body stack"
          style={{ marginBottom: 16 }}
        >
          <Field label="Raise a technical question">
            <textarea
              value={technicalQuestion}
              onChange={(e) => setTechnicalQuestion(e.target.value)}
              maxLength={1000}
              rows={2}
            />
          </Field>
          <Button
            primary
            disabled={!technicalQuestion.trim()}
            onClick={askQuestion}
          >
            Ask client
          </Button>
        </section>
      )}
      <div className="overview-grid">
        <div className="stack">
          {project.questions.map((question, index) => (
            <article className="q-card stack" key={question.id}>
              <div className="row between">
                <span className="eyebrow muted">Question {index + 1}</span>
                <Pill kind={question.answer ? "done" : "open"}>
                  {question.answer ? "Answered" : "Open"}
                </Pill>
              </div>
              <h2>{question.name}</h2>
              <div className="small muted">
                Source:{" "}
                {question.source === "Not specified in request"
                  ? question.source
                  : `“${question.source}”`}
                {" · "}
                {question.why}
              </div>
              <Field label="Client answer">
                <textarea
                  rows={2}
                  value={answers[question.id] ?? ""}
                  readOnly={project.role !== "client"}
                  placeholder={question.example || "Enter your answer"}
                  onChange={(event) =>
                    setAnswers((current) => ({
                      ...current,
                      [question.id]: event.target.value,
                    }))
                  }
                />
              </Field>
              <div className="row between">
                <span className="small muted">
                  {question.answer
                    ? "Saved to the revision"
                    : "Waiting for a response"}
                </span>
                {project.role === "client" ? (
                  <Button small primary onClick={() => saveAnswer(question.id)}>
                    Save answer
                  </Button>
                ) : (
                  <Button small onClick={() => controller.setRole("client")}>
                    Switch to client
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
        <aside className="stack">
          <div className="card stack">
            <h2>Clarification progress</h2>
            <div className="row between">
              <strong>
                {done} of {project.questions.length}
              </strong>
              <span className="small muted">{percent}%</span>
            </div>
            <div className="progress">
              <i style={{ width: `${percent}%` }} />
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

export function BriefReview({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const answered = project.questions.filter((question) =>
    question.answer.trim(),
  );
  function approve() {
    if (
      project.role !== "client" ||
      open ||
      !project.reviewCheck ||
      !allPages(project).some((page) => page.blocks.length) ||
      !project.pageScopeConfirmed ||
      project.approved
    )
      return;
    controller.updateProject((current) => ({
      ...current,
      approved: true,
      sentToDeveloper: true,
      history: [
        {
          label: "Scope approved",
          detail: `Client approved revision ${current.revision}`,
          time: new Date().toLocaleString(),
        },
        ...current.history,
      ],
    }));
    controller.showToast(
      "Scope approved and marked ready for developer review in this local workspace.",
    );
  }
  return (
    <>
      <PageHeading
        label="Scope approval"
        title="Review and approve scope"
        description="Confirm the requirements, client answers and visual design before creating the agreed brief."
        actions={
          <>
            <Button onClick={() => navigate("studio")}>View design</Button>
            <Button primary onClick={() => navigate("handoff")}>
              View handoff
            </Button>
          </>
        }
      />
      <div className="overview-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>What you are agreeing to</h2>
            <Pill kind={project.approved ? "done" : ""}>
              {project.approved ? "Approved" : `Revision ${project.revision}`}
            </Pill>
          </div>
          <div className="panel-body stack gap24">
            <div>
              <h3>Confirmed requirements</h3>
              {project.requirements.map((requirement) => (
                <div className="req" key={requirement.id}>
                  <strong>{requirement.name}</strong>
                  <div className="small muted">
                    Source: “{requirement.quote}”
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3>Client decisions</h3>
              {answered.map((question) => (
                <div className="req" key={question.id}>
                  <span className="small muted">{question.name}</span>
                  <p className="strong">{question.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <aside className="stack">
          <div className="card stack">
            <div className="row between">
              <h2>Approval checklist</h2>
              <Pill kind={project.approved ? "done" : open ? "open" : "done"}>
                {project.approved ? "Approved" : open ? "Blocked" : "Ready"}
              </Pill>
            </div>
            <p className="small">
              {allPages(project).length} pages ·{" "}
              {project.pageScopeConfirmed ? "Confirmed" : "Needs confirmation"}
            </p>
            {!project.pageScopeConfirmed && (
              <Button onClick={() => navigate("scope")}>
                Confirm page scope
              </Button>
            )}
            <label className="row" style={{ alignItems: "start" }}>
              <input
                type="checkbox"
                checked={project.reviewCheck}
                disabled={project.approved}
                onChange={(event) =>
                  controller.updateProject((current) => ({
                    ...current,
                    reviewCheck: event.target.checked,
                  }))
                }
              />
              <span className="small">
                I confirm that the brief and design reflect the agreed project
                scope.
              </span>
            </label>
            <Button
              primary
              disabled={
                project.role !== "client" ||
                project.approved ||
                open > 0 ||
                !project.reviewCheck ||
                !allPages(project).some((page) => page.blocks.length) ||
                !project.pageScopeConfirmed
              }
              onClick={approve}
            >
              {project.approved
                ? "Scope approved"
                : "Approve & send to developer"}
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}

export function BriefRequirements({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState("");
  const rows = [
    ...project.requirements.map((requirement) => ({
      id: requirement.id,
      name: requirement.name,
      source: `“${requirement.quote}”`,
      status: "Confirmed",
    })),
    ...project.questions.map((question) => ({
      id: question.id,
      name: question.name,
      source: question.answer
        ? `Client answer: ${question.answer}`
        : question.source,
      status: question.answer ? "Answered" : "Open",
    })),
  ];
  const visible = rows.filter(
    (row) => filter === "all" || row.status.toLowerCase() === filter,
  );
  const chosen = rows.find((row) => row.id === selected) || rows[0];
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  return (
    <>
      <PageHeading
        label="Requirements"
        title="Developer requirements"
        description="Review confirmed facts against the source request, then resolve missing details with the client."
        actions={
          <Button primary onClick={() => navigate("technical")}>
            Draft project proposal
          </Button>
        }
      />
      <div className="overview-grid req-layout" style={{ marginTop: 20 }}>
        <div className="panel">
          <div className="panel-head wrap">
            <h2>Requirement register</h2>
            <div className="tabbar">
              {["all", "confirmed", "open", "answered"].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  className={`tab ${filter === tab ? "active" : ""}`}
                  onClick={() => setFilter(tab)}
                >
                  {tab.slice(0, 1).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="table-scroll">
            <table className="reqtable">
              <thead>
                <tr>
                  <th>Requirement / question</th>
                  <th>Status</th>
                  <th>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.name}</strong>
                      <span className="small muted">{row.source}</span>
                    </td>
                    <td>
                      <Pill kind={row.status === "Open" ? "open" : "done"}>
                        {row.status}
                      </Pill>
                    </td>
                    <td>
                      <Button small onClick={() => setSelected(row.id)}>
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {chosen && (
          <aside className="card stack">
            <h2>Evidence</h2>
            <Pill kind={chosen.status === "Open" ? "open" : "done"}>
              {chosen.status}
            </Pill>
            <h3>{chosen.name}</h3>
            <div className="source">{chosen.source}</div>
            <Button onClick={() => navigate("brief")}>
              View original brief
            </Button>
            <Button primary onClick={() => navigate("questions")}>
              Ask client
            </Button>
          </aside>
        )}
      </div>
      {open > 0 && (
        <div className="notice" style={{ marginTop: 16 }}>
          {open} client question{open === 1 ? " remains" : "s remain"}{" "}
          unresolved.
        </div>
      )}
    </>
  );
}

export function BriefHandoff({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  return (
    <>
      <PageHeading
        label="Shared brief"
        title="Agreed project brief"
        description="A readable handoff for the client and a structured checklist for the developer."
        actions={
          <>
            <Button onClick={() => navigate("review")}>Review scope</Button>
            <Button
              primary
              disabled={!project.approved}
              onClick={() => controller.download("md")}
            >
              Download brief
            </Button>
          </>
        }
      />
      <div className="overview-grid">
        <article className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow muted">
                BriefForgeX · Revision {project.revision}
              </span>
              <h2 style={{ marginTop: 6 }}>{project.title}</h2>
            </div>
            <Pill kind={project.approved ? "done" : "open"}>
              {project.approved ? "Approved" : "Draft"}
            </Pill>
          </div>
          <div className="panel-body stack gap24">
            <div>
              <h3>Original request</h3>
              <p className="source" style={{ marginTop: 10 }}>
                {project.raw}
              </p>
            </div>
            <div>
              <h3>Confirmed requirements</h3>
              {project.requirements.map((requirement) => (
                <div className="req" key={requirement.id}>
                  <strong>{requirement.name}</strong>
                  <div className="small muted">
                    Evidence: “{requirement.quote}”
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3>Client decisions</h3>
              {project.questions.map((question) => (
                <div className="req" key={question.id}>
                  <div className="small muted">{question.name}</div>
                  <p className={question.answer ? "strong" : "accent"}>
                    {question.answer || "Unanswered"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </article>
        <aside className="stack">
          <div className="card stack">
            <h2>Export options</h2>
            <p className="small muted">
              {project.approved
                ? "The current approved revision is ready."
                : "Export unlocks after scope approval."}
            </p>
            <Button
              primary
              disabled={!project.approved}
              onClick={() => controller.download("md")}
            >
              Download Markdown
            </Button>
            <Button
              disabled={!project.approved}
              onClick={() => controller.download("json")}
            >
              Download structured JSON
            </Button>
            <Button disabled={!project.approved} onClick={() => window.print()}>
              Print / Save as PDF
            </Button>
          </div>
          <div className="card stack">
            <h2>Technical handoff</h2>
            <Pill kind={project.planReviewed ? "done" : ""}>
              {project.planReviewed ? "Developer reviewed" : "Review pending"}
            </Pill>
            <Button onClick={() => navigate("technical")}>
              View technical plan
            </Button>
          </div>
        </aside>
      </div>
    </>
  );
}

export function BriefHistory({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const status = project.approved
    ? "Approved"
    : open
      ? "Needs clarification"
      : "Ready for review";
  return (
    <>
      <PageHeading
        label="Revision history"
        title="Project decisions"
        description="Every meaningful change stays attached to the project. A new revision invalidates previous approval."
        actions={
          <Button onClick={() => navigate("brief")}>Back to brief</Button>
        }
      />
      <div className="overview-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Activity log</h2>
            <span className="small muted">Latest first</span>
          </div>
          <div className="panel-body timeline">
            {project.history.map((entry, index) => (
              <div className="event" key={`${entry.label}-${index}`}>
                <span className="eventdot">•</span>
                <div>
                  <div className="row between wrap">
                    <h3>{entry.label}</h3>
                    <span className="small muted">{entry.time}</span>
                  </div>
                  <p className="small muted">{entry.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <aside className="card stack">
          <h2>Current revision</h2>
          <div className="stat" style={{ fontSize: "2.7rem", fontWeight: 700 }}>
            {project.revision}
          </div>
          <Pill kind={project.approved ? "done" : open ? "open" : "done"}>
            {status}
          </Pill>
          <Button onClick={() => navigate("review")}>Review scope</Button>
        </aside>
      </div>
    </>
  );
}

export function BriefArchitecture({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const routeList = (routes: [string, string][]) =>
    routes.map(([route, path]) => (
      <button
        type="button"
        className="path-button"
        key={`${route}-${path}`}
        onClick={() => navigate(route)}
      >
        <strong>{route}</strong>
        <span className="mono muted">{path}</span>
      </button>
    ));
  return (
    <>
      <PageHeading
        label="Product plan"
        title="Website architecture"
        description="Round 1 design decisions, screen map and planned implementation."
        actions={
          <>
            <Button small onClick={controller.resetDemo}>
              Reset demo
            </Button>
            <Button primary onClick={() => navigate("welcome")}>
              Explore welcome
            </Button>
          </>
        }
      />
      <div className="stack gap24">
        <section className="panel">
          <div className="panel-head">
            <h2>Design system</h2>
            <span className="small muted">Three base colours</span>
          </div>
          <div className="panel-body grid2">
            <div className="stack">
              <div className="swatches">
                <div className="swatch cream">Cream #F1EDE3</div>
                <div className="swatch charcoal">Charcoal #12110E</div>
                <div className="swatch orange">Orange #FF6124</div>
              </div>
              <p className="small muted">
                Pale cream separates white panels. Charcoal is used for text and
                navigation, and orange highlights primary actions and
                selections.
              </p>
            </div>
            <div className="stack">
              <h1 style={{ fontSize: "2.2rem" }}>Editorial heading</h1>
              <h3>Clear interface typography</h3>
              <Button onClick={controller.toggleTheme}>
                Toggle light / dark
              </Button>
            </div>
          </div>
        </section>
        <div className="grid2">
          <section className="panel">
            <div className="panel-head">
              <h2>Client screens</h2>
            </div>
            <div className="panel-body path-list">
              {routeList([
                ["welcome", "/"],
                ["projects", "/projects"],
                ["intake", "/projects/new"],
                ["brief", "/projects/:id/brief"],
                ["questions", "/projects/:id/questions"],
                ["studio", "/projects/:id/studio"],
                ["review", "/projects/:id/review"],
              ])}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Developer and shared screens</h2>
            </div>
            <div className="panel-body path-list">
              {routeList([
                ["projects", "/projects"],
                ["requirements", "/projects/:id/requirements"],
                ["technical", "/projects/:id/technical"],
                ["handoff", "/projects/:id/handoff"],
                ["history", "/projects/:id/history"],
              ])}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
