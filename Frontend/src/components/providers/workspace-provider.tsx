"use client";

import { createContext, use, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { useAuth } from "@/components/providers/auth-provider";
import { createWorkspaceStore, type WorkspaceStore, type WorkspaceStoreApi } from "@/store/workspace-store";
import { fetchApplicationUser } from "@/services/users/me";
import { errorCodeOf } from "@/services/v2http";
import { projectScope } from "@/lib/projects";

const WorkspaceContext = createContext<WorkspaceStoreApi | null>(null);

function identityOf(state: { user: { id: string } | null; loading: boolean; error: string | null }): string | null {
  if (state.loading || state.error || !state.user) return null;
  return state.user.id;
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const userId = identityOf(state);
  const profile = state.appUser;
  const [store] = useState(createWorkspaceStore);

  // Clear the previous account's cache before a newly authenticated workspace can paint.
  useLayoutEffect(() => {
    store.getState().setIdentity(userId);
  }, [store, userId]);

  useEffect(() => {
    if (userId) void store.getState().checkConnection();
  }, [store, userId]);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    // Auth restores a fresh profile at sign-in and on focus, including after onboarding.
    void (async () => {
      try {
        const applicationUser = profile ?? await fetchApplicationUser(controller.signal);
        if (controller.signal.aborted || store.getState().identity !== userId) return;
        store.getState().setApplicationUser(applicationUser);
        if (applicationUser.onboardingCompleted) void store.getState().refreshNotes();
      } catch (error) {
        if (controller.signal.aborted || store.getState().identity !== userId) return;
        if (errorCodeOf(error) === "onboarding_required") store.getState().setApplicationUser(null);
        else void store.getState().refreshNotes();
      }
    })();
    return () => controller.abort();
  }, [store, userId, profile]);

  useEffect(() => {
    return () => {
      store.getState().internal_cancelProjectRequests();
      store.getState().internal_cancelDocumentRequests();
      store.getState().internal_cancelConversations();
      store.getState().internal_cancelNotes();
    };
  }, [store]);

  return <WorkspaceContext value={store}>{children}</WorkspaceContext>;
}

export function useWorkspace<T>(selector: (state: WorkspaceStore) => T): T {
  const store = use(WorkspaceContext);
  if (!store) throw new Error("Workspace components must be inside WorkspaceProvider.");
  return useStore(store, selector);
}

/** Narrow selector helpers (rerender-* / js-* best practices). */
export function useProjectsPage() {
  const identity = useWorkspace((state) => state.identity);
  return useWorkspace((state) => (identity ? state.projectsByUser[projectScope(identity, "list")] : undefined));
}

export function useProjectDetail(projectId: string) {
  const identity = useWorkspace((state) => state.identity);
  return useWorkspace((state) => (identity ? state.projectDetailByUser[projectScope(identity, projectId)] : undefined));
}
