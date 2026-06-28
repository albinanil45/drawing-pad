import { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { useDrawingStore } from '../../store/useDrawingStore';
import { PRESET_COLORS, BACKGROUND_COLORS, isValidHex, normalizeHex } from '../../utils/color';

// ============================================================
// ColorPanel — stroke color + background color panel
// ============================================================

type ColorTab = 'stroke' | 'background';

export function ColorPanel() {
  const store = useDrawingStore();
  const [tab, setTab] = useState<ColorTab>('stroke');
  const [hexInput, setHexInput] = useState(store.strokeColor);
  const [hexError, setHexError] = useState(false);

  if (!store.showColorPanel) return null;

  const currentColor = tab === 'stroke' ? store.strokeColor : store.backgroundColor;
  const setColor = tab === 'stroke' ? store.setStrokeColor : store.setBackgroundColor;
  const presets = tab === 'stroke' ? PRESET_COLORS : BACKGROUND_COLORS;

  const handlePickerChange = (color: string) => {
    setColor(color);
    setHexInput(color.toUpperCase());
    setHexError(false);
  };

  const handleHexChange = (v: string) => {
    setHexInput(v);
    const normalized = v.startsWith('#') ? v : `#${v}`;
    if (isValidHex(normalized)) {
      setColor(normalizeHex(normalized));
      setHexError(false);
    } else {
      setHexError(v.length > 0);
    }
  };

  const handlePreset = (color: string) => {
    setColor(color);
    setHexInput(color.toUpperCase());
    setHexError(false);
  };

  return (
    <div
      id="color-panel"
      className="color-panel glass-panel"
      role="dialog"
      aria-label="Color Panel"
    >
      {/* Header */}
      <div className="cp-header">
        <div className="cp-tabs">
          <button
            className={`cp-tab ${tab === 'stroke' ? 'cp-tab--active' : ''}`}
            onClick={() => { setTab('stroke'); setHexInput(store.strokeColor); }}
          >
            Stroke
          </button>
          <button
            className={`cp-tab ${tab === 'background' ? 'cp-tab--active' : ''}`}
            onClick={() => { setTab('background'); setHexInput(store.backgroundColor); }}
          >
            Background
          </button>
        </div>
        <button
          className="cp-close"
          onClick={() => store.setShowColorPanel(false)}
          aria-label="Close color panel"
        >
          ✕
        </button>
      </div>

      {/* Color picker wheel */}
      <div className="cp-picker-wrap">
        <HexColorPicker color={currentColor} onChange={handlePickerChange} />
      </div>

      {/* HEX input */}
      <div className={`cp-hex-row ${hexError ? 'cp-hex-row--error' : ''}`}>
        <div
          className="cp-hex-swatch"
          style={{ background: currentColor }}
        />
        <input
          type="text"
          className="cp-hex-input"
          value={hexInput}
          onChange={(e) => handleHexChange(e.target.value)}
          placeholder="#000000"
          maxLength={7}
          spellCheck={false}
          aria-label="HEX color value"
          aria-invalid={hexError}
        />
        {hexError && <span className="cp-hex-error">Invalid</span>}
      </div>

      {/* Preset colors */}
      <div className="cp-section-label">Presets</div>
      <div className="cp-presets">
        {presets.map((c) => (
          <button
            key={c.value}
            className={`cp-swatch ${currentColor.toLowerCase() === c.value.toLowerCase() ? 'cp-swatch--active' : ''}`}
            style={{ background: c.value }}
            onClick={() => handlePreset(c.value)}
            title={c.label}
            aria-label={c.label}
          />
        ))}
      </div>

      {/* Recent colors (stroke tab only) */}
      {tab === 'stroke' && store.recentColors.length > 0 && (
        <>
          <div className="cp-section-label">Recent</div>
          <div className="cp-presets">
            {store.recentColors.map((c) => (
              <button
                key={c}
                className={`cp-swatch ${store.strokeColor.toLowerCase() === c.toLowerCase() ? 'cp-swatch--active' : ''}`}
                style={{ background: c }}
                onClick={() => handlePreset(c)}
                aria-label={c}
                title={c}
              />
            ))}
          </div>
        </>
      )}

      {/* Favorite colors (stroke tab only) */}
      {tab === 'stroke' && (
        <>
          <div className="cp-section-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Favorites</span>
            <button
              className="cp-fav-btn"
              onClick={() => store.toggleFavoriteColor(store.strokeColor)}
              aria-label={
                store.favoriteColors.includes(store.strokeColor)
                  ? 'Remove from favorites'
                  : 'Add to favorites'
              }
            >
              {store.favoriteColors.includes(store.strokeColor) ? '★' : '☆'}
            </button>
          </div>
          {store.favoriteColors.length > 0 && (
            <div className="cp-presets">
              {store.favoriteColors.map((c) => (
                <button
                  key={c}
                  className={`cp-swatch ${store.strokeColor.toLowerCase() === c.toLowerCase() ? 'cp-swatch--active' : ''}`}
                  style={{ background: c }}
                  onClick={() => handlePreset(c)}
                  aria-label={c}
                  title={c}
                />
              ))}
            </div>
          )}
          {store.favoriteColors.length === 0 && (
            <div className="cp-empty">Click ☆ to save the current color</div>
          )}
        </>
      )}
    </div>
  );
}
