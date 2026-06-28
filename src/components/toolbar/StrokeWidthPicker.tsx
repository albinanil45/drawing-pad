import { useState, useRef, useEffect } from 'react';
import { useDrawingStore } from '../../store/useDrawingStore';
import { Slider } from '../ui/Slider';
import { Tooltip } from '../ui/Tooltip';

// ============================================================
// StrokeWidthPicker — flyout panel for selecting stroke width
// ============================================================

const PRESET_WIDTHS = [1, 2, 3, 5, 8, 10, 15, 20, 30, 50];

export function StrokeWidthPicker() {
  const { strokeWidth, setStrokeWidth, strokeColor } = useDrawingStore();
  const [open, setOpen] = useState(false);
  const [customValue, setCustomValue] = useState(String(strokeWidth));
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  const handleCustomInput = (v: string) => {
    setCustomValue(v);
    const n = parseInt(v, 10);
    if (!isNaN(n) && n >= 1 && n <= 200) {
      setStrokeWidth(n);
    }
  };

  return (
    <div ref={panelRef} style={{ position: 'relative' }}>
      <Tooltip content="Stroke Width" side="right">
        <button
          id="stroke-width-btn"
          className="tool-btn stroke-width-trigger"
          onClick={() => setOpen((o) => !o)}
          aria-label={`Stroke width: ${strokeWidth}px`}
          aria-expanded={open}
        >
          {/* Visual preview of stroke width */}
          <div
            style={{
              width: Math.min(strokeWidth * 1.2, 22),
              height: Math.min(strokeWidth * 1.2, 22),
              borderRadius: '50%',
              background: strokeColor,
              minWidth: 3,
              minHeight: 3,
              transition: 'all 0.15s ease',
            }}
          />
        </button>
      </Tooltip>

      {open && (
        <div className="stroke-width-panel glass-panel" role="dialog" aria-label="Stroke Width Picker">
          <div className="swp-label">Stroke Width</div>

          {/* Preset dots */}
          <div className="swp-presets">
            {PRESET_WIDTHS.map((w) => (
              <Tooltip key={w} content={`${w}px`} side="top">
                <button
                  className={`swp-dot ${strokeWidth === w ? 'swp-dot--active' : ''}`}
                  onClick={() => {
                    setStrokeWidth(w);
                    setCustomValue(String(w));
                  }}
                  aria-label={`${w}px`}
                  aria-pressed={strokeWidth === w}
                  style={{
                    width: Math.min(w * 1.5 + 6, 32),
                    height: Math.min(w * 1.5 + 6, 32),
                  }}
                >
                  <div
                    style={{
                      width: Math.min(w, 20),
                      height: Math.min(w, 20),
                      borderRadius: '50%',
                      background: strokeWidth === w ? 'var(--accent)' : 'var(--text)',
                      opacity: strokeWidth === w ? 1 : 0.5,
                    }}
                  />
                </button>
              </Tooltip>
            ))}
          </div>

          {/* Slider */}
          <Slider
            min={1}
            max={100}
            value={strokeWidth}
            onChange={(v) => {
              setStrokeWidth(v);
              setCustomValue(String(v));
            }}
            label="Size"
            unit="px"
            id="stroke-width-slider"
          />

          {/* Custom numeric input */}
          <div className="swp-custom-row">
            <label htmlFor="stroke-width-custom" className="swp-custom-label">Custom</label>
            <input
              id="stroke-width-custom"
              type="number"
              min={1}
              max={200}
              value={customValue}
              onChange={(e) => handleCustomInput(e.target.value)}
              className="swp-custom-input"
            />
            <span className="swp-custom-unit">px</span>
          </div>

          {/* Live preview bar */}
          <div className="swp-preview">
            <div
              style={{
                height: Math.min(strokeWidth, 50),
                background: strokeColor,
                borderRadius: strokeWidth / 2,
                transition: 'height 0.1s ease',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
