import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Stroke, Tool, CanvasTransform, HistoryEntry } from '../types';

// ============================================================
// Drawing Store — Global State (Zustand)
// ============================================================

interface DrawingState {
  // Tool
  tool: Tool;
  strokeWidth: number;
  strokeColor: string;
  strokeOpacity: number;

  // Canvas
  strokes: Stroke[];
  backgroundColor: string;
  transform: CanvasTransform;

  // History
  undoStack: HistoryEntry[];
  redoStack: HistoryEntry[];

  // Colors
  recentColors: string[];
  favoriteColors: string[];

  // Project file
  projectName: string;
  fileHandle: FileSystemFileHandle | null;

  // UI
  darkMode: boolean;
  autoSave: boolean;
  autoSaveStatus: 'idle' | 'saving' | 'saved' | 'error';
  showColorPanel: boolean;
  showExportPanel: boolean;
  showShortcutsModal: boolean;
  showClearConfirm: boolean;

  // Mouse position (for status bar)
  canvasX: number;
  canvasY: number;

  // Actions — Tool
  setTool: (tool: Tool) => void;
  setStrokeWidth: (w: number) => void;
  setStrokeColor: (c: string) => void;
  setStrokeOpacity: (o: number) => void;

  // Actions — Canvas
  setBackgroundColor: (c: string) => void;
  setTransform: (t: Partial<CanvasTransform>) => void;
  setCanvasCoords: (x: number, y: number) => void;

  // Actions — Strokes
  addStroke: (stroke: Stroke) => void;
  setStrokes: (strokes: Stroke[]) => void;
  clearStrokes: () => void;

  // Actions — History
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Actions — Colors
  addRecentColor: (c: string) => void;
  toggleFavoriteColor: (c: string) => void;

  // Actions — Project
  setProjectName: (n: string) => void;
  setFileHandle: (h: FileSystemFileHandle | null) => void;

  // Actions — UI
  setDarkMode: (v: boolean) => void;
  toggleDarkMode: () => void;
  setAutoSave: (v: boolean) => void;
  setAutoSaveStatus: (s: DrawingState['autoSaveStatus']) => void;
  setShowColorPanel: (v: boolean) => void;
  setShowExportPanel: (v: boolean) => void;
  setShowShortcutsModal: (v: boolean) => void;
  setShowClearConfirm: (v: boolean) => void;

  // Full restore
  restoreProject: (data: {
    strokes: Stroke[];
    backgroundColor: string;
    transform: CanvasTransform;
    projectName?: string;
    fileHandle?: FileSystemFileHandle | null;
  }) => void;
}

export const useDrawingStore = create<DrawingState>()(
  subscribeWithSelector((set, get) => ({
    // Tool defaults
    tool: 'pencil',
    strokeWidth: 3,
    strokeColor: '#1a1a1a',
    strokeOpacity: 1,

    // Canvas defaults
    strokes: [],
    backgroundColor: '#f7f7f5',
    transform: { zoom: 1, panX: 0, panY: 0 },

    // History
    undoStack: [],
    redoStack: [],

    // Colors
    recentColors: [],
    favoriteColors: [],

    // Project file
    projectName: 'Untitled Drawing',
    fileHandle: null,

    // UI
    darkMode: false,
    autoSave: true,
    autoSaveStatus: 'idle',
    showColorPanel: false,
    showExportPanel: false,
    showShortcutsModal: false,
    showClearConfirm: false,

    // Mouse
    canvasX: 0,
    canvasY: 0,

    // --- Tool Actions ---
    setTool: (tool) => set({ tool }),
    setStrokeWidth: (strokeWidth) => set({ strokeWidth }),
    setStrokeColor: (strokeColor) => {
      set({ strokeColor });
      get().addRecentColor(strokeColor);
    },
    setStrokeOpacity: (strokeOpacity) => set({ strokeOpacity }),

    // --- Canvas Actions ---
    setBackgroundColor: (backgroundColor) => set({ backgroundColor }),
    setTransform: (t) =>
      set((s) => ({ transform: { ...s.transform, ...t } })),
    setCanvasCoords: (canvasX, canvasY) => set({ canvasX, canvasY }),

    // --- Stroke Actions ---
    addStroke: (stroke) => {
      const strokes = [...get().strokes, stroke];
      set({ strokes });
    },
    setStrokes: (strokes) => set({ strokes }),
    clearStrokes: () => {
      get().pushHistory();
      set({ strokes: [], redoStack: [] });
    },

    // --- History ---
    pushHistory: () => {
      const { strokes, undoStack } = get();
      const MAX_HISTORY = 200;
      const newStack = [...undoStack, { strokes: [...strokes] }].slice(-MAX_HISTORY);
      set({ undoStack: newStack, redoStack: [] });
    },
    undo: () => {
      const { undoStack, strokes, redoStack } = get();
      if (undoStack.length === 0) return;
      const prev = undoStack[undoStack.length - 1];
      set({
        strokes: prev.strokes,
        undoStack: undoStack.slice(0, -1),
        redoStack: [...redoStack, { strokes: [...strokes] }],
      });
    },
    redo: () => {
      const { redoStack, strokes, undoStack } = get();
      if (redoStack.length === 0) return;
      const next = redoStack[redoStack.length - 1];
      set({
        strokes: next.strokes,
        redoStack: redoStack.slice(0, -1),
        undoStack: [...undoStack, { strokes: [...strokes] }],
      });
    },

    // --- Recent / Favorite Colors ---
    addRecentColor: (c) => {
      const recent = get().recentColors.filter((x) => x !== c);
      set({ recentColors: [c, ...recent].slice(0, 12) });
    },
    toggleFavoriteColor: (c) => {
      const favs = get().favoriteColors;
      if (favs.includes(c)) {
        set({ favoriteColors: favs.filter((x) => x !== c) });
      } else {
        set({ favoriteColors: [c, ...favs].slice(0, 12) });
      }
    },

    // --- Project Actions ---
    setProjectName: (projectName) => set({ projectName }),
    setFileHandle: (fileHandle) => set({ fileHandle }),

    // --- UI Actions ---
    setDarkMode: (darkMode) => set({ darkMode }),
    toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
    setAutoSave: (autoSave) => set({ autoSave }),
    setAutoSaveStatus: (autoSaveStatus) => set({ autoSaveStatus }),
    setShowColorPanel: (showColorPanel) => set({ showColorPanel }),
    setShowExportPanel: (showExportPanel) => set({ showExportPanel }),
    setShowShortcutsModal: (showShortcutsModal) => set({ showShortcutsModal }),
    setShowClearConfirm: (showClearConfirm) => set({ showClearConfirm }),

    // --- Full Restore ---
    restoreProject: ({ strokes, backgroundColor, transform, projectName, fileHandle }) => {
      set({
        strokes,
        backgroundColor,
        transform,
        undoStack: [],
        redoStack: [],
        ...(projectName !== undefined ? { projectName } : {}),
        ...(fileHandle !== undefined ? { fileHandle } : {}),
      });
    },
  }))
);
