import { beforeEach, expect, test } from "vitest";
import { useBriefStore } from "./brief-store";

beforeEach(() => {
  useBriefStore.setState({
    role: "client",
    theme: "light",
    device: "desktop",
    selectedBlockId: "b1",
    syncStatus: "idle",
    sharedProjectId: null,
  });
});

test("tracks editor state and shared synchronization", () => {
  const store = useBriefStore.getState();
  store.setRole("developer");
  store.setDevice("mobile");
  store.setSelectedBlockId("d2");
  store.setSharedProjectId("project-1");
  store.setSyncStatus("synced");

  expect(useBriefStore.getState()).toMatchObject({
    role: "developer",
    device: "mobile",
    selectedBlockId: "d2",
    sharedProjectId: "project-1",
    syncStatus: "synced",
  });
});

test("can mark and recover a local draft status", () => {
  useBriefStore.getState().setSyncStatus("saved");
  useBriefStore.getState().setSyncStatus("recovered");
  expect(useBriefStore.getState().syncStatus).toBe("recovered");
});
