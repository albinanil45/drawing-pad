import { useEffect, useRef, useCallback } from 'react';
import { useDrawingStore } from '../store/useDrawingStore';
import { renderStrokes, screenToCanvas, clampZoom } from '../utils/canvas';
import type { Stroke } from '../types';

// ============================================================
// Canvas Hook — drawing, panning, zooming, rendering
// ============================================================

// Generate a simple unique ID without external lib
function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const store = useDrawingStore();

  // Refs for values used inside event handlers (avoid stale closure)
  const isDrawingRef = useRef(false);
  const isPanningRef = useRef(false);
  const isSpacePressedRef = useRef(false);
  const lastPanPointRef = useRef<[number, number]>([0, 0]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const needsRedrawRef = useRef(true);
  const pinchDistRef = useRef<number | null>(null);

  // Store values in refs for use in event handlers
  const storeRef = useRef(store);
  useEffect(() => {
    storeRef.current = store;
  });

  // ── Rendering ───────────────────────────────────────────────

  const scheduleRedraw = useCallback(() => {
    needsRedrawRef.current = true;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: false })!;

    let animId: number;

    const loop = () => {
      animId = requestAnimationFrame(loop);

      if (!needsRedrawRef.current) return;
      needsRedrawRef.current = false;

      const s = storeRef.current;
      const { zoom, panX, panY } = s.transform;
      const allStrokes = currentStrokeRef.current
        ? [...s.strokes, currentStrokeRef.current]
        : s.strokes;

      renderStrokes(ctx, allStrokes, zoom, panX, panY, s.backgroundColor, canvas.width, canvas.height);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [canvasRef]);

  // Redraw whenever store changes
  useEffect(() => {
    scheduleRedraw();
  }, [
    store.strokes,
    store.backgroundColor,
    store.transform,
    scheduleRedraw,
  ]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ro = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      scheduleRedraw();
    });

    ro.observe(canvas);
    // Initial size
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    scheduleRedraw();

    return () => ro.disconnect();
  }, [canvasRef, scheduleRedraw]);

  // ── Drawing ─────────────────────────────────────────────────

  const startStroke = useCallback((sx: number, sy: number, pressure = 0.5) => {
    const s = storeRef.current;
    const { zoom, panX, panY } = s.transform;
    const [cx, cy] = screenToCanvas(sx, sy, zoom, panX, panY);

    currentStrokeRef.current = {
      id: genId(),
      points: [[cx, cy, pressure]],
      color: s.strokeColor,
      width: s.strokeWidth,
      tool: s.tool,
      opacity: s.strokeOpacity,
      layerId: 'default',
    };
    isDrawingRef.current = true;
    scheduleRedraw();
  }, [scheduleRedraw]);

  const continueStroke = useCallback((sx: number, sy: number, pressure = 0.5) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    const s = storeRef.current;
    const { zoom, panX, panY } = s.transform;
    const [cx, cy] = screenToCanvas(sx, sy, zoom, panX, panY);

    currentStrokeRef.current.points.push([cx, cy, pressure]);
    scheduleRedraw();
  }, [scheduleRedraw]);

  const endStroke = useCallback(() => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    const s = storeRef.current;

    // Snapshot history before finalizing
    s.pushHistory();
    s.addStroke(currentStrokeRef.current);

    currentStrokeRef.current = null;
    isDrawingRef.current = false;
    scheduleRedraw();
  }, [scheduleRedraw]);

  // ── Panning ──────────────────────────────────────────────────

  const startPan = useCallback((sx: number, sy: number) => {
    isPanningRef.current = true;
    lastPanPointRef.current = [sx, sy];
  }, []);

  const continuePan = useCallback((sx: number, sy: number) => {
    if (!isPanningRef.current) return;
    const [lx, ly] = lastPanPointRef.current;
    const dx = sx - lx;
    const dy = sy - ly;
    lastPanPointRef.current = [sx, sy];
    const s = storeRef.current;
    s.setTransform({ panX: s.transform.panX + dx, panY: s.transform.panY + dy });
  }, []);

  const endPan = useCallback(() => {
    isPanningRef.current = false;
  }, []);

  // ── Zoom ─────────────────────────────────────────────────────

  const zoomAt = useCallback((sx: number, sy: number, factor: number) => {
    const s = storeRef.current;
    const { zoom, panX, panY } = s.transform;
    const newZoom = clampZoom(zoom * factor);
    // Zoom toward cursor
    const newPanX = sx - (sx - panX) * (newZoom / zoom);
    const newPanY = sy - (sy - panY) * (newZoom / zoom);
    s.setTransform({ zoom: newZoom, panX: newPanX, panY: newPanY });
  }, []);

  // ── Event Handlers ───────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // ─ Pointer Events (mouse + stylus + touch)
    const onPointerDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);

      const isPan = e.button === 1 || isSpacePressedRef.current;

      if (isPan) {
        e.preventDefault();
        startPan(e.clientX, e.clientY);
        return;
      }

      if (e.button === 0) {
        e.preventDefault();
        const pressure = e.pressure > 0 ? e.pressure : 0.5;
        startStroke(e.clientX, e.clientY, pressure);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Update canvas coordinates in status bar
      const s = storeRef.current;
      const { zoom, panX, panY } = s.transform;
      const [cx, cy] = screenToCanvas(e.clientX, e.clientY, zoom, panX, panY);
      s.setCanvasCoords(Math.round(cx), Math.round(cy));

      if (isPanningRef.current) {
        continuePan(e.clientX, e.clientY);
        return;
      }

      if (isDrawingRef.current) {
        const pressure = e.pressure > 0 ? e.pressure : 0.5;
        continueStroke(e.clientX, e.clientY, pressure);
      }
    };

    const onPointerUp = (_e: PointerEvent) => {
      if (isPanningRef.current) {
        endPan();
        return;
      }
      if (isDrawingRef.current) {
        endStroke();
      }
    };

    // ─ Wheel Zoom
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      zoomAt(e.clientX, e.clientY, factor);
    };

    // ─ Touch (pinch)
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchDistRef.current = Math.hypot(dx, dy);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDistRef.current !== null) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const factor = dist / pinchDistRef.current;
        pinchDistRef.current = dist;
        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        zoomAt(midX, midY, factor);
      }
    };

    const onTouchEnd = (_e: TouchEvent) => {
      pinchDistRef.current = null;
    };

    // ─ Space key pan
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isSpacePressedRef.current) {
        isSpacePressedRef.current = true;
        canvas.style.cursor = 'grab';
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        isSpacePressedRef.current = false;
        canvas.style.cursor = '';
        if (isPanningRef.current) endPan();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [canvasRef, startStroke, continueStroke, endStroke, startPan, continuePan, endPan, zoomAt]);
}
