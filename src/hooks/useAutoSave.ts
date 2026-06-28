import { useEffect, useRef } from 'react';
import { useDrawingStore } from '../store/useDrawingStore';
import { autoSaveToLocal, loadAutoSave, serializeProject, writeProjectToHandle } from '../utils/project';

// ============================================================
// Auto Save Hook
//
// Behaviour:
//   • Every 30 s: always write to localStorage as a crash-recovery backup.
//   • If the user has saved to a named file this session (fileHandle is set),
//     also write to that file — no extra download, no prompt.
//   • On first mount: if localStorage has a recent draft and the canvas is
//     empty, silently restore it.
// ============================================================

const AUTOSAVE_INTERVAL_MS = 30_000;

export function useAutoSave() {
  const store    = useDrawingStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Periodic save ────────────────────────────────────────────
  useEffect(() => {
    if (!store.autoSave) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(async () => {
      if (store.strokes.length === 0) return;

      store.setAutoSaveStatus('saving');

      try {
        // 1. Always save to localStorage as a backup
        autoSaveToLocal(store.strokes, store.backgroundColor, store.transform);

        // 2. If user has a named file open this session, write to it
        const handle = store.fileHandle;
        if (handle) {
          const project = serializeProject(
            store.strokes,
            store.backgroundColor,
            store.transform,
            store.projectName
          );
          await writeProjectToHandle(handle, project);
        }

        store.setAutoSaveStatus('saved');
      } catch {
        store.setAutoSaveStatus('error');
      }

      setTimeout(() => store.setAutoSaveStatus('idle'), 2000);
    }, AUTOSAVE_INTERVAL_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [store.autoSave]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Restore draft on fresh load ──────────────────────────────
  useEffect(() => {
    const saved = loadAutoSave();
    if (!saved || saved.strokes.length === 0) return;

    const ageMs   = Date.now() - saved.savedAt;
    const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;
    if (ageMs > ONE_WEEK) return;

    // Only restore if the canvas is still blank
    if (store.strokes.length === 0) {
      store.restoreProject({
        strokes:         saved.strokes,
        backgroundColor: saved.backgroundColor,
        transform:       saved.transform,
      });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
