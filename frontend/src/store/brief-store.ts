import { create } from "zustand";
import { createDefaultProject } from "@/features/brief/utils/project";
import type { BriefProject, Role, Theme } from "@/features/brief/types";

export type SyncStatus =
  "idle" | "saving" | "saved" | "recovered" | "syncing" | "synced" | "offline";

export interface IntakeDraft {
  title: string;
  request: string;
}

interface BriefStore {
  others: BriefProject[];
  openProject: (index: number) => void;
  startProject: (project: BriefProject) => void;
  project: BriefProject;
  intakeDraft: IntakeDraft;
  syncStatus: SyncStatus;
  hydrated: boolean;
  setProject: (project: BriefProject) => void;
  setIntakeDraft: (draft: IntakeDraft) => void;
  updateProject: (updater: (project: BriefProject) => BriefProject) => void;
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
  others: [],
  openProject: (index) =>
    set(({ project, others }) => {
      const next = others[index];
      if (!next) return {};
      return {
        project: { ...next, role: project.role, theme: project.theme },
        others: [project, ...others.filter((_, i) => i !== index)],
      };
    }),
  startProject: (next) =>
    set(({ project, others }) => ({
      project: { ...next, role: project.role, theme: project.theme },
      others: project.raw ? [project, ...others] : others,
      intakeDraft: { title: "", request: "" },
    })),
  intakeDraft: { title: "", request: "" },
  syncStatus: "idle",
  hydrated: false,
  setProject: (project) => set({ project }),
  setIntakeDraft: (intakeDraft) => set({ intakeDraft }),
  updateProject: (updater) =>
    set((state) => ({ project: updater(state.project) })),
  setHydrated: (hydrated) => set({ hydrated }),
  setRole: (role) => set((state) => ({ project: { ...state.project, role } })),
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
