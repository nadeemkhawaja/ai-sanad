// Vercel function: GET /api/uploads. Serves the documents that were in
// data/uploads at deploy time; uploads made on the site are not kept.
import path from 'node:path';
import { listDocuments, only } from '../lib/handlers.mjs';
import { createUploadStore } from '../lib/uploads.mjs';

export default only('GET', listDocuments(createUploadStore(path.join(process.cwd(), 'data', 'uploads'))));
