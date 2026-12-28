import { expect, test } from "vitest";
import { createDefaultProject } from "./mock/project";
import { defaultWorkspaceRoute, wasSubmitted } from "./workspace";

test("a new client starts with the request form", () => {
  expect(defaultWorkspaceRoute(createDefaultProject())).toBe("intake");
});

test("an existing client resumes their brief", () => {
  expect(
    defaultWorkspaceRoute({
      ...createDefaultProject(),
      title: "Project",
      raw: "Build a website",
    }),
  ).toBe("brief");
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
