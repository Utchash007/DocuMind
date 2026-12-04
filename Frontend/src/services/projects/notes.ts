import type { Note, PaginatedResponse } from "@/lib/api-types";
import { isUuid, type LocalNote } from "@/lib/projects";
import { collectPages, queryString, v2Fetch } from "@/services/v2http";

const projectNotes = (id: string) => `/projects/${encodeURIComponent(id)}/notes`;

export function fetchAllNotes(signal?: AbortSignal, projectId?: string): Promise<Note[]> {
  const path = projectId ? projectNotes(projectId) : "/notes";
  return collectPages((cursor) => v2Fetch<PaginatedResponse<Note>>(`${path}${queryString({ cursor, limit: 100 })}`, { signal }));
}

export function createNote(projectId: string, body: Pick<Note, "id" | "title" | "text"> | { sourceMessageId: string; title: string }, signal: AbortSignal) {
  return v2Fetch<Note>(projectNotes(projectId), { method: "POST", body: JSON.stringify(body), signal });
}

export function editNote(note: Note, title: string, text: string, signal: AbortSignal) {
  return v2Fetch<Note>(`${projectNotes(note.projectId)}/${encodeURIComponent(note.id)}`, {
    method: "PATCH", body: JSON.stringify({ title, text, revision: note.revision }), signal,
  });
}

export function deleteNote(note: Note, signal: AbortSignal) {
  return v2Fetch<void>(`${projectNotes(note.projectId)}/${encodeURIComponent(note.id)}`, {
    method: "DELETE", body: JSON.stringify({ revision: note.revision }), signal,
  });
}

export async function transferBrowserNote(browserAccountId: string, note: LocalNote, signal: AbortSignal) {
  const { id, projectId, title, text, citations, createdAt, updatedAt } = note;
  const prefix = `${projectId}:`;
  const sourceMessageId = id.startsWith(prefix) ? id.slice(prefix.length) : null;
  const uuid = sourceMessageId ?? id;
  if (!isUuid(projectId) || !isUuid(uuid)) throw new Error("This browser note has an invalid project or note ID.");
  const saved = await v2Fetch<Note>(`${projectNotes(projectId)}/transfer`, {
    method: "POST", signal,
    body: JSON.stringify({ id: uuid, browserAccountId, sourceMessageId, title, text, citations, createdAt, updatedAt }),
  });
  if (!saved || !isUuid(saved.id) || saved.projectId !== projectId.toLowerCase() ||
      (sourceMessageId === null && saved.id !== id.toLowerCase()) ||
      (saved.sourceMessageId !== null && saved.sourceMessageId !== sourceMessageId?.toLowerCase()) ||
      saved.text !== text || saved.title !== title.trim() || saved.citations?.length !== citations.length) {
    throw new Error("The server did not confirm this browser note.");
  }
  return saved;
}
