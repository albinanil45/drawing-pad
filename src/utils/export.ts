import { jsPDF } from 'jspdf';
import type { Stroke, ExportOptions } from '../types';
import { renderStrokes, getStrokesBounds, getSvgPathFromStroke, PENCIL_OPTIONS } from './canvas';
import { getStroke } from 'perfect-freehand';

// ============================================================
// Export Utilities — PNG, JPG, SVG, PDF
// ============================================================

/**
 * Build an export canvas at the correct resolution.
 *
 * KEY FIX: Instead of calling ctx.scale() then renderStrokes (which calls
 * setTransform and overrides the scale), we incorporate the scale factor
 * directly into the zoom/pan values passed to renderStrokes. The canvas
 * pixel size is (w * scale) × (h * scale) and we set:
 *   renderZoom  = zoom  * scale
 *   renderPanX  = panX  * scale
 *   renderPanY  = panY  * scale
 * so every world → screen mapping is uniformly upscaled.
 */
function buildExportCanvas(
  strokes: Stroke[],
  backgroundColor: string,
  zoom: number,
  panX: number,
  panY: number,
  viewportW: number,
  viewportH: number,
  options: ExportOptions
): HTMLCanvasElement {
  const { scale, viewport, withBackground } = options;

  let canvasW: number, canvasH: number;
  let renderZoom: number, renderPanX: number, renderPanY: number;

  if (viewport) {
    // Scaled viewport
    canvasW = Math.round(viewportW * scale);
    canvasH = Math.round(viewportH * scale);
    renderZoom = zoom * scale;
    renderPanX = panX * scale;
    renderPanY = panY * scale;
  } else {
    const bounds = getStrokesBounds(strokes);
    if (bounds) {
      // Fit all strokes in world space, scaled
      canvasW = Math.round((bounds.maxX - bounds.minX) * scale);
      canvasH = Math.round((bounds.maxY - bounds.minY) * scale);
      renderZoom = 1 * scale;                 // world units → scaled pixels
      renderPanX = -bounds.minX * scale;
      renderPanY = -bounds.minY * scale;
    } else {
      // Empty canvas — fall back to viewport
      canvasW = Math.round(viewportW * scale);
      canvasH = Math.round(viewportH * scale);
      renderZoom = zoom * scale;
      renderPanX = panX * scale;
      renderPanY = panY * scale;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width  = canvasW;
  canvas.height = canvasH;

  const ctx = canvas.getContext('2d')!;
  const bg = withBackground ? backgroundColor : 'transparent';

  // Pass canvasW/canvasH so the background fill covers the full export canvas
  renderStrokes(ctx, strokes, renderZoom, renderPanX, renderPanY, bg, canvasW, canvasH);

  return canvas;
}

// ── PNG ─────────────────────────────────────────────────────────────────────

export async function exportPng(
  strokes: Stroke[],
  backgroundColor: string,
  zoom: number,
  panX: number,
  panY: number,
  viewportW: number,
  viewportH: number,
  options: ExportOptions,
  suggestedName = 'drawing'
): Promise<void> {
  const canvas = buildExportCanvas(strokes, backgroundColor, zoom, panX, panY, viewportW, viewportH, options);
  const blob   = await canvasToBlob(canvas, 'image/png');
  await saveBlob(blob, `${suggestedName}.png`, 'image/png', ['.png']);
}

// ── JPG ─────────────────────────────────────────────────────────────────────

export async function exportJpg(
  strokes: Stroke[],
  backgroundColor: string,
  zoom: number,
  panX: number,
  panY: number,
  viewportW: number,
  viewportH: number,
  options: ExportOptions,
  suggestedName = 'drawing'
): Promise<void> {
  const bg     = options.withBackground ? backgroundColor : '#ffffff';
  const canvas = buildExportCanvas(strokes, bg, zoom, panX, panY, viewportW, viewportH, {
    ...options, withBackground: true,
  });
  const blob = await canvasToBlob(canvas, 'image/jpeg', options.quality);
  await saveBlob(blob, `${suggestedName}.jpg`, 'image/jpeg', ['.jpg', '.jpeg']);
}

// ── SVG (truly vector) ───────────────────────────────────────────────────────
//
// Strategy: use a SVG viewBox that matches the world-coordinate bounds of the
// drawing (or the current viewport in world space). Strokes are emitted in
// world coordinates — no transform group needed. This makes the SVG scalable
// to any size without pixelation.

export async function exportSvg(
  strokes: Stroke[],
  backgroundColor: string,
  zoom: number,
  panX: number,
  panY: number,
  viewportW: number,
  viewportH: number,
  options: ExportOptions,
  suggestedName = 'drawing'
): Promise<void> {
  const { withBackground, viewport } = options;

  // Determine world-space viewBox
  let vbX: number, vbY: number, vbW: number, vbH: number;

  if (viewport) {
    // Convert screen corners to world space
    vbX = -panX / zoom;
    vbY = -panY / zoom;
    vbW = viewportW / zoom;
    vbH = viewportH / zoom;
  } else {
    const bounds = getStrokesBounds(strokes);
    if (bounds) {
      vbX = bounds.minX;
      vbY = bounds.minY;
      vbW = bounds.maxX - bounds.minX;
      vbH = bounds.maxY - bounds.minY;
    } else {
      vbX = -panX / zoom;
      vbY = -panY / zoom;
      vbW = viewportW / zoom;
      vbH = viewportH / zoom;
    }
  }

  const svgParts: string[] = [];

  // Do NOT set fixed pixel width/height — let the viewer scale freely.
  // Only set viewBox so any renderer can display at any resolution.
  svgParts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}">`
  );

  if (withBackground) {
    svgParts.push(
      `<rect x="${vbX}" y="${vbY}" width="${vbW}" height="${vbH}" fill="${backgroundColor}"/>`
    );
  }

  // Eraser strokes are rendered with the background color (same logic as canvas renderer)
  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;

    const outlinePoints = getStroke(stroke.points, {
      ...PENCIL_OPTIONS,
      size: stroke.width,
    });
    const pathData = getSvgPathFromStroke(outlinePoints);

    if (stroke.tool === 'eraser') {
      // Replicate the canvas eraser: paint with background color
      const color = withBackground ? backgroundColor : 'none';
      if (color !== 'none') {
        svgParts.push(`<path fill="${color}" d="${pathData}"/>`);
      }
    } else {
      svgParts.push(
        `<path fill="${stroke.color}" opacity="${stroke.opacity}" d="${pathData}"/>`
      );
    }
  }

  svgParts.push('</svg>');

  const svg  = svgParts.join('\n');
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  await saveBlob(blob, `${suggestedName}.svg`, 'image/svg+xml', ['.svg']);
}

