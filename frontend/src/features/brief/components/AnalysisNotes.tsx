import { useState } from "react";
import { Button, Field } from "@/components/common/BriefPrimitives";
import type { BriefController } from "../hooks/use-brief-project";

function AnalysisNote({
  text,
  reason,
  quote,
  save,
}: {
  text: string;
  reason: string;
  quote?: string;
  save: (text: string, reason: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [statement, setStatement] = useState(text);
  const [detail, setDetail] = useState(reason);
  return (
    <div className="req stack">
      {editing ? (
        <>
          <Field label="Analysis note">
            <textarea
              maxLength={1000}
              value={statement}
              onChange={(event) => setStatement(event.target.value)}
            />
          </Field>
          <Field label="Explanation">
            <textarea
              maxLength={1000}
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
            />
          </Field>
        </>
      ) : (
        <>
          <strong>{text}</strong>
          <p className="small muted">{reason}</p>
        </>
      )}
      {quote && <div className="quote">“{quote}”</div>}
      <div className="row">
        {editing ? (
          <>
            <Button
              small
              primary
              disabled={
                !statement.trim() ||
                !detail.trim() ||
                (statement.trim() === text && detail.trim() === reason)
              }
              onClick={() => {
                save(statement.trim(), detail.trim());
                setEditing(false);
              }}
            >
              Save note
            </Button>
            <Button small onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </>
        ) : (
          <Button
            small
            onClick={() => {
              setStatement(text);
              setDetail(reason);
              setEditing(true);
            }}
          >
            Edit note
          </Button>
        )}
      </div>
    </div>
  );
}

export function AnalysisNotes({ controller }: { controller: BriefController }) {
  const analysis = controller.project.analysis;
  if (!analysis) return null;
  const { ambiguousStatements, missingDecisions, inferredInformation } =
    analysis;
  if (
    !ambiguousStatements.length &&
    !missingDecisions.length &&
    !inferredInformation.length
  )
    return <p className="small muted">No analysis notes recorded.</p>;
  function save(
    patch: Partial<
      Pick<
        NonNullable<typeof analysis>,
        "ambiguousStatements" | "missingDecisions" | "inferredInformation"
      >
    >,
  ) {
    controller.commitProject(
      "Analysis note edited",
      "Source evidence retained",
      (current) =>
        current.analysis
          ? { ...current, analysis: { ...current.analysis, ...patch } }
          : current,
    );
  }
  return (
    <>
      {ambiguousStatements.length > 0 && <h3>Ambiguities</h3>}
      {ambiguousStatements.map((item, index) => (
        <AnalysisNote
          key={index}
          text={item.statement}
          reason={item.reason}
          quote={item.quote}
          save={(statement, reason) =>
            save({
              ambiguousStatements: ambiguousStatements.with(index, {
                ...item,
                statement,
                reason,
              }),
            })
          }
        />
      ))}
      {missingDecisions.length > 0 && <h3>Missing decisions</h3>}
      {missingDecisions.map((item, index) => (
        <AnalysisNote
          key={index}
          text={item.decision}
          reason={item.whyItMatters}
          save={(decision, whyItMatters) =>
            save({
              missingDecisions: missingDecisions.with(index, {
                ...item,
                decision,
                whyItMatters,
              }),
            })
          }
        />
      ))}
      {inferredInformation.length > 0 && <h3>Inferred information</h3>}
      {inferredInformation.map((item, index) => (
        <AnalysisNote
          key={index}
          text={item.statement}
          reason={item.rationale}
          save={(statement, rationale) =>
            save({
              inferredInformation: inferredInformation.with(index, {
                ...item,
                statement,
                rationale,
              }),
            })
          }
        />
      ))}
    </>
  );
}
