import { useEffect, useCallback } from 'react';
import { useDrawingStore } from '../store/useDrawingStore';
import { openProjectWithPicker, saveProjectWithPicker, writeProjectToHandle, serializeProject } from '../utils/project';

// ============================================================
// Keyboard Shortcuts Hook
// ============================================================

export function useKeyboardShortcuts() {
  const store = useDrawingStore();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      // Don't intercept when user is typing in an input
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;

      // Undo: Ctrl+Z
      if (ctrl && !shift && e.key === 'z') {
        e.preventDefault();
        store.undo();
        return;
      }

      // Redo: Ctrl+Shift+Z or Ctrl+Y
      if ((ctrl && shift && e.key === 'z') || (ctrl && e.key === 'y')) {
        e.preventDefault();
        store.redo();
        return;
      }

      // Save: Ctrl+S
      if (ctrl && !shift && e.key === 's') {
        e.preventDefault();
        // If we already hold a file handle, silently overwrite
        if (store.fileHandle) {
          const project = serializeProject(
            store.strokes, store.backgroundColor, store.transform, store.projectName
          );
          store.setAutoSaveStatus('saving');
          writeProjectToHandle(store.fileHandle, project)
            .then(() => {
              store.setAutoSaveStatus('saved');
              setTimeout(() => store.setAutoSaveStatus('idle'), 2000);
            })
            .catch(() => store.setAutoSaveStatus('error'));
        } else {
          // First save — show picker
          const project = serializeProject(
            store.strokes, store.backgroundColor, store.transform, store.projectName
          );
          saveProjectWithPicker(project).then((handle) => {
            if (handle) {
              const name = handle.name.replace(/\.drawpad$/i, '').replace(/-/g, ' ');
              store.setFileHandle(handle);
              store.setProjectName(name);
            }
          });
        }
        return;
      }

      // Export PNG: Ctrl+Shift+S
      if (ctrl && shift && e.key === 'S') {
        e.preventDefault();
        store.setShowExportPanel(true);
        return;
      }

      // Open: Ctrl+O
      if (ctrl && e.key === 'o') {
        e.preventDefault();
        openProjectWithPicker().then((result) => {
          if (!result) return;
          const { project, handle } = result;
          store.restoreProject({
            strokes:         project.strokes,
            backgroundColor: project.backgroundColor,
            transform:       project.transform,
            projectName:     project.metadata.name,
            fileHandle:      handle,
          });
        }).catch(console.error);
        return;
      }

      // New / Clear: Ctrl+N or Delete
      if ((ctrl && e.key === 'n') || e.key === 'Delete') {
        e.preventDefault();
        store.setShowClearConfirm(true);
        return;
      }

      // Tool: B = Pencil
      if (!ctrl && e.key === 'b') {
        store.setTool('pencil');
        return;
      }

      // Tool: E = Eraser
      if (!ctrl && e.key === 'e') {
        store.setTool('eraser');
        return;
      }

      // Zoom In: + or =
      if (!ctrl && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        const newZoom = Math.min(store.transform.zoom * 1.2, 32);
        store.setTransform({ zoom: newZoom });
        return;
      }

      // Zoom Out: -
      if (!ctrl && e.key === '-') {
        e.preventDefault();
        const newZoom = Math.max(store.transform.zoom / 1.2, 0.05);
        store.setTransform({ zoom: newZoom });
        return;
      }

      // Reset zoom: 0
      if (!ctrl && e.key === '0') {
        e.preventDefault();
        store.setTransform({ zoom: 1, panX: 0, panY: 0 });
        return;
      }

      // Shortcuts modal: ?
      if (e.key === '?' || (shift && e.key === '/')) {
        store.setShowShortcutsModal(true);
        return;
      }

      // Close modals: Escape
      if (e.key === 'Escape') {
        store.setShowColorPanel(false);
        store.setShowExportPanel(false);
        store.setShowShortcutsModal(false);
        store.setShowClearConfirm(false);
        return;
      }
    },
    [store]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
