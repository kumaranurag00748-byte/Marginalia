import express from 'express';
import cors from 'cors';
import './config/env.js';
import booksRouter from './routes/books.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for local Vite dev or configured origins (Vercel serves both on one domain)
app.use(
  cors({
    origin: process.env.CLIENT_URL || true,
  })
);
app.use(express.json());

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Book CRUD & Open Library search routes
app.use('/api/books', booksRouter);

// Centralized error handler so users get clean, actionable messages
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);

  if (
    !process.env.DATABASE_URL ||
    err.code === '28P01' ||
    err.code === 'ENOTFOUND' ||
    err.code === 'ECONNREFUSED' ||
    err.message?.includes('DATABASE_URL')
  ) {
    return res.status(503).json({
      error: 'Database connection failed. Please check your Neon DATABASE_URL environment variable.',
    });
  }

  res.status(500).json({
    error: 'Something went wrong on the server. Please try again.',
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Book Notes API server running on http://localhost:${PORT}`);
  });
}

export default app;
