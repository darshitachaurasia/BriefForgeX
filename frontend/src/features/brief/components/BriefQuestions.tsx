import type { BriefScreenProps } from "../hooks/use-brief-project";
import { ArrowRight, MessageCircle, CheckCircle2 } from "lucide-react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import { newId } from "@/features/editor/studio-model";
import { useState } from "react";
export function BriefQuestions({ controller, navigate }: BriefScreenProps) {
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
                : "Project proposal"}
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
          {project.questions.length === 0 && (
            <div className="panel empty-projects">
              <span className="empty-icon">
                <CheckCircle2 size={32} />
              </span>
              <h2>No open questions</h2>
              <p className="muted">
                Review the design and confirm the scope when you're ready.
              </p>
              <Button primary onClick={() => navigate("studio")}>
                View design <ArrowRight size={17} />
              </Button>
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
                question.source === "Missing from request" ||
                question.source === "Developer question"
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
            <h2 className="icon-heading">
              <MessageCircle size={19} /> Clarification progress
            </h2>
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
