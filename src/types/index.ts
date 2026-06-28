// ============================================================
// Core Types for Drawing Pad Application
// ============================================================

export type Tool = 'pencil' | 'eraser';

export type ExportFormat = 'png' | 'jpg' | 'svg' | 'pdf' | 'png-transparent';

// A single point: [x, y, pressure]
export type Point = [number, number, number];

// A single stroke rendered on the canvas
export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  width: number;
  tool: Tool;
  opacity: number;
  layerId: string; // future-ready
}

// Canvas transform state
export interface CanvasTransform {
  zoom: number;
  panX: number;
  panY: number;
}

// Saved project file format
export interface ProjectFile {
  version: string;
  timestamp: string;
  strokes: Stroke[];
  backgroundColor: string;
  transform: CanvasTransform;
  metadata: {
    name: string;
    author?: string;
  };
}

// Export options
export interface ExportOptions {
  format: ExportFormat;
  scale: number;        // 1, 2, 3, 4
  quality: number;      // 0–1 for jpg
  viewport: boolean;    // true = current viewport, false = full drawing
  withBackground: boolean;
}

// Color preset swatch
export interface ColorSwatch {
  label: string;
  value: string;
}

// Tool metadata
export interface ToolConfig {
  id: Tool;
  label: string;
  shortcut: string;
  icon: string; // SVG path or emoji fallback
}

// History entry
export interface HistoryEntry {
  strokes: Stroke[];
}
