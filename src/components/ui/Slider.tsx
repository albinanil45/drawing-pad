// ============================================================
// Slider Component
// ============================================================

interface SliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
  label?: string;
  showValue?: boolean;
  unit?: string;
  id?: string;
}

export function Slider({
  min,
  max,
  step = 1,
  value,
  onChange,
  label,
  showValue = true,
  unit = '',
  id,
}: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="slider-wrap">
      {(label || showValue) && (
        <div className="slider-header">
          {label && <span className="slider-label">{label}</span>}
          {showValue && (
            <span className="slider-value">
              {value}{unit}
            </span>
          )}
        </div>
      )}
      <div className="slider-track-wrap">
        <div className="slider-fill" style={{ width: `${pct}%` }} />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider-input"
          aria-label={label}
        />
      </div>
    </div>
  );
}
