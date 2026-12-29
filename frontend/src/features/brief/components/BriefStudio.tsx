import { PanelsTopLeft, Plus, FolderOpen } from "lucide-react";
import { Button } from "@/components/common/BriefPrimitives";
import { DesignStudio } from "@/features/editor/DesignStudio";
import type { BriefScreenProps } from "../hooks/use-brief-project";
import { hasProject } from "../workspace";

export function BriefStudio(props: BriefScreenProps) {
  if (hasProject(props.controller.project)) return <DesignStudio {...props} />;
  return (
    <section className="panel design-start">
      <div className="studio-heading">
        <h1>Design</h1>
      </div>
      <div className="design-start-canvas">
        <PanelsTopLeft size={36} aria-hidden="true" />
        <h2>Start your first design</h2>
        <p className="muted">
          Describe your project to create a brief and an editable design.
        </p>
        <div className="row wrap">
          <Button primary onClick={() => props.navigate("intake")}>
            <Plus size={18} />
            Start a project
          </Button>
          <Button onClick={() => props.navigate("projects")}>
            <FolderOpen size={18} />
            Open a project
          </Button>
        </div>
      </div>
    </section>
  );
}
