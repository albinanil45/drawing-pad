import { useState } from 'react';
import { useDrawingStore } from '../../store/useDrawingStore';
import { useExport } from '../../hooks/useExport';
import { Modal } from '../ui/Modal';
import type { ExportFormat, ExportOptions } from '../../types';

// ============================================================
// ExportPanel — modal for configuring and triggering exports
// ============================================================

const FORMAT_OPTIONS: { value: ExportFormat; label: string; desc: string }[] = [
  { value: 'png',             label: 'PNG',              desc: 'Lossless, with background' },
  { value: 'png-transparent', label: 'PNG (Transparent)', desc: 'No background, transparent' },
  { value: 'jpg',             label: 'JPEG',             desc: 'Compressed, smaller file size' },
  { value: 'svg',             label: 'SVG',              desc: 'Vector, scalable to any size' },
  { value: 'pdf',             label: 'PDF',              desc: 'Document format' },
];

const SCALE_OPTIONS = [1, 2, 3, 4];

export function ExportPanel() {
  const store = useDrawingStore();
  const { doExport } = useExport();

  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.92);
  const [viewport, setViewport] = useState(false);
  const [withBackground, setWithBackground] = useState(true);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    const options: ExportOptions = { format, scale, quality, viewport, withBackground };
    await doExport(options);
    setExporting(false);
    store.setShowExportPanel(false);
  };

  return (
    <Modal
      open={store.showExportPanel}
      onClose={() => store.setShowExportPanel(false)}
      title="Export Drawing"
      width={440}
    >
      <div className="export-panel">
        {/* Format */}
        <div className="ep-section">
          <div className="ep-label">Format</div>
          <div className="ep-format-grid">
            {FORMAT_OPTIONS.map((f) => (
              <button
                key={f.value}
                className={`ep-format-btn ${format === f.value ? 'ep-format-btn--active' : ''}`}
                onClick={() => setFormat(f.value)}
                aria-pressed={format === f.value}
              >
                <span className="ep-format-name">{f.label}</span>
                <span className="ep-format-desc">{f.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scale */}
        <div className="ep-section">
          <div className="ep-label">Resolution Scale</div>
          <div className="ep-scale-btns">
            {SCALE_OPTIONS.map((s) => (
              <button
                key={s}
                className={`ep-scale-btn ${scale === s ? 'ep-scale-btn--active' : ''}`}
                onClick={() => setScale(s)}
                aria-pressed={scale === s}
              >
                {s}×
              </button>
            ))}
          </div>
          <div className="ep-hint">
            {scale}× = {Math.round(window.innerWidth * scale)} × {Math.round(window.innerHeight * scale)}px
          </div>
        </div>

        {/* Quality (JPG only) */}
        {format === 'jpg' && (
          <div className="ep-section">
            <div className="ep-label">JPEG Quality: {Math.round(quality * 100)}%</div>
            <input
              type="range"
              min={0.5}
              max={1}
              step={0.01}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="slider-input"
              aria-label="JPEG quality"
            />
          </div>
        )}

        {/* Area */}
        <div className="ep-section">
          <div className="ep-label">Export Area</div>
          <div className="ep-toggle-row">
            <button
              className={`ep-area-btn ${!viewport ? 'ep-area-btn--active' : ''}`}
              onClick={() => setViewport(false)}
              aria-pressed={!viewport}
            >
              Full Drawing
            </button>
            <button
              className={`ep-area-btn ${viewport ? 'ep-area-btn--active' : ''}`}
              onClick={() => setViewport(true)}
              aria-pressed={viewport}
            >
              Current Viewport
            </button>
          </div>
        </div>

        {/* Background */}
        {format !== 'png-transparent' && (
          <div className="ep-section ep-row">
            <label className="ep-label" htmlFor="ep-with-bg">Include Background</label>
            <input
              id="ep-with-bg"
              type="checkbox"
              checked={withBackground}
              onChange={(e) => setWithBackground(e.target.checked)}
              className="ep-checkbox"
            />
          </div>
        )}

        {/* Action */}
        <button
          className="ep-export-btn"
          onClick={handleExport}
          disabled={exporting}
          aria-busy={exporting}
        >
          {exporting ? 'Exporting…' : `Export as ${FORMAT_OPTIONS.find((f) => f.value === format)?.label}`}
        </button>
      </div>
    </Modal>
  );
}
