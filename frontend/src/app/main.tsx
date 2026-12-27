import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StatusPage } from "@/pages/StatusPage";
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(
  <StrictMode>
    <StatusPage />
  </StrictMode>,
);
