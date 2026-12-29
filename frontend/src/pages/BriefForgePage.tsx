import { DeveloperDeliverables } from "@/features/proposal/DeveloperDeliverables";
import { useEffect, useState } from "react";
import { BriefShell } from "@/components/layout/BriefShell";
import {
  BriefArchitecture,
  BriefHandoff,
  BriefHistory,
  BriefIntake,
  BriefIntakeHeading,
  BriefOverview,
  BriefProjects,
  BriefQuestions,
  BriefRequirements,
  BriefReview,
  BriefWelcome,
  BriefTechnical,
  BriefStudio,
} from "@/features/brief/components/BriefScreens";

import { PageScope } from "@/features/editor/PageScope";
import { addPage, switchPage } from "@/features/editor/studio-model";
import { ProposalWorkspace } from "@/features/proposal/ProposalWorkspace";
import { useBriefProject } from "@/features/brief/hooks/use-brief-project";
import { defaultWorkspaceRoute, hasProject } from "@/features/brief/workspace";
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
  technical: "Project proposal",
  plan: "Technical plan",
  scope: "Page scope",
  handoff: "Shared brief",
  history: "Revision history",
  architecture: "Studio guide",
};

function currentRoute() {
  const route = window.location.hash.slice(1).split("?")[0] || "";
  return route === "agreement" ? "technical" : route;
}

export function BriefForgePage() {
  const controller = useBriefProject();
  const syncStatus = useBriefStore((state) => state.syncStatus);
  const [hashRoute, setRoute] = useState(currentRoute);
  const hasActiveProject = hasProject(controller.project);
  const route = !controller.hydrated
    ? "loading"
    : !hashRoute ||
        (!hasActiveProject &&
          !["welcome", "intake", "projects", "architecture"].includes(
            hashRoute,
          ))
      ? defaultWorkspaceRoute(controller.project)
      : hashRoute;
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
    if (nextRoute === "intake") controller.clearRequestError();
    if (hashRoute === nextRoute) {
      setRoute(nextRoute);
    } else {
      window.location.hash = nextRoute;
    }
  }

  const screenProps = { controller, navigate };
  let content;
  switch (route) {
    case "loading":
      content = (
        <div className="loading">
          <span className="spinner" />
          <h2>Loading workspace…</h2>
        </div>
      );
      break;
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
    case "scope":
      content = <PageScope {...screenProps} />;
      break;
    case "review":
      content = <BriefReview {...screenProps} />;
      break;
    case "requirements":
      content = <BriefRequirements {...screenProps} />;
      break;
    case "plan":
      content = <BriefTechnical {...screenProps} />;
      break;
    case "technical":
      content = <ProposalWorkspace {...screenProps} />;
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
        sidebarPanel={
          route === "technical" && controller.project.role === "developer" ? (
            <DeveloperDeliverables {...screenProps} />
          ) : null
        }
        pageHeader={route === "intake" ? <BriefIntakeHeading /> : undefined}
        project={controller.project}
        mobileOpen={mobileOpen}
        syncStatus={syncStatus}
        onPageChange={(id) =>
          controller.updateProject((current) => switchPage(current, id))
        }
        onAddPage={(name) => {
          controller.commitProject("Page added", name, (current) =>
            addPage(current, name),
          );
        }}
        onMenu={() => setMobileOpen((open) => !open)}
        onNavigate={navigate}
        onToggleTheme={controller.toggleTheme}
        onRoleChange={(role) => {
          controller.setRole(role);
          navigate(
            defaultWorkspaceRoute({
              ...controller.project,
              role,
              roleChosen: true,
            }),
          );
        }}
      >
        {controller.busy && route !== "intake" ? (
          <div className="loading">
            <span className="spinner" />
            <h2>Analyzing request</h2>
            <p className="muted">Analyzing the original request…</p>
            <button className="btn" onClick={controller.cancelAnalysis}>
              Cancel analysis
            </button>
          </div>
        ) : (
          content
        )}
      </BriefShell>
      {controller.manualCopy && (
        <dialog
          className="panel"
          style={{
            margin: "auto",
            width: "min(92vw, 620px)",
            maxHeight: "90dvh",
            overflow: "auto",
            color: "var(--ink)",
          }}
          aria-labelledby="copy-brief-title"
          onClose={controller.closeManualCopy}
          ref={(dialog) => {
            if (dialog && !dialog.open) {
              dialog.showModal();
              dialog.querySelector("textarea")?.select();
            }
          }}
        >
          <h2 id="copy-brief-title">Copy complete brief</h2>
          <p>
            Automatic copying is unavailable. Copy the selected text or download
            the file.
          </p>
          <textarea
            readOnly
            aria-label="Complete brief in Markdown"
            value={controller.manualCopy}
            onFocus={(event) => event.currentTarget.select()}
            style={{ width: "100%", height: "36dvh", marginBlock: 12 }}
          />
          <form method="dialog" className="row wrap">
            <button
              type="button"
              className="btn primary"
              onClick={() => controller.download("md")}
            >
              Download Markdown
            </button>
            <button className="btn" type="submit">
              Close
            </button>
          </form>
        </dialog>
      )}
      {controller.toast && (
        <div className="show" id="toast" role="status" aria-live="polite">
          {controller.toast}
        </div>
      )}
    </>
  );
}
