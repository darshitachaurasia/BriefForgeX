import { ArrowRight, Code2, UsersRound } from "lucide-react";
import {
  Button,
  PageHeading,
  Panel,
} from "@/components/common/BriefPrimitives";
import { hasProject } from "../workspace";
import type { BriefScreenProps } from "../hooks/use-brief-project";
import type { Role } from "../types";

export function BriefArchitecture({ controller, navigate }: BriefScreenProps) {
  const active = hasProject(controller.project);
  function open(role: Role, route: string) {
    controller.setRole(role);
    navigate(route);
  }
  function routes(role: Role, links: [string, string][]) {
    return (
      <div className="path-list">
        {links.map(([route, label]) => (
          <button
            key={route}
            className="path-button"
            onClick={() => open(role, route)}
          >
            {label}
            <ArrowRight size={16} />
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      <PageHeading
        label="Workspace guide"
        title="Studio guide"
        description={
          active
            ? "Choose a task for the current project."
            : "Start a brief to unlock project tools."
        }
        actions={
          <Button onClick={controller.toggleTheme}>Toggle light / dark</Button>
        }
      />
      <div className="stack">
        <div className="grid2">
          <Panel title="Client Studio" icon={UsersRound}>
            <Button primary onClick={() => open("client", "intake")}>
              Start a request
            </Button>
            {routes("client", [
              ["projects", "My projects"],
              ...(active ? clientTasks : []),
            ])}
          </Panel>
          <Panel title="Developer Studio" icon={Code2}>
            <Button onClick={() => open("developer", "projects")}>
              Incoming projects
            </Button>
            {routes("developer", [
              ["technical", "Project proposal"],
              ...(active ? developerTasks : []),
            ])}
          </Panel>
        </div>
        <div className="row between wrap">
          <Button small onClick={() => navigate("welcome")}>
            Change workspace
          </Button>
          {active && (
            <Button small onClick={() => navigate("history")}>
              Revision history
            </Button>
          )}
        </div>
        <details className="card">
          <summary>Design system</summary>
          <div className="swatches">
            <div className="swatch cream">Cream #F5F3EE</div>
            <div className="swatch charcoal">Charcoal #191815</div>
            <div className="swatch orange">Burnt orange #B94718</div>
          </div>
        </details>
      </div>
    </>
  );
}
const clientTasks: [string, string][] = [
  ["brief", "Project brief"],
  ["questions", "Client questions"],
  ["scope", "Page scope"],
  ["studio", "Design"],
  ["review", "Review and export"],
  ["technical", "Developer proposal"],
];
const developerTasks: [string, string][] = [
  ["requirements", "Requirements"],
  ["studio", "Client design"],
  ["questions", "Technical questions"],
  ["plan", "Technical plan"],
  ["handoff", "Final handoff"],
];
