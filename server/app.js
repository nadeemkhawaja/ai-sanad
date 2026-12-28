import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import {
  freeChat, getStatus, librarySearch, listDocuments, listTopics, localChat,
  receiveFile, removeDocument, sameOriginOnly, saveTopic, sendError, uploadDocument,
} from '../lib/handlers.mjs';
import { createUploadStore } from '../lib/uploads.mjs';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(rootDir, '.env'), quiet: true });

// Uploaded documents and generated topics. Set SANAD_STATE_DIR to keep them
// outside the project folder; the tests do, so they never touch real data.
const stateDir = process.env.SANAD_STATE_DIR || path.join(rootDir, 'data');

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => { res.setHeader('X-Content-Type-Options', 'nosniff'); next(); });
// No CORS headers: the interface is served from this same origin (Vite proxies
// /api in development), and nothing else has any business calling the API.
app.use('/api', sameOriginOnly);
app.use(express.json({ limit: '1mb' }));

// ── Models ─────────────────────────────────────────────────
app.get('/api/status', getStatus());
app.post('/api/free-chat', freeChat);
app.post('/api/local', localChat());

// ── Sources ────────────────────────────────────────────────
const searchHandler = librarySearch(path.join(rootDir, 'data', 'library'));
app.get('/api/library/search', searchHandler);
export const loadLibrary = searchHandler.load;

const documents = createUploadStore(path.join(stateDir, 'uploads'));
app.get('/api/uploads', listDocuments(documents));
app.post('/api/upload', receiveFile, uploadDocument(documents));
app.delete('/api/uploads/:receipt', removeDocument(documents));

// ── Generated topics ───────────────────────────────────────
const topicsFile = path.join(stateDir, 'topics.json');
app.get('/api/dynamic-topics', listTopics(topicsFile));
app.post('/api/dynamic-topics', saveTopic(topicsFile));

app.use('/api', (req, res) => res.status(404).json({ error: 'No such endpoint' }));

// ── Interface ──────────────────────────────────────────────
app.use(express.static(path.join(rootDir, 'dist')));
app.get('/', (req, res) => {
  res.status(503).type('text').send('The interface has not been built yet. Run "npm run build" and reload, or use "npm run dev".');
});

app.use(sendError);

export default app;
