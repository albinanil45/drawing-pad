import { useCallback } from 'react';
import { useDrawingStore } from '../store/useDrawingStore';
import type { ExportOptions } from '../types';
import { exportPng, exportJpg, exportSvg, exportPdf } from '../utils/export';

// ============================================================
// Export Hook
// ============================================================

export function useExport() {
  const store = useDrawingStore();

  const doExport = useCallback(
    async (options: ExportOptions) => {
      const { strokes, backgroundColor, transform, projectName } = store;
      const { zoom, panX, panY } = transform;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const name = projectName || 'drawing';

      try {
        switch (options.format) {
          case 'png':
          case 'png-transparent':
            await exportPng(strokes, backgroundColor, zoom, panX, panY, w, h, options, name);
            break;
          case 'jpg':
            await exportJpg(strokes, backgroundColor, zoom, panX, panY, w, h, options, name);
            break;
          case 'svg':
            await exportSvg(strokes, backgroundColor, zoom, panX, panY, w, h, options, name);
            break;
          case 'pdf':
            await exportPdf(strokes, backgroundColor, zoom, panX, panY, w, h, options, name);
            break;
        }
      } catch (err) {
        console.error('Export failed:', err);
      }
    },
    [store]
  );

  return { doExport };
}
