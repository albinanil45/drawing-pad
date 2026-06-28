import { useState, useRef, useEffect } from 'react';
import { useDrawingStore } from '../../store/useDrawingStore';
import { clampZoom, formatZoom, getStrokesBounds } from '../../utils/canvas';
import { Tooltip } from '../ui/Tooltip';

// ============================================================
// StatusBar — bottom bar with zoom, tool, coords, autosave
// ============================================================

const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4, 8];

export function StatusBar() {
  const store = useDrawingStore();
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const zoomMenuRef = useRef<HTMLDivElement>(null);

  const { zoom, panX, panY } = store.transform;

  // Close zoom menu on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (zoomMenuRef.current && !zoomMenuRef.current.contains(e.target as Node)) {
        setShowZoomMenu(false);
      }
    };
    if (showZoomMenu) document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [showZoomMenu]);

  const zoomBy = (factor: number) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const newZoom = clampZoom(zoom * factor);
    const newPanX = cx - (cx - panX) * (newZoom / zoom);
    const newPanY = cy - (cy - panY) * (newZoom / zoom);
    store.setTransform({ zoom: newZoom, panX: newPanX, panY: newPanY });
  };

  const setZoomTo = (z: number) => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const newPanX = cx - (cx - panX) * (z / zoom);
    const newPanY = cy - (cy - panY) * (z / zoom);
    store.setTransform({ zoom: z, panX: newPanX, panY: newPanY });
    setShowZoomMenu(false);
  };

  const resetZoom = () => {
    store.setTransform({ zoom: 1, panX: 0, panY: 0 });
  };

  const fitToScreen = () => {
    const bounds = getStrokesBounds(store.strokes);
    if (!bounds) {
      resetZoom();
      return;
    }
    const W = window.innerWidth - 120; // account for toolbar
    const H = window.innerHeight - 80;
    const bw = bounds.maxX - bounds.minX;
    const bh = bounds.maxY - bounds.minY;
    const newZoom = clampZoom(Math.min(W / bw, H / bh) * 0.9);
    const newPanX = (W / 2) - (bounds.minX + bw / 2) * newZoom + 60;
    const newPanY = (H / 2) - (bounds.minY + bh / 2) * newZoom + 40;
    store.setTransform({ zoom: newZoom, panX: newPanX, panY: newPanY });
  };

  const autoSaveIcon = {
    idle:   { icon: '●', color: 'var(--text-muted)', label: 'Autosave on' },
    saving: { icon: '◌', color: 'var(--accent)', label: 'Saving…' },
    saved:  { icon: '✓', color: '#4caf50', label: 'Saved' },
    error:  { icon: '✕', color: '#e53935', label: 'Save failed' },
  }[store.autoSaveStatus];

  return (
    <footer id="status-bar" className="status-bar glass-panel" aria-label="Status bar">
      {/* Tool */}
      <div className="sb-item">
        <span className="sb-label">Tool</span>
        <span className="sb-val sb-tool">
          {store.tool === 'pencil' ? '✏️' : '🧹'} {store.tool.charAt(0).toUpperCase() + store.tool.slice(1)}
        </span>
      </div>

      <div className="sb-sep" />

      {/* Stroke width */}
      <div className="sb-item">
        <span className="sb-label">Width</span>
        <span className="sb-val">{store.strokeWidth}px</span>
      </div>

      <div className="sb-sep" />

      {/* Stroke color */}
      <div className="sb-item">
        <span className="sb-label">Color</span>
        <span
          className="sb-color-dot"
          style={{ background: store.strokeColor }}
          aria-label={`Stroke color: ${store.strokeColor}`}
        />
        <span className="sb-val sb-color-val">{store.strokeColor.toUpperCase()}</span>
      </div>

      <div className="sb-sep" />

      {/* Coords */}
      <div className="sb-item" aria-live="polite" aria-label="Canvas coordinates">
        <span className="sb-label">XY</span>
        <span className="sb-val sb-mono">{store.canvasX}, {store.canvasY}</span>
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Autosave */}
      <div className="sb-item" title={autoSaveIcon.label}>
        <span style={{ color: autoSaveIcon.color, fontSize: 11, fontWeight: 700, transition: 'color 0.3s' }}>
          {autoSaveIcon.icon}
        </span>
        <span className="sb-label" style={{ color: autoSaveIcon.color }}>{autoSaveIcon.label}</span>
      </div>

      <div className="sb-sep" />

      {/* Zoom controls */}
      <div className="sb-zoom" ref={zoomMenuRef}>
        <Tooltip content="Zoom Out" shortcut="-" side="top">
          <button className="sb-zoom-btn" onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </Tooltip>

        <Tooltip content="Set zoom level" side="top">
          <button
            className="sb-zoom-pct"
            onClick={() => setShowZoomMenu((o) => !o)}
            aria-label={`Zoom: ${formatZoom(zoom)}`}
            aria-haspopup="listbox"
            aria-expanded={showZoomMenu}
          >
            {formatZoom(zoom)}
          </button>
        </Tooltip>

        <Tooltip content="Zoom In" shortcut="+" side="top">
          <button className="sb-zoom-btn" onClick={() => zoomBy(1.2)} aria-label="Zoom in">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </Tooltip>

        <Tooltip content="Fit to Screen" side="top">
          <button className="sb-zoom-btn" onClick={fitToScreen} aria-label="Fit to screen">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
          </button>
        </Tooltip>

        <Tooltip content="Reset Zoom" shortcut="0" side="top">
          <button className="sb-zoom-btn" onClick={resetZoom} aria-label="Reset zoom">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M12 8v4l2 2" />
            </svg>
          </button>
        </Tooltip>

        {/* Zoom preset dropdown */}
        {showZoomMenu && (
          <div className="sb-zoom-menu" role="listbox" aria-label="Zoom presets">
            {ZOOM_PRESETS.map((z) => (
              <button
                key={z}
                className={`sb-zoom-option ${Math.abs(zoom - z) < 0.01 ? 'sb-zoom-option--active' : ''}`}
                onClick={() => setZoomTo(z)}
                role="option"
                aria-selected={Math.abs(zoom - z) < 0.01}
              >
                {formatZoom(z)}
              </button>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
}
