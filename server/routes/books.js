import express from 'express';
import axios from 'axios';
import pool from '../db/pool.js';

const router = express.Router();

// Whitelist allowed sort options to prevent SQL injection in ORDER BY
const SORT_CLAUSES = {
  recency: 'date_read DESC, id DESC',
  rating: 'rating DESC, date_read DESC',
  title: 'LOWER(title) ASC, id DESC',
};

/**
 * Build an Open Library Cover API URL from an ISBN or cover ID.
 * Falls back to null if neither is provided.
 */
function buildCoverUrl({ isbn, coverId }) {
  if (isbn && isbn.trim()) {
    const cleanIsbn = isbn.trim().replace(/[^0-9Xx-]/g, '');
    if (cleanIsbn) {
      return `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-L.jpg`;
    }
  }
  if (coverId) {
    return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
  }
  return null;
}

/**
 * GET /api/books/search?q=<query>
 * Searches Open Library's public Search API via Axios and returns
 * normalized book suggestions with Open Library Covers API URLs.
 */
router.get('/search', async (req, res, next) => {
  const query = (req.query.q || '').trim();
  if (!query) {
    return res.status(400).json({ error: 'Please provide a search query (?q=...).' });
  }

  try {
    const response = await axios.get('https://openlibrary.org/search.json', {
      params: {
        q: query,
        limit: 8,
        fields: 'key,title,author_name,isbn,cover_i,first_publish_year',
      },
      timeout: 8000,
    });

    const docs = response.data?.docs || [];
    const results = docs.map((doc) => {
      const isbn = Array.isArray(doc.isbn) && doc.isbn.length > 0 ? doc.isbn[0] : '';
      const coverId = doc.cover_i || null;
      return {
        key: doc.key,
        title: doc.title || 'Untitled',
        author: Array.isArray(doc.author_name) ? doc.author_name[0] : 'Unknown Author',
        isbn,
        cover_url: buildCoverUrl({ isbn, coverId }),
        first_publish_year: doc.first_publish_year || null,
      };
    });

    res.json({ results });
  } catch (err) {
    console.error('Open Library API error:', err.message);
    if (err.code === 'ECONNABORTED') {
      return res.status(504).json({ error: 'Open Library search timed out. Please try again.' });
    }
    next(err);
  }
});

/**
 * GET /api/books/cover-proxy?url=<openlibrary_cover_url>
 * Proxies Open Library cover images so the frontend canvas can sample
 * their dominant color palette without CORS tainting.
 */
router.get('/cover-proxy', async (req, res) => {
  const rawUrl = (req.query.url || '').trim();
  if (!rawUrl) {
    return res.status(400).json({ error: 'Missing url query parameter.' });
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return res.status(400).json({ error: 'Invalid cover URL.' });
  }

  if (parsed.protocol !== 'https:' || parsed.hostname !== 'covers.openlibrary.org') {
    return res.status(400).json({ error: 'Only covers.openlibrary.org URLs are allowed.' });
  }

  try {
    const response = await axios.get(parsed.toString(), {
      responseType: 'arraybuffer',
      timeout: 6000,
    });
    const contentType = response.headers['content-type'] || 'image/jpeg';
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(Buffer.from(response.data));
  } catch (err) {
    console.error('Cover proxy error:', err.message);
    res.status(502).json({ error: 'Failed to fetch cover image.' });
  }
});

/**
 * GET /api/books?sort=recency|rating|title
 * Returns all books from PostgreSQL ordered by the selected sort key.
 */
router.get('/', async (req, res, next) => {
  const sortKey = SORT_CLAUSES[req.query.sort] ? req.query.sort : 'recency';
  const orderBy = SORT_CLAUSES[sortKey];

  try {
    const { rows } = await pool.query(
      `SELECT id, title, author, isbn, cover_url, rating,
              TO_CHAR(date_read, 'YYYY-MM-DD') AS date_read,
              summary, notes, created_at, updated_at
       FROM books
       ORDER BY ${orderBy}`
    );
    res.json({ books: rows, sort: sortKey });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/books
 * Creates a new book note entry in PostgreSQL.
 */
router.post('/', async (req, res, next) => {
  const { title, author, isbn, cover_url, rating, date_read, summary, notes } = req.body;

  if (!title?.trim() || !author?.trim()) {
    return res.status(400).json({ error: 'Title and author are required.' });
  }

  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 10) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 10.' });
  }

  const resolvedCover = cover_url?.trim() || buildCoverUrl({ isbn });

  try {
    const { rows } = await pool.query(
      `INSERT INTO books (title, author, isbn, cover_url, rating, date_read, summary, notes)
       VALUES ($1, $2, $3, $4, $5, COALESCE(NULLIF($6, '')::DATE, CURRENT_DATE), $7, $8)
       RETURNING id, title, author, isbn, cover_url, rating,
                 TO_CHAR(date_read, 'YYYY-MM-DD') AS date_read,
                 summary, notes, created_at, updated_at`,
      [
        title.trim(),
        author.trim(),
        isbn?.trim() || null,
        resolvedCover,
        parsedRating,
        date_read || '',
        summary?.trim() || '',
        notes?.trim() || '',
      ]
    );
    res.status(201).json({ book: rows[0] });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/books/:id
 * Updates an existing book note entry.
 */
router.put('/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid book ID.' });
  }

  const { title, author, isbn, cover_url, rating, date_read, summary, notes } = req.body;

  if (!title?.trim() || !author?.trim()) {
    return res.status(400).json({ error: 'Title and author are required.' });
  }

  const parsedRating = Number(rating);
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 10) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 10.' });
  }

  const resolvedCover = cover_url?.trim() || buildCoverUrl({ isbn });

  try {
    const { rows } = await pool.query(
      `UPDATE books
       SET title = $1,
           author = $2,
           isbn = $3,
           cover_url = $4,
           rating = $5,
           date_read = COALESCE(NULLIF($6, '')::DATE, date_read),
           summary = $7,
           notes = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING id, title, author, isbn, cover_url, rating,
                 TO_CHAR(date_read, 'YYYY-MM-DD') AS date_read,
                 summary, notes, created_at, updated_at`,
      [
        title.trim(),
        author.trim(),
        isbn?.trim() || null,
        resolvedCover,
        parsedRating,
        date_read || '',
        summary?.trim() || '',
        notes?.trim() || '',
        id,
      ]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Book not found.' });
    }

    res.json({ book: rows[0] });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/books/:id
 * Deletes a book note entry by ID.
 */
router.delete('/:id', async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid book ID.' });
  }

  try {
    const { rowCount } = await pool.query('DELETE FROM books WHERE id = $1', [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Book not found.' });
    }
    res.json({ deletedId: id });
  } catch (err) {
    next(err);
  }
});

export default router;
