import { useEffect, useState } from "react";
import {
  Button,
  Field,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefRequirements({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState("");
  const [requirementDraft, setRequirementDraft] = useState("");
  const rows = [
    ...project.requirements.map((requirement) => ({
      id: requirement.id,
      name: requirement.name,
      source: `“${requirement.quote}”`,
      status: "Confirmed",
    })),
    ...project.questions.map((question) => ({
      id: "question:" + question.id,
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
  const [newName, setNewName] = useState("");
  const [quote, setQuote] = useState("");
  const chosen = visible.find((row) => row.id === selected) || visible[0];
  const chosenRequirement = project.requirements.find(
    (requirement) =>
      chosen?.status === "Confirmed" && requirement.id === chosen?.id,
  );
  useEffect(
    () => setRequirementDraft(chosenRequirement?.name ?? ""),
    [chosenRequirement?.id, chosenRequirement?.name],
  );
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  return (
    <>
      <PageHeading
        label="Requirements"
        title={
          project.role === "client"
            ? "Project requirements"
            : "Developer requirements"
        }
        description="Review confirmed facts against the source request, then resolve missing details with the client."
        actions={
          <Button
            primary
            onClick={() =>
              navigate(project.role === "client" ? "questions" : "technical")
            }
          >
            {project.role === "client"
              ? "Client clarifications"
              : "Draft technical plan"}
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
                {!visible.length && (
                  <tr>
                    <td colSpan={3} className="muted">
                      {project.requirements.length || project.questions.length
                        ? "No records for this filter."
                        : "No requirements or clarification questions yet. Analyze a client request first."}
                    </td>
                  </tr>
                )}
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
                      <Button
                        small
                        onClick={() => {
                          setSelected(row.id);
                          document
                            .getElementById("evidence")
                            ?.scrollIntoView({ block: "nearest" });
                        }}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <aside className="stack">
          <div className="card stack">
            <h2>Add requirement</h2>
            <p className="source">{project.raw}</p>
            <Field label="New requirement">
              <input
                maxLength={500}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
              />
            </Field>
            <Field label="Exact quote from request">
              <textarea
                maxLength={4000}
                value={quote}
                onChange={(event) => setQuote(event.target.value)}
              />
            </Field>
            <Button
              onClick={() => {
                const evidence = quote.trim(),
                  name = newName.trim();
                if (!name || !evidence || !project.raw.includes(evidence)) {
                  controller.showToast(
                    "Enter a requirement and copy an exact phrase from the request.",
                  );
                  return;
                }
                const id = "req-" + Date.now();
                controller.commitProject(
                  "Requirement added",
                  name,
                  (current) => ({
                    ...current,
                    requirements: [
                      ...current.requirements,
                      { id, name, quote: evidence, kind: "confirmed" },
                    ],
                  }),
                );
                setSelected(id);
                setFilter("all");
                setNewName("");
                setQuote("");
              }}
            >
              Add requirement
            </Button>
          </div>
          {chosen && (
            <aside className="card stack">
              <h2 id="evidence">Evidence</h2>
              <Pill kind={chosen.status === "Open" ? "open" : "done"}>
                {chosen.status}
              </Pill>
              {chosenRequirement ? (
                <>
                  <Field label="Requirement name">
                    <input
                      maxLength={500}
                      value={requirementDraft}
                      onChange={(event) =>
                        setRequirementDraft(event.target.value)
                      }
                    />
                  </Field>
                  <div>
                    <span className="label">Immutable source evidence</span>
                    <div className="source">“{chosenRequirement.quote}”</div>
                  </div>
                  <Button
                    primary
                    onClick={() => {
                      const name = requirementDraft.trim();
                      if (!name) {
                        controller.showToast("Requirement name is required.");
                        return;
                      }
                      if (name === chosenRequirement.name) {
                        controller.showToast(
                          "There are no requirement changes.",
                        );
                        return;
                      }
                      controller.commitProject(
                        "Requirement edited",
                        name,
                        (current) => ({
                          ...current,
                          requirements: current.requirements.map(
                            (requirement) =>
                              requirement.id === chosenRequirement.id
                                ? { ...requirement, name }
                                : requirement,
                          ),
                        }),
                      );
                      controller.showToast(
                        "Requirement updated; source quote retained.",
                      );
                    }}
                  >
                    Save requirement
                  </Button>
                  <Button
                    danger
                    onClick={() => {
                      controller.commitProject(
                        "Requirement removed",
                        chosenRequirement.name,
                        (current) => ({
                          ...current,
                          requirements: current.requirements.filter(
                            (requirement) =>
                              requirement.id !== chosenRequirement.id,
                          ),
                        }),
                      );
                      setSelected("");
                    }}
                  >
                    Remove requirement
                  </Button>
                </>
              ) : (
                <>
                  <h3>{chosen.name}</h3>
                  <div className="source">{chosen.source}</div>
                </>
              )}
              <Button onClick={() => navigate("brief")}>
                View original brief
              </Button>
              <Button primary onClick={() => navigate("questions")}>
                {project.role === "client" ? "Answer questions" : "Ask client"}
              </Button>
            </aside>
          )}
        </aside>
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
