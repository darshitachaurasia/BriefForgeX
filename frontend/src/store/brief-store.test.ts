import { beforeEach, expect, test } from "vitest";
import { createDefaultProject } from "@/features/brief/mock/project";
import { useBriefStore } from "./brief-store";

beforeEach(() => {
  useBriefStore.setState({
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
