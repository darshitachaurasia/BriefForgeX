import { Button, PageHeading } from "@/components/common/BriefPrimitives";
import type { BriefScreenProps } from "../hooks/use-brief-project";
export function BriefArchitecture({ controller, navigate }: BriefScreenProps) {
  const routeList = (routes: string[]) =>
    routes.map((route) => (
      <button
        type="button"
        className="path-button"
        key={route}
        onClick={() => navigate(route)}
      >
        <strong>{route}</strong>
        <span className="mono muted">#{route}</span>
      </button>
    ));
  return (
    <>
      <PageHeading
        label="Workspace guide"
        title="Studio guide"
        description="Choose a screen to continue working on this device."
        actions={
          <Button primary onClick={() => navigate("intake")}>
            Start a request
          </Button>
        }
      />
      <div className="stack gap24">
        <section className="panel">
          <div className="panel-head">
            <h2>Design system</h2>
            <span className="small muted">Three base colours</span>
          </div>
          <div className="panel-body grid2">
            <div className="stack">
              <div className="swatches">
                <div className="swatch cream">Cream #F3EFE5</div>
                <div className="swatch navy">Navy #142139</div>
                <div className="swatch red">Red #D51D2A</div>
              </div>
              <p className="small muted">
                Cream and dark navy are the primary surfaces and text. Red is
                reserved for missing details, selection or blocking actions.
              </p>
            </div>
            <div className="stack">
              <h1 style={{ fontSize: "2.2rem" }}>Editorial heading</h1>
              <h3>Clear interface typography</h3>
              <Button onClick={controller.toggleTheme}>
                Toggle light / dark
              </Button>
            </div>
          </div>
        </section>
        <div className="grid2">
          <section className="panel">
            <div className="panel-head">
              <h2>Client screens</h2>
            </div>
            <div className="panel-body path-list">
              {routeList([
                "welcome",
                "projects",
                "intake",
                "brief",
                "questions",
                "studio",
                "review",
              ])}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Developer and shared screens</h2>
            </div>
            <div className="panel-body path-list">
              {routeList([
                "projects",
                "requirements",
                "technical",
                "handoff",
                "history",
              ])}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
