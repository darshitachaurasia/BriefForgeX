import { hasProject } from "@/features/brief/workspace";
import { useState } from "react";
import {
  UserRound,
  Layers3,
  CheckCircle2,
  Pencil,
  Monitor,
  CalendarDays,
  ShieldCheck,
  ChevronRight,
  Mail,
  MessageCircle,
  ExternalLink,
  Send,
} from "lucide-react";
import { Button, Field, Pill } from "@/components/common/BriefPrimitives";
import type { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import type { ProjectProposal } from "@/features/brief/types";
import { CanvasViewport } from "@/features/editor/CanvasViewport";
import {
  activePage,
  allPages,
  newId,
  switchPage,
} from "@/features/editor/studio-model";
import { DesignCanvas } from "@/features/editor/DesignStudio";
import {
  formatBudget,
  emptyClientDetails,
  newProposal,
  proposalReady,
} from "./proposal-model";

import { EstimateCard } from "./EstimateCard";

import { TechnologyStack } from "./TechnologyStack";
type Controller = ReturnType<typeof useBriefProject>;
export function ProposalWorkspace({
  controller,
  navigate,
}: {
  controller: Controller;
  navigate: (route: string) => void;
}) {
  const { project } = controller;
  const proposal = project.proposal ?? newProposal();
  const client = project.clientDetails ?? emptyClientDetails;
  const pages = allPages(project);
  const page = activePage(pages, project.activePageId);
  const open = project.questions.filter((q) => !q.answer.trim()).length;
  const developer = project.role === "developer";
  const [editScope, setEditScope] = useState(false);
  const [editPlan, setEditPlan] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const active = hasProject(project);
  const editable = active && developer && proposal.status !== "accepted";
  function update(patch: Partial<ProjectProposal>) {
    if (!editable) return;
    controller.updateProject((c) => ({
      ...c,
      proposal: { ...(c.proposal ?? newProposal()), ...patch, status: "draft" },
    }));
  }
  function share() {
    if (
      !developer ||
      !proposalReady(proposal) ||
      !project.sentToDeveloper ||
      open > 0
    )
      return;
    controller.updateProject((c) => ({
      ...c,
      proposal: { ...proposal, status: "shared" },
    }));
    controller.showToast("Proposal ready for client review in this workspace.");
  }
  return (
    <div className="proposal-layout">
      <div className="studio-heading">
        <div>
          <div className="crumb">
            {project.title || "Awaiting a client brief"}
          </div>
          <div className="row wrap">
            <h1>{developer ? "Project proposal" : "Developer proposal"}</h1>
            <Pill>{proposal.status}</Pill>
          </div>
        </div>
        <div className="row wrap">
          <Button disabled={!active} onClick={() => navigate("studio")}>
            <ExternalLink size={16} /> View design
          </Button>
          {developer && (
            <Button
              primary
              disabled={
                !proposalReady(proposal) ||
                proposal.status !== "draft" ||
                !project.sentToDeveloper ||
                open > 0
              }
              onClick={share}
            >
              <Send size={16} /> Share proposal
            </Button>
          )}
        </div>
      </div>
      <div className="proposal-main">
        <div className="proposal-progress panel">
          <button
            className="icon-heading proposal-next"
            onClick={() =>
              navigate(
                !active ? "projects" : open ? "questions" : "requirements",
              )
            }
          >
            {project.sentToDeveloper ? (
              <CheckCircle2 className="ready" size={19} />
            ) : (
              <Layers3 size={19} />
            )}
            {!active
              ? "Choose an incoming project"
              : open
                ? (developer ? "" : "Answer ") +
                  open +
                  (open === 1 ? " open question" : " open questions")
                : project.sentToDeveloper
                  ? "Approved brief"
                  : "Review requirements"}
            <ChevronRight size={17} />{" "}
          </button>
          <div className="proposal-steps">
            <span className={proposal.status === "draft" ? "active" : ""}>
              Draft
            </span>
            <span className={proposal.status === "shared" ? "active" : ""}>
              Feedback
            </span>
            <span className={proposal.status === "accepted" ? "active" : ""}>
              Finalize
            </span>
          </div>
        </div>
        <div className="proposal-sections">
          <section className="panel proposal-card">
            <div className="row between wrap">
              <h2>Proposed scope</h2>
              {editable && (
                <Button small onClick={() => setEditScope(!editScope)}>
                  {editScope ? "Done" : "Edit scope"}
                </Button>
              )}
            </div>
            {editable && editScope ? (
              <textarea
                id="proposal-scope"
                aria-label="Project summary"
                rows={4}
                value={proposal.scope}
                placeholder={
                  project.analysis?.summary || "Describe the agreed scope"
                }
                onChange={(e) => update({ scope: e.target.value })}
              />
            ) : (
              <p>
                {proposal.scope ||
                  project.analysis?.summary ||
                  project.raw ||
                  "Select a client brief to begin."}
              </p>
            )}
          </section>
          <section className="panel proposal-card">
            <div className="row between">
              <h2 className="icon-heading">
                <CalendarDays size={19} /> Milestones
              </h2>

              {editable && proposal.milestones.length > 0 && (
                <button
                  className="edit-section"
                  onClick={() => setEditPlan(!editPlan)}
                >
                  <Pencil size={15} />
                  {editPlan ? "Done" : "Edit"}
                </button>
              )}
              {editable && (editPlan || !proposal.milestones.length) && (
                <Button
                  extraClassName="add-milestone"
                  small
                  onClick={() => {
                    setEditPlan(true);
                    update({
                      milestones: [
                        ...proposal.milestones,
                        { id: newId(), name: "", days: "" },
                      ],
                    });
                  }}
                >
                  Add milestone
                </Button>
              )}
            </div>
            {!proposal.milestones.length && (
              <p className="small muted">No milestones yet.</p>
            )}
            {!editable || !editPlan ? (
              <ol className="delivery-summary">
                {proposal.milestones.map((m, i) => (
                  <li key={m.id}>
                    <span>{i + 1}</span>
                    <span>{m.name || "Unnamed milestone"}</span>
                    <span>
                      {m.days
                        ? m.days + (m.days === "1" ? " day" : " days")
                        : "To confirm"}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              proposal.milestones.map((m, i) => (
                <div className="milestone" key={m.id}>
                  <span>{i + 1}</span>
                  <input
                    aria-label="Milestone"
                    value={m.name}
                    readOnly={!editable}
                    onChange={(e) =>
                      update({
                        milestones: proposal.milestones.map((x) =>
                          x.id === m.id ? { ...x, name: e.target.value } : x,
                        ),
                      })
                    }
                  />
                  <input
                    aria-label="Milestone days"
                    type="number"
                    min={1}
                    value={m.days}
                    readOnly={!editable}
                    onChange={(e) =>
                      update({
                        milestones: proposal.milestones.map((x) =>
                          x.id === m.id ? { ...x, days: e.target.value } : x,
                        ),
                      })
                    }
                  />
                  <span>days</span>
                  {editable && (
                    <Button
                      small
                      onClick={() =>
                        update({
                          milestones: proposal.milestones.filter(
                            (x) => x.id !== m.id,
                          ),
                        })
                      }
                    >
                      ×
                    </Button>
                  )}
                </div>
              ))
            )}
          </section>
          <TechnologyStack
            key={project.localId}
            editable={editable}
            proposal={proposal}
            onChange={(stack) => update({ stack })}
          />

          {proposal.feedback && (
            <section className="panel proposal-card">
              <h2 className="icon-heading">
                <MessageCircle size={19} /> Client feedback
              </h2>
              <p>{proposal.feedback}</p>
            </section>
          )}
          {!developer && proposal.status === "shared" && (
            <section className="panel proposal-card">
              <Field label="Request changes">
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </Field>
              <div className="row wrap">
                <Button
                  disabled={!feedback.trim()}
                  onClick={() =>
                    controller.updateProject((c) => ({
                      ...c,
                      proposal: {
                        ...proposal,
                        feedback: feedback.trim(),
                        status: "draft",
                      },
                    }))
                  }
                >
                  Request changes
                </Button>
                <Button
                  primary
                  disabled={open > 0 || !project.approved}
                  onClick={() =>
                    controller.updateProject((c) => ({
                      ...c,
                      proposal: { ...proposal, status: "accepted" },
                    }))
                  }
                >
                  Accept proposal
                </Button>
              </div>
            </section>
          )}
          {proposal.status === "accepted" && (
            <section className="panel proposal-card">
              <Pill kind="done">Accepted in this workspace</Pill>
            </section>
          )}
          {active && developer && !proposalReady(proposal) && (
            <p className="proposal-hint muted">
              <CheckCircle2 size={19} /> Complete the proposal before sharing.
            </p>
          )}
        </div>
      </div>
      <aside className="studio-right">
        {" "}
        <EstimateCard
          key={"estimate-" + project.localId}
          proposal={proposal}

          editable={editable}
          update={update}
          blocked={
            active && developer && (!project.sentToDeveloper || open > 0)
          }
        />
        <section className="panel studio-panel">
          <h2 className="icon-heading">
            <UserRound size={19} /> Client details
          </h2>
          <div className="client-profile">
            <span className="client-avatar">
              {client.name.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <div>
              <strong>{client.name || "Client name not provided"}</strong>
              <div className="small muted">
                {client.organization || "Organization not provided"}
              </div>
            </div>
          </div>
          <div className="client-info">
            <span className="row">
              <Mail size={18} /> Email
            </span>
            <span className="client-email" title={client.email}>
              {client.email || "To confirm"}
            </span>
          </div>
          <div className="client-info">
            <strong>Project goal</strong>
            <span>{client.goal || "To confirm"}</span>
          </div>
          <div className="client-constraints metric-strip">
            <div>
              <span>Budget expectation</span>
              <strong>{formatBudget(client.budget)}</strong>
            </div>
            <div>
              <span>Preferred deadline</span>
              <strong>{client.deadline || "To confirm"}</strong>
            </div>
          </div>
          <Button disabled={!active} onClick={() => setShowDetails((v) => !v)}>
            <UserRound size={17} />
            {showDetails ? "Close client profile" : "View client profile"}
          </Button>
          {showDetails && (
            <div className="stack">
              <strong>Email</strong>
              <p>{client.email || "Not provided"}</p>
              <strong>Original request</strong>
              <p>{project.raw || "Not provided"}</p>
            </div>
          )}
        </section>
        <section className="panel proposal-card agreement-card">
          <details>
            <summary>
              <strong className="icon-heading">
                <ShieldCheck size={19} /> Agreement terms{" "}
              </strong>
              <span className="terms-link">Review terms ›</span>
            </summary>
            <div className="stack">
              <Field label="Risks and dependencies">
                <textarea
                  value={proposal.risks}
                  readOnly={!editable}
                  onChange={(e) => update({ risks: e.target.value })}
                />
              </Field>
              <Field label="Payment, revisions and deliverables">
                <textarea
                  value={proposal.terms}
                  readOnly={!editable}
                  onChange={(e) => update({ terms: e.target.value })}
                />
              </Field>
            </div>
          </details>
          <p className="terms-summary muted">
            {proposal.terms || "Terms not finalized."}
          </p>
        </section>{" "}
        <section className="panel studio-panel">
          <h2 className="icon-heading">
            <Monitor size={19} /> Client design
          </h2>
          {page && (
            <>
              <div className="proposal-thumbnail">
                {page.blocks.length ? (
                  <CanvasViewport device="desktop" thumbnail pageId={page.id}>
                    <DesignCanvas
                      title={project.title}
                      blocks={page.blocks}
                      pages={pages}
                    />
                  </CanvasViewport>
                ) : (
                  <p className="small muted">No sections on this page yet.</p>
                )}
              </div>
              <div className="design-page-summary">
                {" "}
                <strong>
                  {pages.length}{" "}
                  {project.pageScopeConfirmed ? "confirmed" : "proposed"}{" "}
                  {pages.length === 1 ? "page" : "pages"}
                </strong>
                <div className="design-page-names">
                  {pages.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      aria-pressed={page.id === item.id}
                      onClick={() =>
                        controller.updateProject((current) =>
                          switchPage(current, item.id),
                        )
                      }
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                {pages.length > 4 && (
                  <div className="preview-picker">
                    <select
                      aria-label="Client design page"
                      value={page.id}
                      onChange={(event) => {
                        const id = event.target.value;
                        controller.updateProject((current) =>
                          switchPage(current, id),
                        );
                      }}
                    >
                      {pages.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </>
          )}
          {!page && (
            <div className="proposal-thumbnail empty-design">
              <Monitor size={30} />
              <p className="small muted">
                The selected client’s design will appear here.
              </p>
              {!active && (
                <Button
                  primary
                  onClick={() => {
                    controller.setRole("client");
                    navigate("intake");
                  }}
                >
                  Start a client brief
                </Button>
              )}
            </div>
          )}
          <Button disabled={!page} onClick={() => navigate("studio")}>
            <ExternalLink size={17} />
            Open design
          </Button>
        </section>
      </aside>
    </div>
  );
}
