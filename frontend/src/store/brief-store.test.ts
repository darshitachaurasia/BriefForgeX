import { beforeEach, expect, test } from "vitest";
import { createDefaultProject } from "@/features/brief/mock/project";
import { useBriefStore } from "./brief-store";

beforeEach(() => {
  useBriefStore.setState({
    project: createDefaultProject(),
    archivedProjects: [],
    hydrated: false,
    syncStatus: "idle",
  });
});

test("tracks editor state in the project store", () => {
  const store = useBriefStore.getState();
  store.setRole("developer");
  store.setDevice("mobile");
  store.setSelectedBlockId("d2");
  store.setHydrated(true);

  expect(useBriefStore.getState()).toMatchObject({
    project: { role: "developer", device: "mobile", selected: "d2" },
    hydrated: true,
  });
});

test("can mark and recover a local draft status", () => {
  useBriefStore.getState().setSyncStatus("saved");
  useBriefStore.getState().setSyncStatus("recovered");
  expect(useBriefStore.getState().syncStatus).toBe("recovered");
});

test("creating another project retains the first and its edits", () => {
  const store = useBriefStore.getState();
  store.startProject({
    ...createDefaultProject(),
    title: "First project",
    raw: "Build a website",
  });
  const firstId = useBriefStore.getState().project.localId!;
  store.updateProject((project) => ({
    ...project,
    revision: 4,
    selected: "edited",
  }));
  store.startProject({
    ...createDefaultProject(),
    title: "Second project",
    raw: "Build a dashboard",
  });
  const secondId = useBriefStore.getState().project.localId!;
  expect(firstId).not.toBe(secondId);
  expect(useBriefStore.getState().archivedProjects).toHaveLength(1);
  store.openProject(firstId);
  expect(useBriefStore.getState().project).toMatchObject({
    title: "First project",
    localId: firstId,
    revision: 4,
    selected: "edited",
  });
  store.openProject(secondId);
  expect(useBriefStore.getState().project.title).toBe("Second project");
  expect(useBriefStore.getState().archivedProjects).toHaveLength(1);
});

test("restores an older single draft without losing content", () => {
  const stored = {
    ...createDefaultProject(),
    title: "Existing",
    raw: "Original brief",
  };
  useBriefStore.getState().restoreWorkspace(stored, []);
  expect(useBriefStore.getState().project).toMatchObject(stored);
  expect(useBriefStore.getState().project.localId).toBeTruthy();
  expect(useBriefStore.getState().archivedProjects).toEqual([]);
});
