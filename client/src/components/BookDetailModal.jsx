export default function BookDetailModal({ book, onClose, onEdit, onDelete }) {
  if (!book) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{book.title}</h2>
            <div className="book-meta" style={{ marginBottom: 0, marginTop: '0.25rem' }}>
              <span>by {book.author}</span>
              <span>Date read: {book.date_read}</span>
              <span className="rating-badge">Rating: {book.rating}/10</span>
            </div>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {book.summary && (
          <p style={{ fontStyle: 'italic', color: 'var(--muted)', marginTop: 0 }}>
            {book.summary}
          </p>
        )}

        <div className="notes-content">
          {book.notes ? book.notes : 'No detailed notes added yet.'}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              onClose();
              onDelete(book);
            }}
          >
            Delete
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              onClose();
              onEdit(book);
            }}
          >
            Edit Notes
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
