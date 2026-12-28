import { beforeEach, expect, test } from "vitest";
import {
  createBrief,
  createDefaultProject,
} from "@/features/brief/utils/project";
import { useBriefStore } from "./brief-store";

beforeEach(() => {
  useBriefStore.setState({
    others: [],
    intakeDraft: { title: "", request: "" },
    project: createDefaultProject(),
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

test("guest projects keep their own revision and approval when switching roles", () => {
  const store = useBriefStore.getState();
  const request = "Create a book catalog";
  store.setIntakeDraft({ title: "Books", request });
  store.startProject({
    ...createBrief({ title: "Books", request }),
    revision: 4,
    approved: true,
    reviewCheck: true,
  });
  expect(useBriefStore.getState().intakeDraft.request).toBe("");
  store.setRole("developer");
  store.toggleTheme();
  store.startProject(createBrief({ title: "Search", request }));
  expect(useBriefStore.getState().project).toMatchObject({
    revision: 1,
    approved: false,
    manual: true,
  });
  store.openProject(0);
  expect(useBriefStore.getState().project).toMatchObject({
    title: "Books",
    revision: 4,
    approved: true,
    role: "developer",
    theme: "dark",
  });
  expect(useBriefStore.getState().others[0]?.title).toBe("Search");
});
