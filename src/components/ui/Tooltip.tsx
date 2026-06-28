import React, { useRef, useState, useEffect } from 'react';

// ============================================================
// Tooltip Component
// ============================================================

interface TooltipProps {
  content: string;
  shortcut?: string;
  side?: 'right' | 'left' | 'top' | 'bottom';
  children: React.ReactNode;
}

export function Tooltip({ content, shortcut, side = 'right', children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    timerRef.current = setTimeout(() => setVisible(true), 400);
  };

  const hide = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const sideStyles: Record<string, React.CSSProperties> = {
    right:  { left: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)' },
    left:   { right: 'calc(100% + 10px)', top: '50%', transform: 'translateY(-50%)' },
    top:    { bottom: 'calc(100% + 10px)', left: '50%', transform: 'translateX(-50%)' },
    bottom: { top: 'calc(100% + 10px)', left: '50%', transform: 'translateX(-50%)' },
  };

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }} onMouseEnter={show} onMouseLeave={hide}>
      {children}
      {visible && (
        <div
          style={{
            position: 'absolute',
            ...sideStyles[side],
            background: 'var(--tooltip-bg)',
            color: 'var(--tooltip-text)',
            padding: '5px 10px',
            borderRadius: 7,
            fontSize: 12,
            fontWeight: 500,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            animation: 'tooltip-in 0.12s ease',
          }}
        >
          {content}
          {shortcut && (
            <span style={{
              background: 'var(--tooltip-key-bg)',
              padding: '1px 5px',
              borderRadius: 4,
              fontSize: 11,
              opacity: 0.8,
              fontFamily: 'monospace',
            }}>
              {shortcut}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
