import { noteTitle } from "@/lib/projects";
import type { Message, Note } from "@/lib/api-types";
import { createNote, deleteNote, editNote, fetchAllNotes, transferBrowserNote } from "@/services/projects/notes";
import { isV2ApiError, v2ErrorMessage } from "@/services/v2http";
import { notesReducer } from "@/store/notes/reducer";
import { acknowledgeBrowserNote, isLocalNote, readBrowserNotes, writeLocalDrafts } from "@/store/persistence";
import type { StoreSetter } from "@/store/types";
import type { WorkspaceStore } from "@/store/workspace-store";

export interface NotesState {
  notes: Note[];
  notesStatus: "idle" | "loading" | "ready" | "error";
  notesError: string | null;
  transferError: string | null;
  drafts: Record<string, string>;
  storageError: string | null;
}

export const initialNotesState: NotesState = {
  notes: [],
  notesStatus: "idle",
  notesError: null,
  transferError: null,
  drafts: {},
  storageError: null,
};

export class NotesActions {
  readonly #set: StoreSetter<WorkspaceStore>;
  readonly #get: () => WorkspaceStore;
  #controller = new AbortController();
  #queue = Promise.resolve();
  #refresh: Promise<void> | null = null;
  readonly #removedProjects = new Set<string>();

  constructor(set: StoreSetter<WorkspaceStore>, get: () => WorkspaceStore) {
    this.#set = set;
    this.#get = get;
  }

  // Serialize list replacement and writes so an older response cannot undo a save or deletion.
  #enqueue(task: (signal: AbortSignal) => Promise<void>): Promise<void> {
    if (!this.#get().identity) return Promise.reject(new Error("Sign in to access your notes."));
    const { signal } = this.#controller;
    const result = this.#queue.then(() => {
      signal.throwIfAborted();
      return task(signal);
    });
    this.#queue = result.catch(() => {});
    return result;
  }

  refreshNotes = (): Promise<void> => {
    const owner = this.#get().identity;
    if (!owner) return Promise.resolve();
    if (this.#refresh) return this.#refresh;
    const { signal } = this.#controller;
    this.#set({ notesStatus: "loading", notesError: null });
    this.#refresh = this.#enqueue(async () => {
      const notes = await fetchAllNotes(signal);
      signal.throwIfAborted();
      this.internal_dispatchNotes({ type: "replace-all", notes: notes.filter((n) => !this.#removedProjects.has(n.projectId)) });
      let transferError: string | null = null;
      try { transferError = await this.#transferStoredNotes(owner, signal); }
      catch (error) { transferError = v2ErrorMessage(error); }
      signal.throwIfAborted();
      this.#set({ notesStatus: "ready", transferError });
    }).catch((error) => {
      if (!signal.aborted) this.#set({ notesStatus: "error", notesError: v2ErrorMessage(error) });
    }).finally(() => { if (!signal.aborted) this.#refresh = null; });
    return this.#refresh;
  };

  async #transferStoredNotes(owner: string, signal: AbortSignal) {
    let reason = "The browser copy changed during transfer. Retry to check the latest version.";
    for (const entry of readBrowserNotes(owner)) {
      signal.throwIfAborted();
      if (!isLocalNote(entry)) {
        reason = "The stored format is not supported.";
        continue;
      }
      try {
        const saved = await transferBrowserNote(owner, entry, signal);
        signal.throwIfAborted();
        this.#upsert(saved);
        await acknowledgeBrowserNote(owner, entry, signal);
      } catch (error) {
        signal.throwIfAborted();
        reason = v2ErrorMessage(error);
        if (isV2ApiError(error) && ![404, 409, 422].includes(error.status)) break;
      }
    }
    const remaining = readBrowserNotes(owner).length;
    return remaining ? `${remaining} browser ${remaining === 1 ? "note still needs" : "notes still need"} to transfer. ${reason}` : null;
  }

  #upsert(note: Note) {
    if (!this.#removedProjects.has(note.projectId)) this.internal_dispatchNotes({ type: "save", note });
  }

  #write(task: (signal: AbortSignal) => Promise<void>) {
    const { signal } = this.#controller;
    return this.#enqueue(task).catch((error) => {
      signal.throwIfAborted();
      if (isV2ApiError(error) && [404, 409].includes(error.status)) void this.refreshNotes();
      throw error;
    });
  }

  saveNote = (projectId: string, id: string, title: string, text: string, original?: Note) => this.#write(async (signal) => {
    const saved = original ? await editNote(original, title, text, signal) : await createNote(projectId, { id, title, text }, signal);
    signal.throwIfAborted();
    this.#upsert(saved);
  });

  bookmarkAnswer = (projectId: string, message: Message) => this.#write(async (signal) => {
    const saved = await createNote(projectId, { sourceMessageId: message.id, title: noteTitle(message.content) }, signal);
    signal.throwIfAborted();
    this.#upsert(saved);
  });

  removeNote = (note: Note) => this.#write(async (signal) => {
    await deleteNote(note, signal);
    signal.throwIfAborted();
    this.internal_dispatchNotes({ type: "remove", id: note.id });
  });

  internal_removeProjectNotes = (projectId: string) => {
    this.#removedProjects.add(projectId);
    this.internal_dispatchNotes({ type: "remove-project", projectId });
  };

  internal_cancelNotes = () => {
    this.#controller.abort();
    this.#controller = new AbortController();
    this.#queue = Promise.resolve();
    this.#refresh = null;
    this.#removedProjects.clear();
  };

  setDraft = (key: string, text: string) => {
    this.#set((state) => ({ drafts: { ...state.drafts, [key]: text } }));
    this.#persistDrafts();
  };

  clearDraft = (key: string) => {
    this.#set((state) => {
      const drafts = { ...state.drafts };
      delete drafts[key];
      return { drafts };
    });
    this.#persistDrafts();
  };

  internal_dispatchNotes = (action: Parameters<typeof notesReducer>[1]) =>
    this.#set((state) => ({ notes: notesReducer(state.notes, action) }));

  #persistDrafts = () => {
    const { drafts, identity } = this.#get();
    if (identity) this.#set({ storageError: writeLocalDrafts(identity, drafts) ? null : "Your draft could not be saved on this device." });
  };
}

export type NotesAction = Pick<NotesActions, keyof NotesActions>;
