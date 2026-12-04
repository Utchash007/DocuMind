"use client";

import { HardDrive, RotateCcw, WifiOff } from "lucide-react";
import { toast } from "sonner";
import { notesStorageKey } from "@/store/persistence";
import { useWorkspace } from "@/components/providers/workspace-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function WorkspaceNotices() {
  const connection = useWorkspace((state) => state.connectionStatus);
  const storageError = useWorkspace((state) => state.storageError);
  const notesError = useWorkspace((state) => state.notesError);
  const transferError = useWorkspace((state) => state.transferError);
  const refreshNotes = useWorkspace((state) => state.refreshNotes);
  const owner = useWorkspace((state) => state.identity);
  const checkConnection = useWorkspace((state) => state.checkConnection);
  const refreshProjects = useWorkspace((state) => state.refreshProjects);
  function downloadBrowserCopy() {
    if (!owner) return;
    try {
      const raw = localStorage.getItem(notesStorageKey(owner));
      if (raw === null) { void refreshNotes(); return; }
      const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "notemind-remaining-browser-notes.json";
      link.click();
      requestAnimationFrame(() => URL.revokeObjectURL(url));
    } catch { toast.error("This browser could not read the saved copy."); }
  }
  return (
    <div className="space-y-3 empty:hidden">
      {storageError ? <Alert variant="destructive"><HardDrive /><AlertTitle>Draft not saved</AlertTitle><AlertDescription>{storageError}</AlertDescription></Alert> : null}
      {notesError ? <Alert variant="destructive"><AlertTitle>Could not load saved notes</AlertTitle><AlertDescription>{notesError}<Button variant="outline" size="sm" onClick={() => void refreshNotes()}>Retry notes</Button></AlertDescription></Alert> : null}
      {transferError ? <Alert><HardDrive /><AlertTitle>Some browser notes still need attention</AlertTitle><AlertDescription>{transferError} Unconfirmed copies stay on this device.<div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => void refreshNotes()}>Retry transfer</Button><Button variant="ghost" size="sm" onClick={downloadBrowserCopy}>Download browser copy</Button></div></AlertDescription></Alert> : null}
      {connection === "offline" ? <Alert className="bg-card"><WifiOff /><AlertTitle className="flex items-center justify-between gap-3">API is offline<Button variant="ghost" size="sm" onClick={() => void Promise.all([checkConnection(), refreshProjects(), refreshNotes()])}><RotateCcw />Retry connection</Button></AlertTitle><AlertDescription>Your projects, conversations, and saved notes need the server. Drafts stay on this device.</AlertDescription></Alert> : null}
    </div>
  );
}
