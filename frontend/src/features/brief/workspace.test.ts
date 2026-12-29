import { expect, test } from "vitest";
import { createDefaultProject } from "./utils/project";
import {
  defaultWorkspaceRoute,
  shouldShowProjectNavigation,
  wasSubmitted,
} from "./workspace";

test("new visitors choose a role, then each studio opens its main screen", () => {
  expect(defaultWorkspaceRoute(createDefaultProject())).toBe("welcome");
  expect(
    defaultWorkspaceRoute({ ...createDefaultProject(), roleChosen: true }),
  ).toBe("studio");
  expect(
    defaultWorkspaceRoute({
      ...createDefaultProject(),
      role: "developer",
      roleChosen: true,
    }),
  ).toBe("technical");
});

test("an existing client resumes their design", () => {
  expect(
    defaultWorkspaceRoute({
      ...createDefaultProject(),
      title: "Project",
      raw: "Build a website",
    }),
  ).toBe("studio");
});

test("a submitted project remains visible during scope revision", () => {
  const draft = createDefaultProject();
  expect(wasSubmitted(draft)).toBe(false);
  expect(wasSubmitted({ ...draft, sentToDeveloper: true })).toBe(true);
  expect(
    wasSubmitted({
      ...draft,
      history: [
        { label: "Scope approved", detail: "Previous revision", time: "Today" },
      ],
    }),
  ).toBe(true);
});

test("the new request hides previous project navigation without losing the active project", () => {
  const project = {
    ...createDefaultProject(),
    title: "Campus Connect",
    raw: "Build an event website",
  };
  expect(shouldShowProjectNavigation("intake", project)).toBe(false);
  expect(shouldShowProjectNavigation("brief", project)).toBe(true);
  expect(shouldShowProjectNavigation("studio", project)).toBe(true);
  expect(shouldShowProjectNavigation("technical", project)).toBe(true);
  expect(shouldShowProjectNavigation("brief", createDefaultProject())).toBe(
    false,
  );
  expect(defaultWorkspaceRoute(project)).toBe("studio");
});

test("developers resume the proposal workspace with an existing client brief", () => {
  expect(
    defaultWorkspaceRoute({
      ...createDefaultProject(),
      role: "developer",
      roleChosen: true,
      title: "Library",
      raw: "Build a library site",
    }),
  ).toBe("technical");
});
