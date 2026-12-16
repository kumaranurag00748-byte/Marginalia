import { useState, useEffect } from 'react';
import { searchOpenLibrary } from '../api/booksApi';

const EMPTY_FORM = {
  title: '',
  author: '',
  isbn: '',
  cover_url: '',
  rating: '',
  date_read: new Date().toISOString().slice(0, 10),
  summary: '',
  notes: '',
};

export default function BookFormModal({ book, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title || '',
        author: book.author || '',
        isbn: book.isbn || '',
        cover_url: book.cover_url || '',
        rating: book.rating ?? '',
        date_read: book.date_read || new Date().toISOString().slice(0, 10),
        summary: book.summary || '',
        notes: book.notes || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [book]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleOpenLibrarySearch() {
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchError('');
    try {
      const results = await searchOpenLibrary(searchQuery.trim());
      setSearchResults(results);
      if (results.length === 0) {
        setSearchError('No matching books found on Open Library.');
      }
    } catch (err) {
      setSearchError(err.response?.data?.error || 'Failed to search Open Library.');
    } finally {
      setSearching(false);
    }
  }

  function handleSelectResult(item) {
    setForm((prev) => ({
      ...prev,
      title: item.title,
      author: item.author,
      isbn: item.isbn || prev.isbn,
      cover_url: item.cover_url || prev.cover_url,
    }));
    setSearchResults([]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await onSave({
        ...form,
        rating: Number(form.rating),
      });
      onClose();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Could not save book. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{book ? 'Edit Book Notes' : 'Add a New Book'}</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {/* Open Library Search Helper */}
        <div className="ol-search-box">
          <div className="form-field" style={{ marginBottom: '0.5rem' }}>
            <label htmlFor="ol-search">Auto-fill from Open Library (title, author, or ISBN)</label>
            <div className="ol-search-row">
              <input
                id="ol-search"
                type="search"
                autoComplete="off"
                placeholder="e.g. Atomic Habits, Sapiens, 9780735211292"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleOpenLibrarySearch();
                  }
                }}
              />
              <button
                type="button"
                className="btn"
                onClick={handleOpenLibrarySearch}
                disabled={searching}
              >
                {searching ? 'Searching…' : 'Search'}
              </button>
            </div>
          </div>

          {searchError && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', margin: 0 }}>{searchError}</p>}

          {searchResults.length > 0 && (
            <div className="ol-results">
              {searchResults.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="ol-result-item"
                  onClick={() => handleSelectResult(item)}
                >
                  {item.cover_url && (
                    <img src={item.cover_url} alt="" className="ol-result-thumb" />
                  )}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {item.author}
                      {item.first_publish_year ? ` · ${item.first_publish_year}` : ''}
                      {item.isbn ? ` · ISBN ${item.isbn}` : ''}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {formError && <div className="alert-error">{formError}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="author">Author *</label>
              <input
                id="author"
                name="author"
                required
                value={form.author}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="rating">Rating (1–10) *</label>
              <input
                id="rating"
                name="rating"
                type="number"
                min="1"
                max="10"
                required
                placeholder="e.g. 8"
                value={form.rating}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="date_read">Date Read *</label>
              <input
                id="date_read"
                name="date_read"
                type="date"
                required
                value={form.date_read}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="isbn">ISBN (for Open Library cover)</label>
              <input
                id="isbn"
                name="isbn"
                placeholder="e.g. 9780735211292"
                value={form.isbn}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="cover_url">Cover Image URL (optional)</label>
              <input
                id="cover_url"
                name="cover_url"
                placeholder="Auto-filled from ISBN or Search"
                value={form.cover_url}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="summary">Short Summary</label>
            <textarea
              id="summary"
              name="summary"
              rows="2"
              placeholder="A 1–2 sentence takeaway shown on the main list..."
              value={form.summary}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="notes">Detailed Notes</label>
            <textarea
              id="notes"
              name="notes"
              rows="6"
              placeholder="Your salient highlights, quotes, and reflections..."
              value={form.notes}
              onChange={handleChange}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : book ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
