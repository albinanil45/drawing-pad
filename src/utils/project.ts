import type { Stroke, ProjectFile, CanvasTransform } from '../types';

// ============================================================
// Project Save / Load — Uses File System Access API where available
// with graceful fallback to download/<input> for older browsers.
// ============================================================

const PROJECT_VERSION = '1.0.0';

/** Check if the File System Access API is supported */
export const fsaSupported =
  typeof window !== 'undefined' &&
  'showSaveFilePicker' in window &&
  'showOpenFilePicker' in window;

/** Serialize current workspace state to a ProjectFile JSON string */
export function serializeProject(
  strokes: Stroke[],
  backgroundColor: string,
  transform: CanvasTransform,
  name = 'Untitled Drawing'
): ProjectFile {
  return {
    version: PROJECT_VERSION,
    timestamp: new Date().toISOString(),
    strokes,
    backgroundColor,
    transform,
    metadata: { name },
  };
}

// ── File System Access API helpers ──────────────────────────────────────────

/** Write project JSON to an existing FileSystemFileHandle (for auto-save) */
export async function writeProjectToHandle(
  handle: FileSystemFileHandle,
  project: ProjectFile
): Promise<void> {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(project, null, 2));
  await writable.close();
}

/**
 * Open a save file picker (FSA API) and write the project.
 * Returns the handle so it can be stored for auto-save.
 * Returns null if the user cancelled.
 */
export async function saveProjectWithPicker(
  project: ProjectFile
): Promise<FileSystemFileHandle | null> {
  if (!fsaSupported) {
    // Fallback: trigger a download
    _downloadJson(project);
    return null;
  }

  try {
    const handle = await (window as any).showSaveFilePicker({
      suggestedName: `${project.metadata.name.replace(/\s+/g, '-')}.drawpad`,
      types: [
        {
          description: 'Drawing Pad Project',
          accept: { 'application/json': ['.drawpad'] },
        },
      ],
    }) as FileSystemFileHandle;

    await writeProjectToHandle(handle, project);
    return handle;
  } catch (err: any) {
    if (err?.name !== 'AbortError') console.error('Save failed:', err);
    return null;
  }
}

/** Fallback download of a .drawpad JSON file */
function _downloadJson(project: ProjectFile): void {
  const json = JSON.stringify(project, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.metadata.name.replace(/\s+/g, '-')}.drawpad`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Open a project file using File System Access API picker.
 * Returns [file, handle] or [file, null] for fallback, or null if cancelled.
 */
export async function openProjectWithPicker(): Promise<{
  project: ProjectFile;
  handle: FileSystemFileHandle | null;
} | null> {
  if (fsaSupported) {
    try {
      const [handle] = await (window as any).showOpenFilePicker({
        types: [
          {
            description: 'Drawing Pad Project',
            accept: { 'application/json': ['.drawpad'] },
          },
        ],
        multiple: false,
      }) as FileSystemFileHandle[];

      const file = await handle.getFile();
      const project = await _parseProjectFile(file);
      return { project, handle };
    } catch (err: any) {
      if (err?.name !== 'AbortError') console.error('Open failed:', err);
      return null;
    }
  } else {
    // Fallback: <input type="file">
    const file = await _legacyFilePicker();
    if (!file) return null;
    const project = await _parseProjectFile(file);
    return { project, handle: null };
  }
}

async function _parseProjectFile(file: File): Promise<ProjectFile> {
  const text = await file.text();
  const data = JSON.parse(text) as ProjectFile;
  if (!data.version || !Array.isArray(data.strokes)) {
    throw new Error('Invalid .drawpad file format');
  }
  return data;
}

function _legacyFilePicker(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.drawpad,application/json';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  });
}

// ── Auto Save (localStorage backup) ────────────────────────────────────────

const AUTOSAVE_KEY = 'drawpad_autosave';

export function autoSaveToLocal(
  strokes: Stroke[],
  backgroundColor: string,
  transform: CanvasTransform
): void {
  try {
    const data = { strokes, backgroundColor, transform, savedAt: Date.now() };
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota exceeded — silently fail
  }
}

export function loadAutoSave(): {
  strokes: Stroke[];
  backgroundColor: string;
  transform: CanvasTransform;
  savedAt: number;
} | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAutoSave(): void {
  localStorage.removeItem(AUTOSAVE_KEY);
}
