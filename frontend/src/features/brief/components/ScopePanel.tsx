import { ListChecks, MessageCircle } from "lucide-react";
import { Button, Pill, Panel } from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
import { RequirementStatus } from "./RequirementStatus";

export function ScopeEvidence({
  controller,
  navigate,
  verify = false,
}: BriefScreenProps & { verify?: boolean }) {
  const { project } = controller;
  const { requirements, questions } = project;
  const answered = questions.filter((q) => q.answer.trim()).length;
  return (
    <>
      <Panel
        icon={ListChecks}
        title={verify ? "Scope to verify" : "Requirements and evidence"}
        status={<Pill>{requirements.length} total</Pill>}
      >
        {!requirements.length && (
          <p className="muted">No requirements recorded.</p>
        )}
        {requirements.map((item) => (
          <div className="scope-entry" key={item.id}>
            <div className="row between wrap">
              <strong>{item.name}</strong>
              <RequirementStatus controller={controller} item={item} />
            </div>
            <blockquote>“{item.quote}”</blockquote>
          </div>
        ))}
        {verify && (
          <Button onClick={() => navigate("requirements")}>
            Review requirements
          </Button>
        )}
      </Panel>
      <Panel
        icon={MessageCircle}
        title="Client decisions"
        status={
          questions.length > 0 && (
            <Pill kind={answered === questions.length ? "done" : "open"}>
              {answered}/{questions.length} answered
            </Pill>
          )
        }
      >
        {!questions.length && <p className="muted">No questions raised.</p>}
        {questions.map((item) => (
          <div key={item.id} className="scope-entry">
            <strong>{item.name}</strong>
            {item.answer ? (
              <p>{item.answer}</p>
            ) : (
              <span className="small accent">Awaiting client response</span>
            )}
          </div>
        ))}
        {verify && (
          <Button onClick={() => navigate("questions")}>Clarifications</Button>
        )}
      </Panel>
    </>
  );
}
