import { useEffect } from 'react';
import { useDrawingStore } from './store/useDrawingStore';
import { DrawingCanvas } from './components/canvas/DrawingCanvas';
import { CursorPreview } from './components/canvas/CursorPreview';
import { Toolbar } from './components/toolbar/Toolbar';
import { ColorPanel } from './components/panels/ColorPanel';
import { ExportPanel } from './components/panels/ExportPanel';
import { StatusBar } from './components/statusbar/StatusBar';
import { ClearConfirmModal } from './components/modals/ClearConfirmModal';
import { ShortcutsModal } from './components/modals/ShortcutsModal';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAutoSave } from './hooks/useAutoSave';
import './styles/globals.css';

// ============================================================
// App Root
// ============================================================

export default function App() {
  const { darkMode } = useDrawingStore();

  // Global keyboard shortcuts
  useKeyboardShortcuts();

  // Auto-save to localStorage
  useAutoSave();

  // Apply dark/light theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div id="app" aria-label="Drawing Pad Application">
      {/* Infinite Canvas */}
      <DrawingCanvas />

      {/* Custom cursor overlay */}
      <CursorPreview />

      {/* Floating toolbar */}
      <Toolbar />

      {/* Color panel (positioned relative to toolbar) */}
      <ColorPanel />

      {/* Bottom status bar */}
      <StatusBar />

      {/* Modals */}
      <ClearConfirmModal />
      <ShortcutsModal />
      <ExportPanel />
    </div>
  );
}
