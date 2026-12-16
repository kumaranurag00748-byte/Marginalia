import { useState } from 'react';

export default function BookCard({ book, onSelect, onEdit, onDelete, onHover }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="book-card" onMouseEnter={() => onHover?.(book)}>
      <div className="book-cover-wrap">
        {book.cover_url && !imgError ? (
          <img
            src={book.cover_url}
            alt={`Cover of ${book.title}`}
            className="book-cover"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="book-cover-placeholder">{book.title}</div>
        )}
      </div>

      <div className="book-body">
        <h2 className="book-title">
          <button
            type="button"
            className="book-title-btn"
            onClick={() => onSelect(book)}
          >
            {book.title}
          </button>
        </h2>

        <div className="book-meta">
          <span>by {book.author}</span>
          <span>Date read: {book.date_read}</span>
          <span className="rating-badge">Rating: {book.rating}/10</span>
        </div>

        {book.summary && <p className="book-summary">{book.summary}</p>}

        <div className="book-actions">
          <button type="button" className="link-btn" onClick={() => onSelect(book)}>
            Read notes
          </button>
          <span aria-hidden="true">·</span>
          <button type="button" className="link-btn" onClick={() => onEdit(book)}>
            Edit
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="link-btn"
            onClick={() => onDelete(book)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
