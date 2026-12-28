import {
  Button,
  Field,
  PageHeading,
} from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefIntake({ controller, navigate }: BriefScreenProps) {
  const { title, request } = controller.intakeDraft;
  const setTitle = (title: string) =>
    controller.setIntakeDraft({ title, request });
  const setRequest = (request: string) =>
    controller.setIntakeDraft({ title, request });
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
            <span className="small muted">Guest draft</span>
          </div>
          <div className="panel-body stack">
            <Field label="Project name">
              <input
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. College event website"
              />
            </Field>
            <Field label="What would you like to build?">
              <textarea
                rows={7}
                maxLength={20000}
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
              Analyze request sends your text to the configured AI service.
              Create manually keeps it on this device. Each option starts a
              separate project.
            </div>
            <div className="row between wrap">
              <Button onClick={() => navigate("projects")}>Back</Button>
              <Button
                onClick={async () => {
                  if (await controller.analyzeRequest(title, request, true))
                    navigate("brief");
                }}
              >
                Create manually
              </Button>
              <Button primary onClick={analyze} disabled={controller.busy}>
                {controller.busy ? "Analyzing…" : "Analyze request"}
              </Button>
            </div>
            {!controller.project.analysis && !controller.error && (
              <p className="small muted" role="status">
                No brief has been generated yet. Submit a request to begin.
              </p>
            )}
            {controller.error && (
              <div className="notice" role="alert">
                <strong>Analysis failed.</strong> {controller.error}
                <div style={{ marginTop: 10 }}>
                  <Button
                    small
                    onClick={async () => {
                      if (await controller.analyzeRequest(title, request))
                        navigate("brief");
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
