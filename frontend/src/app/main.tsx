import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BriefForgePage } from "@/pages/BriefForgePage";
import "@fontsource-variable/instrument-sans";

import "@/styles.css";
import "@/features/editor/studio.css";
import "@/workspace.css";
import "@/features/proposal/proposal.css";
import "@/features/brief/scope.css";
import "@/studio-theme.css";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(
  <StrictMode>
    <BriefForgePage />
  </StrictMode>,
);
