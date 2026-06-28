import { useDrawingStore } from '../../store/useDrawingStore';
import { Modal } from '../ui/Modal';

// ============================================================
// ShortcutsModal — keyboard shortcuts reference
// ============================================================

const SHORTCUTS = [
  { group: 'Tools', items: [
    { key: 'B', desc: 'Pencil tool' },
    { key: 'E', desc: 'Eraser tool' },
  ]},
  { group: 'History', items: [
    { key: 'Ctrl + Z', desc: 'Undo' },
    { key: 'Ctrl + Shift + Z', desc: 'Redo' },
    { key: 'Ctrl + Y', desc: 'Redo' },
  ]},
  { group: 'File', items: [
    { key: 'Ctrl + O', desc: 'Open project' },
    { key: 'Ctrl + S', desc: 'Save project' },
    { key: 'Ctrl + Shift + S', desc: 'Export' },
    { key: 'Ctrl + N / Delete', desc: 'Clear canvas' },
  ]},
  { group: 'Navigation', items: [
    { key: 'Scroll', desc: 'Zoom in / out' },
    { key: 'Middle drag', desc: 'Pan canvas' },
    { key: 'Space + Drag', desc: 'Pan canvas' },
    { key: 'Pinch', desc: 'Zoom (touch)' },
    { key: '+  /  -', desc: 'Zoom in / out' },
    { key: '0', desc: 'Reset zoom to 100%' },
  ]},
  { group: 'Interface', items: [
    { key: '?', desc: 'Show this shortcuts panel' },
    { key: 'Esc', desc: 'Close panels / modals' },
  ]},
];

export function ShortcutsModal() {
  const store = useDrawingStore();

  return (
    <Modal
      open={store.showShortcutsModal}
      onClose={() => store.setShowShortcutsModal(false)}
      title="Keyboard Shortcuts"
      width={500}
    >
      <div className="shortcuts-modal">
        {SHORTCUTS.map((group) => (
          <div key={group.group} className="sc-group">
            <div className="sc-group-label">{group.group}</div>
            {group.items.map((item) => (
              <div key={item.key} className="sc-row">
                <div className="sc-keys">
                  {item.key.split(' + ').map((k, i, arr) => (
                    <span key={k}>
                      <kbd className="sc-kbd">{k}</kbd>
                      {i < arr.length - 1 && <span className="sc-plus">+</span>}
                    </span>
                  ))}
                </div>
                <span className="sc-desc">{item.desc}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Modal>
  );
}
