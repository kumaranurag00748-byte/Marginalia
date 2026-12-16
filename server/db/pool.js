import pg from 'pg';
import '../config/env.js';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.warn(
    'WARNING: DATABASE_URL is not set in .env. Database queries will fail until a Neon PostgreSQL connection string is configured.'
  );
}

// Neon PostgreSQL requires SSL in production/cloud environments
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

export default pool;
