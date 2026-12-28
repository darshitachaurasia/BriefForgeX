import { useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefQuestions({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const [answers, setAnswers] = useState(
    () =>
      Object.fromEntries(
        project.questions.map((question) => [question.id, question.answer]),
      ) as Record<string, string>,
  );
  const [newQuestion, setNewQuestion] = useState("");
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
    if (
      project.questions.find((question) => question.id === id)?.answer ===
      answer
    ) {
      controller.showToast("Answer is already saved.");
      return;
    }
    controller.commitProject(
      "Client clarification answered",
      project.questions.find((question) => question.id === id)?.name ??
        "Clarification",
      (current) => ({
        ...current,
        questions: current.questions.map((question) =>
          question.id === id ? { ...question, answer } : question,
        ),
      }),
    );
    controller.showToast("Answer saved to local brief");
  }
  function addQuestion() {
    const text = newQuestion.trim();
    if (!text) {
      controller.showToast("Enter a clarification question first.");
      return;
    }
    const id = `q-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
    controller.commitProject("Clarification added", text, (current) => ({
      ...current,
      questions: [
        ...current.questions,
        {
          id,
          name: text,
          source: "Missing from request",
          answer: "",
          example: "",
          why: "Added by the developer for client clarification.",
        },
      ],
    }));
    setAnswers((current) => ({ ...current, [id]: "" }));
    setNewQuestion("");
    controller.showToast("Clarification added");
  }
  return (
    <>
      <PageHeading
        label="Clarifications"
        title="Resolve the missing details"
        description="Answer each question in plain language. Saved responses become part of your local brief."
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
      <div className="overview-grid">
        <div className="stack">
          {!project.questions.length && (
            <div className="card empty">
              <h2>No clarification questions yet</h2>
              <p className="small muted">
                Questions identified by analysis will appear here. Developers
                can add follow-up questions.
              </p>
            </div>
          )}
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
                {question.source === "Not specified in request" ||
                question.source === "Missing from request"
                  ? question.source
                  : `“${question.source}”`}
                {" · "}
                {question.why}
              </div>
              <Field label="Client answer">
                <textarea
                  rows={2}
                  value={answers[question.id] ?? question.answer}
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
          {project.role === "developer" && (
            <div className="card stack">
              <h2>Add a client clarification</h2>
              <Field label="Question">
                <textarea
                  rows={3}
                  value={newQuestion}
                  onChange={(event) => setNewQuestion(event.target.value)}
                  placeholder="Ask a specific question that blocks implementation."
                />
              </Field>
              <Button onClick={addQuestion}>Add question</Button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
