import axios from 'axios';

const api = axios.create({
  baseURL: '/api/books',
  timeout: 10000,
});

/**
 * Fetch all books sorted by recency, rating, or title.
 */
export async function fetchBooks(sort = 'recency') {
  const { data } = await api.get('/', { params: { sort } });
  return data.books;
}

/**
 * Search Open Library via the backend proxy endpoint.
 */
export async function searchOpenLibrary(query) {
  const { data } = await api.get('/search', { params: { q: query } });
  return data.results;
}

/**
 * Create a new book entry.
 */
export async function createBook(payload) {
  const { data } = await api.post('/', payload);
  return data.book;
}

/**
 * Update an existing book entry.
 */
export async function updateBook(id, payload) {
  const { data } = await api.put(`/${id}`, payload);
  return data.book;
}

/**
 * Delete a book entry.
 */
export async function deleteBook(id) {
  const { data } = await api.delete(`/${id}`);
  return data.deletedId;
}
