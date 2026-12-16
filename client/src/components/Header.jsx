export default function Header({ onAddBook }) {
  return (
    <header className="site-header">
      <div>
        <div className="site-brand">
          <svg
            className="site-logo"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 8.5C5 7.39543 5.89543 6.5 7 6.5H13.5C15.1569 6.5 16.5 7.84315 16.5 9.5V25C16.5 23.8954 15.6046 23 14.5 23H7C5.89543 23 5 22.1046 5 21V8.5Z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M27 8.5C27 7.39543 26.1046 6.5 25 6.5H18.5C16.8431 6.5 15.5 7.84315 15.5 9.5V25C15.5 23.8954 16.3954 23 17.5 23H25C26.1046 23 27 22.1046 27 21V8.5Z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path d="M8.5 11.5H12.5" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M8.5 15.5H12.5" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M19.5 11.5H23.5" stroke="var(--theme-primary, currentColor)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M19.5 15.5H23.5" stroke="var(--theme-primary, currentColor)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M19.5 19.5H22" stroke="var(--theme-primary, currentColor)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <h1 className="site-title">Marginalia</h1>
        </div>
        <p className="site-subtitle">
          A personal reading archive- distilling key ideas, honest ratings, and late-night notes from every book on my shelf.
        </p>
      </div>
      <button type="button" className="btn btn-primary" onClick={onAddBook}>
        + Add Book
      </button>
    </header>
  );
}
