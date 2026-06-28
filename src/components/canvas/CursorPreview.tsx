import { useEffect, useState } from 'react';
import { useDrawingStore } from '../../store/useDrawingStore';

// ============================================================
// CursorPreview — shows a circle preview at the cursor position
// ============================================================

export function CursorPreview() {
  const { tool, strokeWidth, strokeColor, transform } = useDrawingStore();
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove);
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  // Scale the preview circle by zoom
  const displaySize = Math.max(strokeWidth * transform.zoom, 2);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        width: displaySize,
        height: displaySize,
        borderRadius: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 9998,
        border: tool === 'eraser'
          ? '2px solid rgba(100,100,100,0.7)'
          : `2px solid ${strokeColor}`,
        background: tool === 'eraser'
          ? 'rgba(200,200,200,0.15)'
          : `${strokeColor}33`,
        boxShadow: tool === 'eraser' ? 'none' : `0 0 0 1px rgba(255,255,255,0.5)`,
        transition: 'width 0.1s ease, height 0.1s ease',
      }}
    />
  );
}
