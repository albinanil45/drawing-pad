import { useDrawingStore } from '../../store/useDrawingStore';
import { Modal } from '../ui/Modal';

// ============================================================
// ClearConfirmModal
// ============================================================

export function ClearConfirmModal() {
  const store = useDrawingStore();

  const handleClear = () => {
    store.clearStrokes();
    store.setShowClearConfirm(false);
  };

  return (
    <Modal
      open={store.showClearConfirm}
      onClose={() => store.setShowClearConfirm(false)}
      title="Clear Canvas"
      width={360}
    >
      <div className="confirm-modal">
        <div className="confirm-icon">🗑️</div>
        <p className="confirm-text">
          This will permanently remove all strokes from the canvas.
          <br />
          <strong>This action cannot be undone.</strong>
        </p>
        <div className="confirm-actions">
          <button
            className="confirm-btn confirm-btn--cancel"
            onClick={() => store.setShowClearConfirm(false)}
          >
            Cancel
          </button>
          <button
            className="confirm-btn confirm-btn--danger"
            onClick={handleClear}
            autoFocus
          >
            Clear Canvas
          </button>
        </div>
      </div>
    </Modal>
  );
}
