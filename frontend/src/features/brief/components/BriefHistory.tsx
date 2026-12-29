import { PagedList } from "./PagedList";
import { History } from "lucide-react";
import {
  Panel,
  Button,
  PageHeading,
  Pill,
} from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefHistory({ controller, navigate }: BriefScreenProps) {
  const { project } = controller;
  const open = project.questions.filter(
    (question) => !question.answer.trim(),
  ).length;
  const pending = project.requirements.some((item) => item.kind === "pending");
  const status = project.approved
    ? "Approved"
    : open
      ? "Needs clarification"
      : pending
        ? "Requirements need confirmation"
        : "Ready for review";
  return (
    <>
      <PageHeading
        label="Project decisions"
        title="Revision history"
        description="Scope changes create a new revision and reopen approval."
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
            <PagedList
              items={project.history}
              size={8}
              label="Revision history"
            >
              {(entries) =>
                entries.map((entry, index) => (
                  <div className="event" key={`${entry.label}-${index}`}>
                    <span className="eventdot">•</span>
                    <div>
                      <div className="row between wrap">
                        <h3>
                          {entry.revision && `R${entry.revision} · `}
                          {entry.label}
                        </h3>
                        <span className="small muted">{entry.time}</span>
                      </div>
                      <p className="small muted">{entry.detail}</p>
                    </div>
                  </div>
                ))
              }
            </PagedList>
          </div>
        </section>
        <aside>
          <Panel
            title="Current revision"
            icon={History}
            status={<Pill>R{project.revision}</Pill>}
          >
            <Pill
              kind={
                project.approved ? "done" : open || pending ? "open" : "done"
              }
            >
              {status}
            </Pill>
            <Button onClick={() => navigate("review")}>Review scope</Button>
          </Panel>
        </aside>
      </div>
    </>
  );
}
