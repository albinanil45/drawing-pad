import { useRef } from 'react';
import { useCanvas } from '../../hooks/useCanvas';

// ============================================================
// DrawingCanvas — the core <canvas> element
// ============================================================

export function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useCanvas(canvasRef);

  return (
    <canvas
      ref={canvasRef}
      id="drawing-canvas"
      aria-label="Infinite drawing canvas"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        touchAction: 'none',
        display: 'block',
        cursor: 'crosshair',
      }}
    />
  );
}
