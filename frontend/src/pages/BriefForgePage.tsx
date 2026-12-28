import { Button } from "@/components/common/BriefPrimitives";
import { useEffect, useState } from "react";
import { BriefShell } from "@/components/layout/BriefShell";
import {
  BriefArchitecture,
  BriefHandoff,
  BriefHistory,
  BriefIntake,
  BriefOverview,
  BriefProjects,
  BriefQuestions,
  BriefRequirements,
  BriefReview,
  BriefStudio,
  BriefTechnical,
  BriefWelcome,
} from "@/features/brief/components/BriefScreens";
import { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import { useBriefStore } from "@/store/brief-store";

const titleNames: Record<string, string> = {
  welcome: "Welcome",
  projects: "Projects",
  intake: "New request",
  brief: "Brief overview",
  questions: "Clarifications",
  studio: "Client Studio",
  review: "Scope approval",
  requirements: "Requirements",
  technical: "Technical plan",
  handoff: "Shared brief",
  history: "Revision history",
  architecture: "Product plan",
};

function currentRoute() {
  return window.location.hash.slice(1).split("?")[0] || "welcome";
}

export function BriefForgePage() {
  const controller = useBriefProject();
  const syncStatus = useBriefStore((state) => state.syncStatus);
  const hydrated = useBriefStore((state) => state.hydrated);
  const [route, setRoute] = useState(currentRoute);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(currentRoute());
      setMobileOpen(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    document.title = `BriefForgeX — ${titleNames[route] || "Welcome"}`;
  }, [route]);

  function navigate(nextRoute: string) {
    setMobileOpen(false);
    if (route === nextRoute) {
      setRoute(nextRoute);
    } else {
      window.location.hash = nextRoute;
    }
  }

  if (!hydrated)
    return (
      <div className="loading" role="status">
        Loading local draft…
      </div>
    );
  const screenProps = { controller, navigate };
  let content;
  const needsProject = ![
    "welcome",
    "architecture",
    "projects",
    "intake",
  ].includes(route);
  switch (needsProject && !controller.project.analysis ? "intake" : route) {
    case "projects":
      content = <BriefProjects {...screenProps} />;
      break;
    case "intake":
      content = <BriefIntake {...screenProps} />;
      break;
    case "brief":
      content = <BriefOverview {...screenProps} />;
      break;
    case "questions":
      content = <BriefQuestions {...screenProps} />;
      break;
    case "studio":
      content = <BriefStudio {...screenProps} />;
      break;
    case "review":
      content = <BriefReview {...screenProps} />;
      break;
    case "requirements":
      content = <BriefRequirements {...screenProps} />;
      break;
    case "technical":
      content = <BriefTechnical {...screenProps} />;
      break;
    case "handoff":
      content = <BriefHandoff {...screenProps} />;
      break;
    case "history":
      content = <BriefHistory {...screenProps} />;
      break;
    case "architecture":
      content = <BriefArchitecture {...screenProps} />;
      break;
    default:
      content = <BriefWelcome {...screenProps} />;
  }

  return (
    <>
      <BriefShell
        route={route}
        project={controller.project}
        mobileOpen={mobileOpen}
        onMenu={() => setMobileOpen((open) => !open)}
        onNavigate={navigate}
        onToggleTheme={controller.toggleTheme}
        onRoleChange={(role) => {
          controller.setRole(role);
          navigate(role === "client" ? "brief" : "requirements");
        }}
      >
        {controller.busy ? (
          <div className="loading">
            <span className="spinner" />
            <h2>Analyzing request</h2>
            <p className="muted">
              Analysis can take a few minutes. You can cancel and continue
              manually.
            </p>
            <Button onClick={controller.cancelAnalysis}>Cancel analysis</Button>
          </div>
        ) : (
          content
        )}
      </BriefShell>
      {controller.toast && (
        <div className="show" id="toast" role="status" aria-live="polite">
          {controller.toast}
        </div>
      )}
      <div
        className="pill no-print"
        style={{
          position: "fixed",
          left: 24,
          bottom: 24,
          zIndex: 25,
          pointerEvents: "none",
        }}
        role="status"
        aria-live="polite"
      >
        {syncStatus === "offline"
          ? "Local draft storage unavailable"
          : syncStatus === "recovered"
            ? "Draft recovered locally"
            : syncStatus === "saved"
              ? "Draft saved locally"
              : syncStatus === "saving"
                ? "Saving local draft…"
                : hydrated
                  ? "Guest draft"
                  : "Loading local draft…"}
      </div>
    </>
  );
}
