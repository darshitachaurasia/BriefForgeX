import { AnalysisNotes } from "./AnalysisNotes";
import { Quote, ScanText } from "lucide-react";
import { PagedList } from "./PagedList";
import { suggestedTopics } from "../utils/clarifications";
import type { BriefScreenProps } from "../hooks/use-brief-project";
import { ArrowRight, MessageCircle, CheckCircle2 } from "lucide-react";
import {
  Panel,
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
  const developer = project.role === "developer";
  const topics = suggestedTopics(project);
  function askQuestion(name: string, topic?: string) {
    const question = name.trim();
    if ((!topic && project.role !== "developer") || !question) return;
    controller.commitProject(
      topic ? "Clarification added" : "Technical question raised",
      question,
      (current) => ({
        ...current,
        questions: [
          ...current.questions,
          {
            id: newId(),
            name: question,
            source: topic ? "Not specified in request" : "Developer question",
            answer: "",
            example: "",
            why: topic ?? "Technical clarification",
          },
        ],
      }),
    );
    if (!topic) setTechnicalQuestion("");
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
        title={developer ? "Questions for the client" : "Client questions"}
        description={
          developer
            ? "Ask technical questions and review the client’s responses here."
            : "Save each answer to update the shared brief."
        }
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
      <div className="overview-grid">
        <div className="stack">
          {developer && (
            <Panel icon={MessageCircle} title="Ask the client">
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
                onClick={() => askQuestion(technicalQuestion)}
              >
                Ask client
              </Button>
            </Panel>
          )}
          {project.questions.length === 0 && (
            <div className="panel empty-projects">
              <span className="empty-icon">
                <CheckCircle2 size={32} />
              </span>
              <h2>No open questions</h2>
              <p className="muted">
                {developer
                  ? "Review the client design or raise a technical question above."
                  : "Review the design and confirm the scope when you're ready."}
              </p>
              <Button primary onClick={() => navigate("studio")}>
                View design <ArrowRight size={17} />
              </Button>
            </div>
          )}
          <PagedList
            items={project.questions}
            size={3}
            label="Client questions"
          >
            {(items) =>
              items.map((question) => (
                <Panel
                  key={question.id}
                  icon={MessageCircle}
                  title={question.name}
                  status={
                    <Pill kind={question.answer ? "done" : "open"}>
                      {question.answer ? "Answered" : "Open"}
                    </Pill>
                  }
                >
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
                  {developer ? (
                    <div className="scope-entry">
                      <strong>
                        {question.answer
                          ? "Client response"
                          : "Awaiting client response"}
                      </strong>
                      {question.answer && <p>{question.answer}</p>}
                    </div>
                  ) : (
                    <>
                      <Field label="Client answer">
                        <textarea
                          rows={2}
                          value={answers[question.id] ?? ""}
                          placeholder={question.example || "Enter your answer"}
                          onChange={(event) =>
                            setAnswers((current) => ({
                              ...current,
                              [question.id]: event.target.value,
                            }))
                          }
                        />
                      </Field>
                      <div className="row between wrap">
                        <span className="small muted">
                          {question.answer
                            ? "Saved to the revision"
                            : "Waiting for a response"}
                        </span>
                        <Button
                          small
                          primary
                          onClick={() => saveAnswer(question.id)}
                        >
                          Save answer
                        </Button>
                      </div>
                    </>
                  )}
                </Panel>
              ))
            }
          </PagedList>
        </div>
        <aside className="stack">
          <Panel title="Original request" icon={Quote}>
            <p>{project.raw}</p>
          </Panel>
          <Panel title="Clarification progress" icon={CheckCircle2}>
            <div className="row between">
              <strong>
                {done} of {project.questions.length}
              </strong>
              <span className="small muted">{percent}%</span>
            </div>
            <div className="progress">
              <i style={{ width: `${percent}%` }} />
            </div>
          </Panel>
          {project.analysis &&
            project.analysis.ambiguousStatements.length +
              project.analysis.missingDecisions.length +
              project.analysis.inferredInformation.length >
              0 && (
              <Panel title="Request analysis" icon={ScanText} collapsible>
                <AnalysisNotes controller={controller} />
              </Panel>
            )}
          {topics.length > 0 && (
            <Panel title="Other decisions to consider" icon={MessageCircle}>
              <p className="small muted">Choose a topic to add a question.</p>
              <div className="row wrap">
                {topics.map(([topic, , prompt]) => (
                  <Button
                    key={topic}
                    small
                    onClick={() => askQuestion(prompt, topic)}
                  >
                    {topic}
                  </Button>
                ))}
              </div>
            </Panel>
          )}
        </aside>
      </div>
    </>
  );
}
