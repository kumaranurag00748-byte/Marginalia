const SORT_OPTIONS = [
  { key: 'recency', label: 'Recency' },
  { key: 'rating', label: 'Rating' },
  { key: 'title', label: 'Title' },
];

export default function SortBar({ sort, onSortChange, totalCount }) {
  return (
    <div className="sort-bar">
      <div className="sort-controls" role="group" aria-label="Sort books">
        <span className="sort-label">Sort by:</span>
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            className={`sort-pill ${sort === opt.key ? 'active' : ''}`}
            onClick={() => onSortChange(opt.key)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <span className="book-count">
        {totalCount} {totalCount === 1 ? 'book' : 'books'}
      </span>
    </div>
  );
}
