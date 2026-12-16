import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvLocal = path.resolve(__dirname, '../../.env.local');
const serverEnv = path.resolve(__dirname, '../.env');

// Load root .env.local (populated by `neon deploy`) and server/.env
dotenv.config({ path: rootEnvLocal });
dotenv.config({ path: serverEnv });
