// The API's request handlers. server/app.js (Express) and api/*.js (Vercel)
// both use these, so the two can't drift apart.
import multer from 'multer';
import { DocumentError, extractText, MAX_FILE_BYTES } from './documents.mjs';
import { configuredProviders, formatModelLabel, rotateFreeProviders } from './free-providers.mjs';
import { chatEndpoint, hostKind, isCrossSite } from './guards.mjs';
import { createLibrary } from './library-search.mjs';
import { queryTerms } from './search.mjs';
import { addTopic, readTopics } from './topics.mjs';

const LOCAL_TIMEOUT_MS = 280_000; // a large model on a CPU is slow

const text = value => (typeof value === 'string' ? value : '');
const count = (value, fallback, max) => Math.min(Math.max(Math.trunc(Number(value)) || fallback, 1), max);

/** Aborts when the browser gives up on a request, so the model stops too. */
function goneSignal(res) {
  const gone = new AbortController();
  res.on('close', () => { if (!res.writableFinished) gone.abort(); });
  return gone.signal;
}

/** Refuse changes requested by a page on another site. Express middleware. */
export function sameOriginOnly(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || !isCrossSite(req.headers)) return next();
  res.status(403).json({ error: 'Requests from other sites are not allowed.' });
}

/** Turn anything thrown into { error }, without leaking paths or stack traces. */
export function sendError(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413
    : err instanceof multer.MulterError ? 400
    : err.statusCode || err.status || 500;
  if (status >= 500) console.error(`${req.method} ${req.url} failed:`, err);
  const message = err.code === 'LIMIT_FILE_SIZE' ? `That file is over the ${MAX_FILE_BYTES / 1024 / 1024} MB limit.`
    : err instanceof DocumentError ? err.message
    : status === 413 ? 'That request is too large.'
    : status < 500 ? 'The request could not be read.'
    : 'Something went wrong on the server.';
  res.status(status).json({ error: message });
}

/** Wrap a handler for Vercel, which has neither routes nor middleware. */
export const only = (method, handler) => (req, res) => {
  if (req.method !== method) return res.status(405).json({ error: 'Method not allowed' });
  return sameOriginOnly(req, res, async () => {
    try { await handler(req, res); } catch (err) { sendError(err, req, res, () => res.end()); }
  });
};

/**
 * The chat URL of a model server the reader runs. On this machine only private
 * addresses are allowed; in the cloud only public ones, because "localhost"
 * there is the cloud provider's own machine.
 * @throws {RangeError} with a message for the reader
 */
function localEndpoint(address, inCloud) {
  if (!address) throw new RangeError('No local model address is set. This is a cloud deployment, so it needs one that is reachable from the internet.');
  let url;
  try { url = chatEndpoint(address); } catch { throw new RangeError('That local model address is not valid.'); }
  if (hostKind(url.hostname) === (inCloud ? 'public' : 'private')) return url;
  throw new RangeError(inCloud
    ? 'This is a cloud deployment and cannot reach your own network. Use an address on the internet, or run AI-Sanad on your computer.'
    : 'The local model address must be on this machine or your private network.');
}

/** Which models this server can use, so the interface doesn't have to guess. */
export const getStatus = ({ inCloud = false } = {}) => (req, res) => {
  let localModel = null;
  if (process.env.LOCAL_LLM_BASE_URL) {
    try {
      localEndpoint(process.env.LOCAL_LLM_BASE_URL, inCloud);
      localModel = process.env.LOCAL_LLM_MODEL || 'llama3.2';
    } catch (err) {
      console.warn(`LOCAL_LLM_BASE_URL is not used: ${err.message}`);
    }
  }
  res.json({ localModel, freeProviders: configuredProviders() });
};

