import { useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import type { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import { sampleRequest } from "@/features/brief/mock/project";
import type { CanvasBlock } from "@/features/brief/types";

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
    navigate("projects");
  }
  return (
    <main className="welcome">
      <div className="eyebrow muted">HackTheFuture / Round 1 concept</div>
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
              Interactive prototype · sample data only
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
        label="Projects"
        title={
          project.role === "client" ? "Your projects" : "Developer workspace"
        }
        description={
          project.role === "client"
            ? "Start with an idea, clarify the details and review the agreed scope."
            : "Find the project brief, see unresolved questions and prepare the implementation plan."
        }
        actions={
          <Button primary onClick={() => navigate("intake")}>
            New request
          </Button>
        }
      />
      <div className="grid3 metrics">
        <div className="card metric">
          <span className="label">Active projects</span>
          <div className="stat">1</div>
          <span className="small muted">Demo workspace</span>
        </div>
        <div className={`card metric ${open ? "open" : ""}`}>
          <span className="label">Open questions</span>
          <div className="stat">{open}</div>
          <span className="small muted">Need a response</span>
        </div>
        <div className="card metric">
          <span className="label">Briefs approved</span>
          <div className="stat">{project.approved ? "1" : "0"}</div>
          <span className="small muted">Ready to export</span>
        </div>
      </div>
      <div className="panel" style={{ marginTop: 22 }}>
        <div className="panel-head">
          <h2>Projects</h2>
          <span className="small muted">1 project</span>
        </div>
        <div className="project-row">
          <div className="row">
            <div className="project-avatar">{project.title.charAt(0)}</div>
            <div>
              <h3>{project.title}</h3>
              <div className="small muted">
                Revision {project.revision} · {status}
              </div>
            </div>
          </div>
          <div className="project-status">
            <Pill kind={project.approved ? "done" : open ? "open" : "done"}>
              {status}
            </Pill>
          </div>
          <div className="project-date small muted">
            {
              project.questions.filter((question) => question.answer.trim())
                .length
            }
            /{project.questions.length} answered
          </div>
          <Button
            primary
            onClick={() =>
              navigate(project.role === "developer" ? "requirements" : "brief")
            }
          >
            Open
          </Button>
        </div>
      </div>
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
  const [title, setTitle] = useState(controller.project.title);
  const [request, setRequest] = useState(controller.project.raw);
  async function analyze() {
    if (await controller.analyzeRequest(title, request)) navigate("brief");
  }
  return (
    <>
      <PageHeading
        label="New request"
        title="Start with what you know"
        description="Describe the project in your own words. You do not need to know any technical terminology."
      />
      <div className="intake-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Project request</h2>
            <Button
              small
              onClick={() => {
                setTitle("Event website");
                setRequest(sampleRequest);
              }}
            >
              Use sample
            </Button>
          </div>
          <div className="panel-body stack">
            <Field label="Project name">
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. College event website"
              />
            </Field>
            <Field label="What would you like to build?">
              <textarea
                rows={7}
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                placeholder="Tell us what you want, even if the idea is incomplete."
              />
            </Field>
            <p className="small muted">
              Include goals, users or features if you know them. Missing details
              will be surfaced as questions.
            </p>
            <div className="notice">
              Prototype: the sample analysis is simulated. No text is sent to
              NVIDIA or any external API. Starting a request replaces this
              browser&apos;s current demo project.
            </div>
            <div className="row between wrap">
              <Button onClick={() => navigate("projects")}>Back</Button>
              <Button primary onClick={analyze} disabled={controller.busy}>
                {controller.busy ? "Analyzing…" : "Analyze request"}
              </Button>
            </div>
            {controller.error && (
              <div className="notice" role="alert">
                <strong>Analysis failed.</strong> {controller.error}
                <div style={{ marginTop: 10 }}>
                  <Button
                    small
                    onClick={async () => {
                      if (await controller.retryAnalysis()) navigate("brief");
                    }}
                    disabled={controller.busy}
                  >
                    Retry
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>
        <aside className="stack">
          <div className="card stack">
            <h2>What happens next</h2>
            {[
              "Extract stated facts",
              "Identify gaps",
              "Ask clear questions",
            ].map((step, index) => (
              <div className="row" key={step}>
                <span className={`check ${index === 0 ? "on" : ""}`}>
                  {index + 1}
                </span>
                <div>
                  <strong>{step}</strong>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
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
                      {deliverable}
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
      approved: false,
      reviewCheck: false,
      revision: current.revision + 1,
      questions: current.questions.map((question) =>
        question.id === id ? { ...question, answer } : question,
      ),
    }));
    controller.showToast("Answer saved to shared brief");
  }
  function fillAnswers() {
    controller.updateProject((current) => ({
      ...current,
      approved: false,
      reviewCheck: false,
      revision: current.revision + 1,
      questions: current.questions.map((question) => ({
        ...question,
        answer:
          question.answer || question.example || "To be confirmed manually",
      })),
    }));
    setAnswers(
      Object.fromEntries(
        project.questions.map((question) => [
          question.id,
          question.answer || question.example || "To be confirmed manually",
        ]),
      ),
    );
    controller.showToast("Sample answers entered");
  }
  return (
    <>
      <PageHeading
        label="Clarifications"
        title="Resolve the missing details"
        description="Answer each question in plain language. Saved responses become part of the shared brief."
        actions={
          <>
            {project.role === "client" && project.raw === sampleRequest && (
              <Button small onClick={fillAnswers}>
                Fill sample answers
              </Button>
            )}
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

export function BriefStudio({
  controller,
  navigate,
}: {
  controller: BriefController;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const [title, setTitle] = useState(
    project.blocks.find((block) => block.id === project.selected)?.title || "",
  );
  const [body, setBody] = useState(
    project.blocks.find((block) => block.id === project.selected)?.body || "",
  );
  const [button, setButton] = useState(
    project.blocks.find((block) => block.id === project.selected)?.button || "",
  );
  const selected = project.blocks.find(
    (block) => block.id === project.selected,
  );
  function selectBlock(id: string) {
    const block = project.blocks.find((item) => item.id === id);
    controller.updateProject((current) => ({ ...current, selected: id }));
    if (block) {
      setTitle(block.title);
      setBody(block.body);
      setButton(block.button);
    }
  }
  function applyBlock() {
    if (!selected || !title.trim()) {
      controller.showToast("Block title is required.");
      return;
    }
    controller.rememberDesign();
    controller.updateProject((current) => ({
      ...current,
      revision: current.revision + 1,
      approved: false,
      reviewCheck: false,
      planReviewed: false,
      blocks: current.blocks.map((block) =>
        block.id === current.selected
          ? { ...block, title: title.trim(), body, button }
          : block,
      ),
    }));
    controller.showToast("Design changes saved");
  }
  function removeBlock() {
    if (!selected) return;
    controller.rememberDesign();
    controller.updateProject((current) => ({
      ...current,
      blocks: current.blocks.filter((block) => block.id !== current.selected),
      selected:
        current.blocks.find((block) => block.id !== current.selected)?.id || "",
      revision: current.revision + 1,
      approved: false,
    }));
    controller.showToast("Block removed");
  }
  return (
    <>
      <PageHeading
        label="Client Studio"
        title="Shape your page visually"
        description="Add, reorder and edit sections without code. Every design change updates the project revision."
        actions={
          <>
            <Button
              small
              disabled={!project.designUndo.length}
              onClick={() => controller.restoreDesign("undo")}
            >
              Undo
            </Button>
            <Button
              small
              disabled={!project.designRedo.length}
              onClick={() => controller.restoreDesign("redo")}
            >
              Redo
            </Button>
            <Button primary onClick={() => navigate("review")}>
              Review scope
            </Button>
          </>
        }
      />
      <div className="editor">
        <aside className="editor-sidebar">
          <h2>Add blocks</h2>
          <p className="small muted" style={{ margin: "8px 0 15px" }}>
            Drag onto the canvas or click to add.
          </p>
          <div className="palette">
            {(
              [
                "Hero",
                "Text",
                "Form",
                "Features",
                "CTA",
                "Footer",
              ] as CanvasBlock["type"][]
            ).map((type, index) => (
              <button
                key={type}
                className="blocktile"
                draggable
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", `palette:${type}`)
                }
                onClick={() => controller.addBlock(type)}
              >
                <span aria-hidden="true">
                  {["▧", "≡", "▤", "▦", "◉", "▱"][index]}
                </span>
                {type}
              </button>
            ))}
          </div>
        </aside>
        <section
          className="editor-canvas"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const data = event.dataTransfer.getData("text/plain");
            if (data.startsWith("palette:")) {
              controller.addBlock(data.slice(8) as CanvasBlock["type"]);
            } else if (data.startsWith("block:")) {
              const id = data.slice(6);
              const index = project.blocks.findIndex(
                (block) => block.id === id,
              );
              if (index >= 0) {
                controller.rememberDesign();
                controller.updateProject((current) => {
                  const blocks = [...current.blocks];
                  const block = blocks.splice(index, 1)[0];
                  if (!block) return current;
                  blocks.push(block);
                  return {
                    ...current,
                    blocks,
                    selected: id,
                    revision: current.revision + 1,
                  };
                });
              }
            }
          }}
        >
          <div className="canvas-top">
            <div>
              <span className="label">Page canvas</span>
              <div className="small muted">{project.title}</div>
            </div>
            <div className="tabbar">
              <Button
                small
                primary={project.device === "desktop"}
                onClick={() =>
                  controller.updateProject((current) => ({
                    ...current,
                    device: "desktop",
                  }))
                }
              >
                Desktop
              </Button>
              <Button
                small
                primary={project.device === "mobile"}
                onClick={() =>
                  controller.updateProject((current) => ({
                    ...current,
                    device: "mobile",
                  }))
                }
              >
                Mobile
              </Button>
            </div>
          </div>
          <div
            className={`canvas-paper ${project.device === "mobile" ? "phone" : ""}`}
          >
            {project.blocks.map((block) => (
              <div
                key={block.id}
                draggable
                className={`pageblock ${block.id === project.selected ? "selected" : ""}`}
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", `block:${block.id}`)
                }
                onClick={() => selectBlock(block.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ")
                    selectBlock(block.id);
                }}
                role="button"
                tabIndex={0}
              >
                {block.type === "Hero" ? (
                  <div className="sample-hero">
                    <span className="eyebrow">{block.body}</span>
                    <h2>{block.title}</h2>
                    <span className="fakebutton">{block.button}</span>
                  </div>
                ) : (
                  <div className="sample-block">
                    <h3>{block.title}</h3>
                    <p className="small">{block.body}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <aside className="inspector">
          <h2>Block properties</h2>
          {selected ? (
            <div className="stack">
              <Field label="Title">
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                />
              </Field>
              <Field
                label={selected.type === "Hero" ? "Eyebrow" : "Description"}
              >
                <textarea
                  rows={3}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                />
              </Field>
              {selected.type === "Hero" && (
                <Field label="Button label">
                  <input
                    value={button}
                    onChange={(event) => setButton(event.target.value)}
                  />
                </Field>
              )}
              <Button primary onClick={applyBlock}>
                Apply changes
              </Button>
              <div className="block-controls">
                <Button small onClick={() => controller.moveBlock(-1)}>
                  Move up
                </Button>
                <Button small onClick={() => controller.moveBlock(1)}>
                  Move down
                </Button>
              </div>
              <Button danger onClick={removeBlock}>
                Remove block
              </Button>
            </div>
          ) : (
            <p className="small muted">
              Choose a section or add one from the palette.
            </p>
          )}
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
      !project.blocks.length ||
      project.approved
    )
      return;
    controller.updateProject((current) => ({
      ...current,
      approved: true,
      history: [
        {
          label: "Scope approved",
          detail: `Client approved revision ${current.revision}`,
          time: new Date().toLocaleString(),
        },
        ...current.history,
      ],
    }));
    controller.showToast("Scope approved. Export is now unlocked.");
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
                !project.blocks.length
              }
              onClick={approve}
            >
              {project.approved ? "Scope approved" : "Approve scope"}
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
            Draft technical plan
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

export function BriefTechnical({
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
  const isEvent = project.requirements.some((requirement) =>
    requirement.name.toLowerCase().includes("registration"),
  );
  const fields = project.questions.find(
    (question) => question.id === "q1",
  )?.answer;
  const safeFields =
    fields && isEvent
      ? fields
          .split(/,| and /)
          .map((field) => field.trim())
          .filter(Boolean)
          .slice(0, 6)
      : [];
  const model = isEvent
    ? `Registration {\n  id: string\n  eventId: string\n${safeFields.length ? safeFields.map((field) => `  ${field.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase()}: string`).join("\n") : "  // Fields pending client confirmation"}\n}\n\n// Validate approved fields on server`
    : "Resource {\n  id: string\n  // Define fields after clarification\n}";
  return (
    <>
      <PageHeading
        label="Technical plan"
        title="Implementation draft"
        description="Proposed APIs, data model and acceptance tests. Treat every unresolved detail as a blocker."
        actions={
          <Button primary onClick={() => navigate("handoff")}>
            Shared brief
          </Button>
        }
      />
      <div className="notice" style={{ marginBottom: 20 }}>
        {project.approved
          ? "Scope approved. The technical draft still needs developer review."
          : open
            ? `Awaiting ${open} client answer${open === 1 ? "" : "s"}. Technical suggestions are draft only.`
            : "Client questions are answered. Scope approval is still required."}
      </div>
      <div className="detail-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>API design</h2>
            <Pill>Proposed</Pill>
          </div>
          <div className="panel-body stack">
            <div className="api">
              <span className="api-method">POST</span>{" "}
              <code className="mono">
                {isEvent ? "/api/registrations" : "/api/[resource]"}
              </code>
            </div>
            <div className="api">
              <span className="api-method">GET</span>{" "}
              <code className="mono">
                {isEvent ? "/api/events/:id" : "/api/[resource]/:id"}
              </code>
            </div>
            <h3>Draft data model</h3>
            <pre className="code">{model}</pre>
          </div>
        </section>
        <section className="stack">
          <div className="card stack">
            <h2>Acceptance criteria</h2>
            <ul className="checklist">
              <li>
                <span className="check">1</span>Only source-supported
                requirements are confirmed.
              </li>
              <li>
                <span className="check">2</span>Required form fields match
                client-approved answers.
              </li>
              <li>
                <span className="check">3</span>Missing or invalid inputs
                display a clear error.
              </li>
              <li>
                <span className="check">4</span>Final scope approval is required
                before export.
              </li>
            </ul>
          </div>
          <div className="card stack">
            <h2>Developer review</h2>
            <label className="row" style={{ alignItems: "start" }}>
              <input
                type="checkbox"
                checked={project.planReviewed}
                onChange={(event) =>
                  controller.updateProject((current) => ({
                    ...current,
                    planReviewed: event.target.checked,
                  }))
                }
              />
              <span className="small">
                I have reviewed the proposed endpoints and tests.
              </span>
            </label>
          </div>
        </section>
      </div>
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
                <div className="swatch cream">Cream #F3EFE5</div>
                <div className="swatch navy">Navy #142139</div>
                <div className="swatch red">Red #D51D2A</div>
              </div>
              <p className="small muted">
                Cream and dark navy are the primary surfaces and text. Red is
                reserved for missing details, selection or blocking actions.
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
