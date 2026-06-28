import { useDrawingStore } from '../../store/useDrawingStore';
import { ToolButton } from './ToolButton';
import { StrokeWidthPicker } from './StrokeWidthPicker';
import { openProjectWithPicker, saveProjectWithPicker, writeProjectToHandle, serializeProject } from '../../utils/project';

// ============================================================
// SVG Icons
// ============================================================

const Icons = {
  Pencil: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Eraser: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 20H7L3 16l10-10 7 7-3.5 3.5" />
      <path d="M6.0254 6.0254L17.9746 17.9746" />
    </svg>
  ),
  Undo: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  ),
  Redo: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 14l5-5-5-5" />
      <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
    </svg>
  ),
  Trash: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  ),
  Save: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  ),
  Open: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Export: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Palette: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  ),
  Moon: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ),
  Sun: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  ),
  Help: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};

// ============================================================
// Toolbar
// ============================================================

export function Toolbar() {
  const store = useDrawingStore();

  const handleOpen = async () => {
    const result = await openProjectWithPicker();
    if (!result) return;
    try {
      const { project, handle } = result;
      store.restoreProject({
        strokes:         project.strokes,
        backgroundColor: project.backgroundColor,
        transform:       project.transform,
        projectName:     project.metadata.name,
        fileHandle:      handle,
      });
    } catch (err) {
      console.error('Failed to open project:', err);
    }
  };

  const handleSave = async () => {
    // If we already have a handle for this file, just overwrite silently
    if (store.fileHandle) {
      try {
        store.setAutoSaveStatus('saving');
        const project = serializeProject(
          store.strokes, store.backgroundColor, store.transform, store.projectName
        );
        await writeProjectToHandle(store.fileHandle, project);
        store.setAutoSaveStatus('saved');
        setTimeout(() => store.setAutoSaveStatus('idle'), 2000);
      } catch {
        store.setAutoSaveStatus('error');
      }
      return;
    }
    // No handle yet — open picker so user chooses name + location
    const project = serializeProject(
      store.strokes, store.backgroundColor, store.transform, store.projectName
    );
    const handle = await saveProjectWithPicker(project);
    if (handle) {
      // Extract name from the file handle for display
      const name = handle.name.replace(/\.drawpad$/i, '').replace(/-/g, ' ');
      store.setFileHandle(handle);
      store.setProjectName(name);
    }
  };

  return (
    <aside
      id="toolbar"
      className="toolbar glass-panel"
      role="toolbar"
      aria-label="Drawing toolbar"
    >
      {/* Drawing Tools */}
      <div className="toolbar-section">
        <ToolButton
          id="tool-pencil"
          icon={<Icons.Pencil />}
          label="Pencil"
          shortcut="B"
          active={store.tool === 'pencil'}
          onClick={() => store.setTool('pencil')}
        />
        <ToolButton
          id="tool-eraser"
          icon={<Icons.Eraser />}
          label="Eraser"
          shortcut="E"
          active={store.tool === 'eraser'}
          onClick={() => store.setTool('eraser')}
        />
      </div>

      <div className="toolbar-sep" />

      {/* Stroke Width */}
      <div className="toolbar-section">
        <StrokeWidthPicker />
      </div>

      {/* Color */}
      <div className="toolbar-section">
        <div style={{ position: 'relative' }}>
          <button
            id="color-panel-btn"
            className="tool-btn color-swatch-btn"
            onClick={() => store.setShowColorPanel(!store.showColorPanel)}
            aria-label="Open color panel"
            aria-expanded={store.showColorPanel}
          >
            <div
              className="color-swatch-preview"
              style={{ background: store.strokeColor }}
            />
            <div
              className="color-swatch-bg-preview"
              style={{ background: store.backgroundColor }}
            />
          </button>
        </div>
      </div>

      <div className="toolbar-sep" />

      {/* History */}
      <div className="toolbar-section">
        <ToolButton
          id="tool-undo"
          icon={<Icons.Undo />}
          label="Undo"
          shortcut="Ctrl+Z"
          disabled={store.undoStack.length === 0}
          onClick={() => store.undo()}
        />
        <ToolButton
          id="tool-redo"
          icon={<Icons.Redo />}
          label="Redo"
          shortcut="Ctrl+Y"
          disabled={store.redoStack.length === 0}
          onClick={() => store.redo()}
        />
      </div>

      <div className="toolbar-sep" />

      {/* File */}
      <div className="toolbar-section">
        <ToolButton
          id="tool-open"
          icon={<Icons.Open />}
          label="Open Project"
          shortcut="Ctrl+O"
          onClick={handleOpen}
        />
        <ToolButton
          id="tool-save"
          icon={<Icons.Save />}
          label="Save Project"
          shortcut="Ctrl+S"
          onClick={handleSave}
        />
        <ToolButton
          id="tool-export"
          icon={<Icons.Export />}
          label="Export"
          shortcut="Ctrl+Shift+S"
          onClick={() => store.setShowExportPanel(true)}
        />
      </div>

      <div className="toolbar-sep" />

      {/* Destructive */}
      <div className="toolbar-section">
        <ToolButton
          id="tool-clear"
          icon={<Icons.Trash />}
          label="Clear Canvas"
          shortcut="Del"
          danger
          onClick={() => store.setShowClearConfirm(true)}
        />
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Settings */}
      <div className="toolbar-section">
        <ToolButton
          id="tool-darkmode"
          icon={store.darkMode ? <Icons.Sun /> : <Icons.Moon />}
          label={store.darkMode ? 'Light Mode' : 'Dark Mode'}
          onClick={() => store.toggleDarkMode()}
        />
        <ToolButton
          id="tool-shortcuts"
          icon={<Icons.Help />}
          label="Keyboard Shortcuts"
          shortcut="?"
          onClick={() => store.setShowShortcutsModal(true)}
        />
      </div>
    </aside>
  );
}
