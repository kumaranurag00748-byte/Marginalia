-- PostgreSQL schema for Book Notes Capstone (Neon)
-- Run this in the Neon SQL Editor or via psql to initialize your database.

CREATE TABLE IF NOT EXISTS books (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(255) NOT NULL,
  author      VARCHAR(255) NOT NULL,
  isbn        VARCHAR(32),
  cover_url   TEXT,
  rating      SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 10),
  date_read   DATE NOT NULL DEFAULT CURRENT_DATE,
  summary     TEXT NOT NULL DEFAULT '',
  notes       TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes to support sorting by rating, recency (date_read), and title
CREATE INDEX IF NOT EXISTS idx_books_rating ON books (rating DESC);
CREATE INDEX IF NOT EXISTS idx_books_date_read ON books (date_read DESC);
CREATE INDEX IF NOT EXISTS idx_books_title ON books (title ASC);