// ── PDF ──────────────────────────────────────────────────────────────────────
//
// jsPDF embeds a raster image. We render at 3× to keep it crisp and let the
// PDF unit be "pt" so viewers can zoom without visible pixelation at normal
// reading sizes.

export async function exportPdf(
  strokes: Stroke[],
  backgroundColor: string,
  zoom: number,
  panX: number,
  panY: number,
  viewportW: number,
  viewportH: number,
  options: ExportOptions,
  suggestedName = 'drawing'
): Promise<void> {
  // Render at a high internal scale (min 3×) for print quality
  const pdfScale  = Math.max(options.scale, 3);
  const canvas    = buildExportCanvas(strokes, backgroundColor, zoom, panX, panY, viewportW, viewportH, {
    ...options, withBackground: true, scale: pdfScale,
  });

  const pxW = canvas.width;
  const pxH = canvas.height;

  // Use pt units: 1 pt ≈ 1/72 inch; choose a physical size so the drawing
  // fits on the page at 144 dpi (2× retina baseline).
  const ptW        = (pxW / pdfScale) * (72 / 96);   // screen → pt
  const ptH        = (pxH / pdfScale) * (72 / 96);
  const orientation = ptW > ptH ? 'l' : 'p';

  const pdf = new jsPDF({ orientation, unit: 'pt', format: [ptW, ptH] });
  const imgData = canvas.toDataURL('image/png');
  pdf.addImage(imgData, 'PNG', 0, 0, ptW, ptH);

  const blob = pdf.output('blob');
  await saveBlob(blob, `${suggestedName}.pdf`, 'application/pdf', ['.pdf']);
}

// ── Shared helpers ───────────────────────────────────────────────────────────

/** Convert canvas to Blob (promisified) */
function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas toBlob failed'))),
      mimeType,
      quality
    );
  });
}

/**
 * Save a Blob to disk.
 * Tries the File System Access API (showSaveFilePicker) first for a native
 * name/location dialog; falls back to an anchor-download link.
 */
async function saveBlob(
  blob: Blob,
  suggestedName: string,
  mimeType: string,
  extensions: string[]
): Promise<void> {
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName,
        types: [{ description: 'Export File', accept: { [mimeType]: extensions } }],
      }) as FileSystemFileHandle;
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return;
    } catch (err: any) {
      if (err?.name === 'AbortError') return; // user cancelled
      // Fall through to download fallback on unexpected errors
    }
  }

  // Fallback: anchor download
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href     = url;
  a.download = suggestedName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
