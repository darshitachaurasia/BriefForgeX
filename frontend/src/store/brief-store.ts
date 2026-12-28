import { create } from "zustand";
import { archiveActive, identifyProject } from "@/features/brief/workspace";
import { createDefaultProject } from "@/features/brief/utils/project";
import type { BriefProject, Role, Theme } from "@/features/brief/types";

export type SyncStatus =
  "idle" | "saving" | "saved" | "recovered" | "syncing" | "synced" | "offline";

export interface IntakeDraft {
  title: string;
  request: string;
}
interface BriefStore {
  intakeDraft: IntakeDraft;
  setIntakeDraft: (draft: IntakeDraft) => void;
  project: BriefProject;
  archivedProjects: BriefProject[];
  syncStatus: SyncStatus;
  hydrated: boolean;
  setProject: (project: BriefProject) => void;
  restoreWorkspace: (project: BriefProject, archived: BriefProject[]) => void;
  startProject: (project: BriefProject) => void;
  openProject: (id: string) => void;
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
  project: identifyProject(createDefaultProject()),
  archivedProjects: [],
  intakeDraft: { title: "", request: "" },
  setIntakeDraft: (intakeDraft) => set({ intakeDraft }),
  syncStatus: "idle",
  hydrated: false,
  setProject: (project) => set({ project: identifyProject(project) }),
  restoreWorkspace: (project, archived) =>
    set({
      project: identifyProject(project),
      archivedProjects: archived.map(identifyProject),
    }),
  startProject: (project) =>
    set((state) => ({
      project: identifyProject({
        ...project,
        role: state.project.role,
        roleChosen: true,
        theme: state.project.theme,
      }),
      intakeDraft: { title: "", request: "" },
      archivedProjects: archiveActive(state.project, state.archivedProjects),
    })),
  openProject: (id) =>
    set((state) => {
      if (state.project.localId === id) return state;
      const chosen = state.archivedProjects.find((item) => item.localId === id);
      if (!chosen) return state;
      return {
        project: {
          ...chosen,
          role: state.project.role,
          theme: state.project.theme,
        },
        archivedProjects: archiveActive(
          state.project,
          state.archivedProjects.filter((item) => item.localId !== id),
        ),
      };
    }),
  updateProject: (updater) =>
    set((state) => ({ project: updater(state.project) })),
  setHydrated: (hydrated) => set({ hydrated }),
  setRole: (role) =>
    set((state) => ({ project: { ...state.project, role, roleChosen: true } })),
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
