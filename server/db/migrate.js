import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import '../config/env.js';

const { Client } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '../schema.sql');

// Per Neon best practices, run schema migrations over the direct (unpooled) connection
const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.error('Missing DATABASE_URL_UNPOOLED or DATABASE_URL in environment.');
  process.exit(1);
}

const sql = fs.readFileSync(schemaPath, 'utf8');
const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

try {
  await client.connect();
  await client.query(sql);
  console.log('Schema applied successfully from server/schema.sql.');
} finally {
  await client.end();
}
