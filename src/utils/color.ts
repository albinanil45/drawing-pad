// ============================================================
// Color Utilities
// ============================================================

/** Validate a HEX color string (3 or 6 digit) */
export function isValidHex(hex: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(hex);
}

/** Normalize a 3-digit hex to 6-digit */
export function normalizeHex(hex: string): string {
  if (/^#[0-9A-Fa-f]{3}$/.test(hex)) {
    const [, r, g, b] = hex;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return hex.toUpperCase();
}

/** Convert hex to {r,g,b} */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = normalizeHex(hex);
  const result = /^#([A-F0-9]{2})([A-F0-9]{2})([A-F0-9]{2})$/i.exec(clean);
  if (!result) return null;
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/** Convert {r,g,b} to hex string */
export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/** Convert hex to {h,s,l} */
export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const { r, g, b } = rgb;
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0, s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6; break;
      case gn: h = ((bn - rn) / d + 2) / 6; break;
      case bn: h = ((rn - gn) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/** Convert {h,s,l} to hex */
export function hslToHex(h: number, s: number, l: number): string {
  const hn = h / 360, sn = s / 100, ln = l / 100;
  let r, g, b;

  if (sn === 0) {
    r = g = b = ln;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
    const p = 2 * ln - q;
    r = hue2rgb(p, q, hn + 1 / 3);
    g = hue2rgb(p, q, hn);
    b = hue2rgb(p, q, hn - 1 / 3);
  }

  return rgbToHex(Math.round(r * 255), Math.round(g * 255), Math.round(b * 255));
}

/** Curated preset color palette */
export const PRESET_COLORS = [
  { label: 'Ink Black',     value: '#1a1a1a' },
  { label: 'Charcoal',      value: '#3d3d3d' },
  { label: 'Ash Gray',      value: '#9e9e9e' },
  { label: 'Cloud White',   value: '#f5f5f5' },
  { label: 'Crimson',       value: '#e53935' },
  { label: 'Coral',         value: '#f4511e' },
  { label: 'Amber',         value: '#f59e0b' },
  { label: 'Lemon',         value: '#fcd34d' },
  { label: 'Sage',          value: '#4caf50' },
  { label: 'Mint',          value: '#34d399' },
  { label: 'Teal',          value: '#0d9488' },
  { label: 'Sky',           value: '#38bdf8' },
  { label: 'Indigo',        value: '#6366f1' },
  { label: 'Violet',        value: '#8b5cf6' },
  { label: 'Rose',          value: '#f43f5e' },
  { label: 'Pink',          value: '#ec4899' },
  { label: 'Brown',         value: '#92400e' },
];

/** Background color presets */
export const BACKGROUND_COLORS = [
  { label: 'Paper',         value: '#f7f7f5' },
  { label: 'White',         value: '#ffffff' },
  { label: 'Dark',          value: '#1a1a1a' },
  { label: 'Midnight',      value: '#0f172a' },
  { label: 'Lavender',      value: '#f3f0ff' },
  { label: 'Warm Sand',     value: '#fef3c7' },
  { label: 'Mint Cream',    value: '#f0fdf4' },
  { label: 'Sky Blue',      value: '#f0f9ff' },
];

/** Get a contrasting text color (black or white) for a given background */
export function getContrastColor(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#000000';
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.5 ? '#000000' : '#ffffff';
}
