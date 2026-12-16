import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import SortBar from './components/SortBar';
import BookCard from './components/BookCard';
import BookFormModal from './components/BookFormModal';
import BookDetailModal from './components/BookDetailModal';
import { fetchBooks, createBook, updateBook, deleteBook } from './api/booksApi';
import { extractBookTheme, getCharacterTheme } from './utils/bookTheme';

export default function App() {
  const [books, setBooks] = useState([]);
  const [sort, setSort] = useState('recency');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedBook, setSelectedBook] = useState(null);
  const [editingBook, setEditingBook] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeThemeBook, setActiveThemeBook] = useState(null);
  const [theme, setTheme] = useState(() => getCharacterTheme(null));
  const [coverLayers, setCoverLayers] = useState({ prev: null, current: null });

  const loadBooks = useCallback(async (currentSort) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBooks(currentSort);
      setBooks(data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Unable to load books. Make sure the Express server and Neon DATABASE_URL are configured.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBooks(sort);
  }, [sort, loadBooks]);

  // Default to the latest book in the list if no explicit book is active
  useEffect(() => {
    if (!activeThemeBook && books.length > 0) {
      setActiveThemeBook(books[0]);
    }
  }, [books, activeThemeBook]);

  // Extract cover or character palette whenever the active book changes
  useEffect(() => {
    let cancelled = false;
    const nextCover = activeThemeBook?.cover_url || null;
    setCoverLayers((layers) =>
      layers.current === nextCover ? layers : { prev: layers.current, current: nextCover }
    );
    extractBookTheme(activeThemeBook).then((nextTheme) => {
      if (!cancelled) {
        setTheme(nextTheme);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeThemeBook]);

  function handleOpenAdd() {
    setEditingBook(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(book) {
    setEditingBook(book);
    setIsFormOpen(true);
  }

  async function handleSaveBook(payload) {
    let savedBook;
    if (editingBook) {
      savedBook = await updateBook(editingBook.id, payload);
    } else {
      savedBook = await createBook(payload);
    }
    if (savedBook) {
      setActiveThemeBook(savedBook);
    }
    await loadBooks(sort);
  }

  async function handleDeleteBook(book) {
    const confirmed = window.confirm(`Delete "${book.title}" from your book notes?`);
    if (!confirmed) return;

    try {
      await deleteBook(book.id);
      await loadBooks(sort);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete book.');
    }
  }

  return (
    <>
      <div
        className="nerdy-bg"
        aria-hidden="true"
        style={{
          '--glow-1': theme.primary,
          '--glow-2': theme.secondary,
        }}
      >
        {coverLayers.prev && (
          <img
            src={coverLayers.prev}
            alt=""
            className="nerdy-cover-backdrop nerdy-cover-prev"
          />
        )}
        {coverLayers.current && (
          <img
            key={coverLayers.current}
            src={coverLayers.current}
            alt=""
            className="nerdy-cover-backdrop nerdy-cover-current"
          />
        )}
        <div className="nerdy-glow nerdy-glow-1" />
        <div className="nerdy-glow nerdy-glow-2" />
        <div className="nerdy-grid" />
      </div>

      <main
        className="container"
        style={{
          '--header-tint': theme.headerTint,
          '--theme-primary': theme.primary,
        }}
      >
      <Header onAddBook={handleOpenAdd} />

      <SortBar sort={sort} onSortChange={setSort} totalCount={books.length} />

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <p style={{ color: 'var(--muted)' }}>Loading your reading notes…</p>
      ) : books.length === 0 ? (
        <div className="empty-state">
          <p style={{ marginTop: 0 }}>No books logged yet.</p>
          <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
            Add your first book
          </button>
        </div>
      ) : (
        <section className="book-list">
            {books.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onSelect={(b) => {
                  setActiveThemeBook(b);
                  setSelectedBook(b);
                }}
                onHover={setActiveThemeBook}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteBook}
              />
            ))}
        </section>
      )}

      {isFormOpen && (
        <BookFormModal
          book={editingBook}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveBook}
        />
      )}

      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteBook}
        />
      )}
      </main>
    </>
  );
}