export async function freeChat(req, res) {
  const { messages, max_tokens, system, role, avoid } = req.body || {};
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'Missing messages' });

  const result = await rotateFreeProviders(
    system ? [{ role: 'system', content: system }, ...messages] : messages,
    { maxTokens: count(max_tokens, 1200, 8000), role, avoid: Array.isArray(avoid) ? avoid : [], signal: goneSignal(res) },
  );
  const tried = result.attempts.filter(a => a.status !== undefined);
  const reasons = [...new Map(tried.map(a => [a.provider, a.reason]))].map(([name, why]) => `${name}: ${why}`).join('; ');
  if (result.ok) {
    // The owner's only sign of a bad key, or of a provider that slows everything down.
    if (reasons) console.warn(`Free tier: ${result.provider} answered (${reasons})`);
    return res.json({
      choices: [{ message: { content: result.text }, finish_reason: result.cutShort ? 'length' : 'stop' }],
      model: formatModelLabel(result.provider, result.model),
      provider: result.provider,
      usage: result.usage,
    });
  }

  if (!tried.length) {
    return res.status(503).json({ error: 'No free-tier provider is set up. Add at least one key, such as GROQ_API_KEY, to the server\'s environment (see .env.example).' });
  }
  // The full replies go to the log only: they can name accounts and limits.
  console.error('No free provider answered:', JSON.stringify(tried));
  const waits = tried.filter(a => a.status === 429).map(a => a.retryAfter || 10);
  if (waits.length) res.setHeader('Retry-After', String(Math.min(...waits)));
  return res.status(waits.length ? 429 : 502).json({
    error: `No free-tier model could answer (${reasons}).`,
  });
}

/** Forward a chat to a model server the reader runs: Ollama, LM Studio, vLLM. */
export const localChat = ({ inCloud = false } = {}) => async (req, res) => {
  const { baseUrl, model, max_tokens, messages } = req.body || {};
  if (!Array.isArray(messages) || !messages.length) return res.status(400).json({ error: 'Missing messages' });

  let url;
  try {
    url = localEndpoint(text(baseUrl) || process.env.LOCAL_LLM_BASE_URL || (inCloud ? '' : 'http://localhost:11434'), inCloud);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  let upstream;
  let body;
  try {
    upstream = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.any([goneSignal(res), AbortSignal.timeout(LOCAL_TIMEOUT_MS)]),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: text(model) || process.env.LOCAL_LLM_MODEL || 'llama3.2',
        max_tokens: count(max_tokens, 1200, 8000),
        messages,
      }),
    });
    body = await upstream.text();
  } catch (err) {
    const why = err.name === 'TimeoutError' ? 'it took too long to answer' : err.cause?.code || err.message;
    return res.status(502).json({ error: `Cannot reach the local model at ${url.host} (${why}).` });
  }

  let reply;
  try { reply = JSON.parse(body); } catch { /* not a model server */ }
  if (upstream.ok && reply?.choices) return res.json(reply);
  const detail = reply?.error?.message || reply?.error || reply?.message || 'not a chat reply';
  return res.status(upstream.ok ? 502 : upstream.status).json({
    error: `The local model at ${url.host} answered ${upstream.status}: ${String(detail).slice(0, 300)}`,
  });
};

/** Verses and hadith for a question, from the JSON files in `dir`. */
export function librarySearch(dir) {
  let library;
  const load = () => (library ??= createLibrary(dir));
  const handler = (req, res) => {
    const { size, search } = load();
    const results = search(text(req.query.q).slice(0, 1000), text(req.query.position).slice(0, 2000), count(req.query.limit, 8, 20));
    res.json({ count: size, results });
  };
  handler.load = load;
  return handler;
}

export const listDocuments = store => (req, res) => {
  const { q, position, budget, skip } = req.query;
  const terms = queryTerms(text(q).slice(0, 1000), text(position).slice(0, 2000));
  res.json({
    files: store.names(),
    passages: terms.size ? store.select(terms, count(budget, 6000, 20_000), [skip].flat().filter(Boolean)) : [],
  });
};

/** Parses the form field "file" into req.file, in memory. */
export const receiveFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
  defParamCharset: 'utf8', // browsers send file names as UTF-8
}).single('file');

/** Extract an upload's text and, when there is a `store`, keep a copy in it. */
export const uploadDocument = store => async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const content = await extractText(req.file.originalname, req.file.buffer);
  const saved = store?.save(req.file.originalname, content);
  res.json({ text: content, stored: Boolean(saved), name: saved?.name, receipt: saved?.receipt });
};

export const removeDocument = store => (req, res) => {
  if (store.remove(req.params.receipt)) return res.json({ success: true });
  res.status(404).json({ error: 'That upload is no longer tracked, so its file was left in place.' });
};

export const listTopics = file => (req, res) => {
  try {
    res.json(readTopics(file));
  } catch (err) {
    console.error(`Could not read ${file}:`, err.message);
    res.json({});
  }
};

export const saveTopic = file => (req, res) => {
  const topic = addTopic(file, req.body?.subId, req.body?.topic);
  if (!topic) return res.status(400).json({ error: 'That is not a valid topic.' });
  res.json({ success: true, topic });
};
