// Modal.jsx — reusable confirmation dialog (Module B, Azra). Other modules can use it too.
// Example:
//   <Modal open={!!toDelete} title="Delete expense?" message="This cannot be undone."
//          confirmText="Delete" danger onConfirm={handleDelete} onCancel={() => setToDelete(null)} />
export default function Modal({ open, title, message, confirmText = 'OK', danger, onConfirm, onCancel, busy }) {
  if (!open) return null;

  return (
    // Clicking the dark background closes the modal
    <div className="modal-backdrop" onClick={onCancel}>
      {/* stopPropagation: clicking inside the box should NOT close it */}
      <div className="modal card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {message && <p className="muted">{message}</p>}
        <div className="actions">
          <button className="btn btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
