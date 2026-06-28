import type { Stroke, Point } from '../types';
import { getStroke } from 'perfect-freehand';

// ============================================================
// Canvas Utility — coordinate transforms and rendering
// ============================================================

/** Convert screen coordinates to canvas (world) coordinates */
export function screenToCanvas(
  sx: number,
  sy: number,
  zoom: number,
  panX: number,
  panY: number
): [number, number] {
  return [(sx - panX) / zoom, (sy - panY) / zoom];
}

/** Convert canvas (world) coordinates to screen coordinates */
export function canvasToScreen(
  cx: number,
  cy: number,
  zoom: number,
  panX: number,
  panY: number
): [number, number] {
  return [cx * zoom + panX, cy * zoom + panY];
}

/**
 * Get SVG path data from perfect-freehand stroke points.
 * Converts the array of outline points into a smooth SVG path string.
 */
export function getSvgPathFromStroke(points: number[][]): string {
  if (!points.length) return '';

  const d = points.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ['M', ...points[0], 'Q'] as (string | number)[]
  );

  d.push('Z');
  return d.join(' ');
}

/** perfect-freehand options for pencil tool */
export const PENCIL_OPTIONS = {
  size: 1, // overridden per stroke
  smoothing: 0.5,
  thinning: 0.5,
  streamline: 0.5,
  easing: (t: number) => t,
  start: { taper: 0, cap: true },
  end: { taper: 0, cap: true },
  last: true,
};

/**
 * Render all strokes onto a canvas context.
 * Applies the zoom/pan transform before drawing.
 */
export function renderStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  zoom: number,
  panX: number,
  panY: number,
  backgroundColor: string,
  width: number,
  height: number
): void {
  ctx.save();

  // Clear canvas and fill with background
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (backgroundColor === 'transparent') {
    ctx.clearRect(0, 0, width, height);
  } else {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  // Apply world transform
  ctx.setTransform(zoom, 0, 0, zoom, panX, panY);

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    drawStroke(ctx, stroke, backgroundColor);
  }

  ctx.restore();
}

/** Draw a single stroke onto the context */
export function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  backgroundColor: string
): void {
  const { points, color, width, tool, opacity } = stroke;

  if (points.length === 0) return;

  ctx.save();
  ctx.globalAlpha = opacity;

  if (tool === 'eraser') {
    if (backgroundColor === 'transparent') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = backgroundColor;
    }
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    drawLinePath(ctx, points);
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = color;

    const outlinePoints = getStroke(points, {
      ...PENCIL_OPTIONS,
      size: width,
    });

    const path = new Path2D(getSvgPathFromStroke(outlinePoints));
    ctx.fill(path);
  }

  ctx.restore();
}

/** Draw a simple line path from points (used by eraser) */
function drawLinePath(ctx: CanvasRenderingContext2D, points: Point[]): void {
  if (points.length < 2) {
    // Single dot
    ctx.beginPath();
    ctx.arc(points[0][0], points[0][1], ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    // Smooth midpoint
    const mx = (prev[0] + curr[0]) / 2;
    const my = (prev[1] + curr[1]) / 2;
    ctx.quadraticCurveTo(prev[0], prev[1], mx, my);
  }

  ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
  ctx.stroke();
}

/** Compute bounding box of all strokes in world coordinates */
export function getStrokesBounds(strokes: Stroke[]): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  let hasPoints = false;

  for (const stroke of strokes) {
    for (const [x, y] of stroke.points) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      hasPoints = true;
    }
  }

  if (!hasPoints) return null;

  // Add padding
  const pad = 40;
  return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
}

/** Clamp zoom level to sane bounds */
export function clampZoom(z: number): number {
  return Math.min(Math.max(z, 0.05), 32);
}

/** Round zoom to a human-friendly percentage */
export function formatZoom(z: number): string {
  return `${Math.round(z * 100)}%`;
}
