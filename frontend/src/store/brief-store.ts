import { create } from "zustand";
import { createDefaultProject } from "@/features/brief/mock/project";
import type {
  BriefProject,
  Role,
  Theme,
} from "@/features/brief/types";

export type SyncStatus =
  "idle" | "saving" | "saved" | "recovered" | "syncing" | "synced" | "offline";

interface BriefStore {
  project: BriefProject;
  syncStatus: SyncStatus;
  hydrated: boolean;
  setProject: (project: BriefProject) => void;
  updateProject: (
    updater: (project: BriefProject) => BriefProject,
  ) => void;
  setHydrated: (hydrated: boolean) => void;
  setRole: (role: Role) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setDevice: (device: "desktop" | "mobile") => void;
  setSelectedBlockId: (id: string) => void;
  setSyncStatus: (status: SyncStatus) => void;
}

export const useBriefStore = create<BriefStore>((set) => ({
  project: createDefaultProject(),
  syncStatus: "idle",
  hydrated: false,
  setProject: (project) => set({ project }),
  updateProject: (updater) =>
    set((state) => ({ project: updater(state.project) })),
  setHydrated: (hydrated) => set({ hydrated }),
  setRole: (role) =>
    set((state) => ({ project: { ...state.project, role } })),
  setTheme: (theme) =>
    set((state) => ({ project: { ...state.project, theme } })),
  toggleTheme: () =>
    set((state) => ({
      project: {
        ...state.project,
        theme: state.project.theme === "light" ? "dark" : "light",
      },
    })),
  setDevice: (device) =>
    set((state) => ({ project: { ...state.project, device } })),
  setSelectedBlockId: (selected) =>
    set((state) => ({ project: { ...state.project, selected } })),
  setSyncStatus: (syncStatus) => set({ syncStatus }),
}));
