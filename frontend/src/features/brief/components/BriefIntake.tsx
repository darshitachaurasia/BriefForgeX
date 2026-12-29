import type { BriefScreenProps } from "../hooks/use-brief-project";
import {
  ArrowRight,
  FileText,
  MessageCircle,
  PanelsTopLeft,
  Sparkles,
  Lightbulb,
  ArrowUpRight,
} from "lucide-react";
import { Button, Field } from "@/components/common/BriefPrimitives";
import { sampleRequest } from "@/features/brief/utils/project";

export function BriefIntakeHeading() {
  return (
    <div className="request-heading">
      <h1>Start a new project</h1>
      <p className="muted">
        Tell us what you want to build. No technical knowledge needed.
      </p>
    </div>
  );
}

export function BriefIntake({ controller, navigate }: BriefScreenProps) {
  const { title, request } = controller.intakeDraft;
  const setTitle = (title: string) =>
    controller.setIntakeDraft({ title, request });
  const setRequest = (request: string) =>
    controller.setIntakeDraft({ title, request });
  const sample = () =>
    controller.setIntakeDraft({
      title: "Campus Connect",
      request: sampleRequest,
    });
  const destination = controller.project.role === "client" ? "studio" : "brief";
  async function analyze() {
    if (await controller.analyzeRequest(title, request)) navigate(destination);
  }
  return (
    <section className="request-screen">
      <div className="request-layout">
        <form
          className="request-card panel"
          onSubmit={(event) => {
            event.preventDefault();
            void analyze();
          }}
        >
          <div className="row between">
            <h2 className="icon-heading">
              <FileText size={22} /> Project request
            </h2>
            <Button small disabled={controller.busy} onClick={sample}>
              <Lightbulb size={16} /> Use sample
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
              Generation sends the request to AI. Manual briefs stay on this
              device. Don't include credentials or sensitive data.
            </p>
            <Button
              primary
              type="submit"
              disabled={
                controller.busy || !title.trim() || request.trim().length < 10
              }
            >
              {controller.busy ? (
                <>
                  <span className="spinner" /> Generating brief…
                </>
              ) : (
                <>
                  <Sparkles size={18} /> Generate project brief{" "}
                  <ArrowRight size={17} />
                </>
              )}
            </Button>
          </div>
          {controller.busy ? (
            <Button onClick={controller.cancelAnalysis}>Cancel analysis</Button>
          ) : (
            <Button
              onClick={async () => {
                if (await controller.analyzeRequest(title, request, true))
                  navigate(destination);
              }}
            >
              Create manually
            </Button>
          )}
          {controller.error && (
            <div className="notice" role="alert">
              <strong>Analysis failed.</strong> {controller.error}
              <p>
                Retry or choose Create manually to continue with your original
                request without AI.
              </p>
              <div style={{ marginTop: 10 }}>
                <Button
                  small
                  disabled={controller.busy}
                  onClick={async () => {
                    if (await controller.analyzeRequest(title, request))
                      navigate(destination);
                  }}
                >
                  Retry
                </Button>
              </div>
            </div>
          )}
        </form>
        <aside className="request-sidebar">
          <section className="panel request-guide">
            <h2>What happens next?</h2>
            <div className="request-step">
              <span className="step-icon">
                <PanelsTopLeft size={20} />
              </span>
              <div>
                <strong>Customize the design</strong>
                <p className="small muted">
                  Design opens first. Edit the suggested pages and preview the
                  result.
                </p>
              </div>
            </div>
            <div className="request-step">
              <span className="step-icon">
                <FileText size={20} />
              </span>
              <div>
                <strong>Get a structured brief</strong>
                <p className="small muted">
                  Open Project brief to check quotes, edit requirements and copy
                  your draft.
                </p>
              </div>
            </div>
            <div className="request-step">
              <span className="step-icon">
                <MessageCircle size={20} />
              </span>
              <div>
                <strong>Resolve open questions</strong>
                <p className="small muted">
                  Confirm the details, including how many pages you need.
                </p>
              </div>
            </div>
          </section>
          <section className="panel request-guide request-tip">
            <h2 className="icon-heading">
              <Lightbulb size={19} /> Need a starting point?
            </h2>
            <p className="small muted">A single sentence is enough to begin.</p>
            <button
              className="example-request"
              type="button"
              disabled={controller.busy}
              onClick={sample}
            >
              “{sampleRequest}” <ArrowUpRight size={15} />
            </button>
          </section>
        </aside>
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
