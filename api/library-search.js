// Vercel function: GET /api/library/search (rewritten to here by vercel.json)
import path from 'node:path';
import { librarySearch, only } from '../lib/handlers.mjs';

export default only('GET', librarySearch(path.join(process.cwd(), 'data', 'library')));
