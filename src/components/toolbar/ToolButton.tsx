import React from 'react';
import { Tooltip } from '../ui/Tooltip';

// ============================================================
// ToolButton — icon button for the toolbar
// ============================================================

interface ToolButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
  id?: string;
}

export function ToolButton({
  icon,
  label,
  shortcut,
  active = false,
  disabled = false,
  danger = false,
  onClick,
  id,
}: ToolButtonProps) {
  return (
    <Tooltip content={label} shortcut={shortcut} side="right">
      <button
        id={id}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-pressed={active}
        className={[
          'tool-btn',
          active ? 'tool-btn--active' : '',
          danger ? 'tool-btn--danger' : '',
          disabled ? 'tool-btn--disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {icon}
      </button>
    </Tooltip>
  );
}
