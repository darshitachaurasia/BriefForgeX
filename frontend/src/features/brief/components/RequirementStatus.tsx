import { Check } from "lucide-react";
import { Button, Pill } from "@/components/common/BriefPrimitives";
import type { BriefController } from "../hooks/use-brief-project";
import type { Requirement } from "../types";
export function RequirementStatus({
  controller,
  item,
}: {
  controller: BriefController;
  item: Requirement;
}) {
  const { project } = controller;
  if (!item.quote.trim() || !project.raw.includes(item.quote))
    return <Pill kind="open">Invalid source</Pill>;
  if (item.kind === "confirmed") return <Pill kind="done">Confirmed</Pill>;
  if (project.role !== "client")
    return <Pill kind="open">Awaiting client review</Pill>;
  return (
    <Button
      small
      onClick={() =>
        controller.commitProject(
          "Requirement confirmed",
          item.name,
          (current) => ({
            ...current,
            requirements: current.requirements.map((r) =>
              r.id === item.id ? { ...r, kind: "confirmed" } : r,
            ),
          }),
        )
      }
    >
      <Check size={15} />
      Confirm
    </Button>
  );
}
