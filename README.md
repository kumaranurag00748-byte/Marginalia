# Book Notes Capstone

A full-stack book notes and reading log web application inspired by [Derek Sivers' Book Notes](https://sive.rs/book). Built for the Complete Web Development Bootcamp Capstone Project using **React (Vite)**, **Express.js**, **Axios**, **PostgreSQL (Neon)**, and the **Open Library Covers & Search API**.

## Features

- **CRUD Operations**: Add new books, view full reading notes, edit ratings/reviews/dates, and delete entries—persisted in Neon PostgreSQL.
- **Open Library API Integration**:
  - Search books by title/author via `GET /api/books/search?q=...` (using Axios to query Open Library Search API).
  - Automatically resolves and displays book covers via the Open Library Covers API (`https://covers.openlibrary.org/b/isbn/<ISBN>-L.jpg` or cover ID).
- **Sorting**: Sort your reading list by **Recency** (`date_read`), **Rating** (`1–10`), or **Title** (`A–Z`).
- **Editorial UI**: Clean, distraction-free reading layout inspired by `sive.rs/book`.
- **Error Handling**: Server-side validation, database/API error logging, and user-friendly error messages in the UI.

## Project Structure

```text
book-notes-capstone/
├── README.md
├── .gitignore
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── schema.sql
│   ├── index.js
│   ├── db/
│   │   └── pool.js
│   └── routes/
│       └── books.js
└── client/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── booksApi.js
        └── components/
            ├── Header.jsx
            ├── SortBar.jsx
            ├── BookCard.jsx
            ├── BookFormModal.jsx
            └── BookDetailModal.jsx
```

## Database Schema (PostgreSQL / Neon)

The `books` table stores each book's metadata, cover reference, 1–10 rating, date read, short summary, and detailed notes:

| Column       | Type           | Constraints / Default              |
| ------------ | -------------- | ---------------------------------- |
| `id`         | `SERIAL`       | `PRIMARY KEY`                      |
| `title`      | `VARCHAR(255)` | `NOT NULL`                         |
| `author`     | `VARCHAR(255)` | `NOT NULL`                         |
| `isbn`       | `VARCHAR(32)`  | Nullable                           |
| `cover_url`  | `TEXT`         | Nullable                           |
| `rating`     | `SMALLINT`     | `NOT NULL`, `CHECK (1..10)`        |
| `date_read`  | `DATE`         | `NOT NULL DEFAULT CURRENT_DATE`    |
| `summary`    | `TEXT`         | `NOT NULL DEFAULT ''`              |
| `notes`      | `TEXT`         | `NOT NULL DEFAULT ''`              |
| `created_at` | `TIMESTAMPTZ`  | `NOT NULL DEFAULT NOW()`           |
| `updated_at` | `TIMESTAMPTZ`  | `NOT NULL DEFAULT NOW()`           |

## Setup & Running Locally

### 1. Set up Neon PostgreSQL

#### Option A: Using the Neon CLI (Recommended)

1. Install the Neon CLI and deploy your Neon config (pulls `DATABASE_URL` and `DATABASE_URL_UNPOOLED` into `.env.local` in the project root):

   ```bash
   npm i -g neon@latest
   neon deploy
   ```

2. Install dependencies and apply the database schema (`server/schema.sql`) over the direct connection (`DATABASE_URL_UNPOOLED`):

   ```bash
   npm --prefix server install
   npm --prefix client install
   npm run migrate
   ```

#### Option B: Manual setup via Neon Console

1. Create a free project at [neon.tech](https://neon.tech) and copy your connection string.
2. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`.
3. Run `server/schema.sql` in the Neon SQL Editor (or run `npm run migrate` after installing `server/` dependencies).

### 2. Start the Backend (`server/`)

In Terminal 1 from the project root:

```bash
npm --prefix server run dev
```

The Express server runs on `http://localhost:5000` (with `nodemon index.js`) and loads environment variables from root `.env.local` and `server/.env`.

### 3. Start the Frontend (`client/`)

In Terminal 2 from the project root:

```bash
npm --prefix client run dev
```

The Vite React app runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`. Open `http://localhost:5173` in your browser.

### 4. Production Build

From the project root:

```bash
npm run build
```

## API Endpoints

| Method   | Endpoint                     | Description                                          |
| -------- | ---------------------------- | ---------------------------------------------------- |
| `GET`    | `/api/health`                | Health check                                         |
| `GET`    | `/api/books?sort=recency`    | List all books (`sort`: `recency`, `rating`, `title`)|
| `GET`    | `/api/books/search?q=query`  | Search Open Library API via Axios for title/ISBN/cover|
| `POST`   | `/api/books`                 | Create a new book entry                              |
| `PUT`    | `/api/books/:id`             | Update an existing book entry                        |
| `DELETE` | `/api/books/:id`             | Delete a book entry                                  |
