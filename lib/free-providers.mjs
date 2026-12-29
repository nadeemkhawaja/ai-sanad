// Free-tier rotation: asks the configured providers in turn until one answers.
// One that fails is followed by the next at once. One that is slow is given
// company: the next is asked as well, and the first answer wins.
// Keys stay on the server (.env, or Vercel env vars). A provider without a key
// is skipped.
//
// Env vars, all optional:
//   GROQ_API_KEY, OPENROUTER_API_KEY, GEMINI_API_KEY, MISTRAL_API_KEY, NVIDIA_API_KEY
//   GROQ_MODEL, OPENROUTER_MODEL, … to use one specific model instead of the list below

// Free models are retired often, so each provider has a second one to fall back
// on. Tried with a real layer prompt on 2026-12-28: Groq's, NVIDIA's and
// openrouter/free answered. Gemma on OpenRouter was busy every time, and the
// keys at hand for Gemini and Mistral were refused.
//
// Most of these models think before they answer, and that counts against
// max_tokens: with a real layer prompt, NVIDIA's and OpenRouter's thought for
// 20 to 45 seconds and then had no room left for a single word. `options` turns
// that down. It is sent only to the models listed here, because a model chosen
// with GROQ_MODEL and the like may reject it.
const PROVIDERS = {
  groq: {
    key: 'GROQ_API_KEY',
    model: 'GROQ_MODEL',
    url: 'https://api.groq.com/openai/v1/chat/completions',
    // Rate limits are per model, so the second also doubles the allowance.
    models: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'],
    options: { reasoning_effort: 'low' },
  },
  openrouter: {
    key: 'OPENROUTER_API_KEY',
    model: 'OPENROUTER_MODEL',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    // "openrouter/free" picks any free model that is up, so it outlives them all.
    // Gemma comes first because that pick is often one NVIDIA serves as well.
    models: ['google/gemma-4-31b-it:free', 'openrouter/free'],
    options: { reasoning: { effort: 'none' } },
    headers: { 'HTTP-Referer': 'https://ai-sanad.vercel.app', 'X-Title': 'AI-Sanad' },
  },
  nvidia: {
    key: 'NVIDIA_API_KEY',
    model: 'NVIDIA_MODEL',
    url: 'https://integrate.api.nvidia.com/v1/chat/completions',
    models: ['nvidia/nemotron-3.5-super-vl-120b-a12b', 'nvidia/nemotron-3.5-lightning-30b-a3b'],
    options: { chat_template_kwargs: { enable_thinking: false } },
  },
  mistral: {
    key: 'MISTRAL_API_KEY',
    model: 'MISTRAL_MODEL',
    url: 'https://api.mistral.ai/v1/chat/completions',
    models: ['mistral-small-latest'],
  },
  gemini: {
    key: 'GEMINI_API_KEY',
    model: 'GEMINI_MODEL',
    models: ['gemini-3.6-flash', 'gemini-flash-latest'],
  },
};

// A different order per lane, so the three lanes land on different models and
// the layers don't simply agree with themselves.
const ORDERS = {
  primary: ['groq', 'openrouter', 'nvidia', 'mistral', 'gemini'],
  secondary: ['gemini', 'mistral', 'nvidia', 'openrouter', 'groq'],
  tertiary: ['nvidia', 'gemini', 'groq', 'mistral', 'openrouter'],
};

const MIN_TOKENS = 1024;      // some models think whatever they are told
const THINKING_ROOM = 4096;   // on top for Gemini, which thinks by default and allows 65,536
const PATIENCE_MS = 10_000;   // then the next provider is asked as well
const TOTAL_MS = 110_000;     // well within the 300 s Vercel gives a function

const MINUTE = 60_000;
const resting = new Map(); // provider → time until which it is tried last
const rest = (name, ms) => resting.set(name, Math.max(resting.get(name) || 0, Date.now() + ms));

/** Names of the providers that have a key. */
export const configuredProviders = () =>
  Object.keys(PROVIDERS).filter(name => process.env[PROVIDERS[name].key]);

function openAiRequest(provider, key, model, messages, maxTokens) {
  return [provider.url, {
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, ...provider.headers },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages, ...(provider.models.includes(model) && provider.options) }),
  }];
}

function geminiRequest(key, model, messages, maxTokens) {
  // Gemini has no "system" role here, so that text leads the first turn.
  const system = messages.find(m => m.role === 'system')?.content;
  const contents = messages.filter(m => m.role !== 'system').map((m, i) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: i === 0 && system ? `${system}\n\n${m.content}` : m.content }],
  }));
  return [`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents, generationConfig: { maxOutputTokens: maxTokens + THINKING_ROOM } }),
  }];
}

function readGemini(json) {
  const { promptTokenCount, candidatesTokenCount } = json.usageMetadata || {};
  const candidate = json.candidates?.[0];
  return {
    text: candidate?.content?.parts?.map(p => p.text || '').join(''),
    model: json.modelVersion,
    usage: promptTokenCount && { prompt_tokens: promptTokenCount, completion_tokens: candidatesTokenCount },
    cutShort: candidate?.finishReason === 'MAX_TOKENS',
  };
}

function readOpenAi(json) {
  const choice = json.choices?.[0];
  return {
    text: choice?.message?.content,
    model: json.model,
    usage: json.usage,
    cutShort: choice?.finish_reason === 'length',
  };
}

/** One request to one model. Resolves to { text, … } or { status, reason, … }. */
async function ask(name, model, messages, maxTokens, signal) {
  const provider = PROVIDERS[name];
  const key = process.env[provider.key];
  const [url, init] = provider.url
    ? openAiRequest(provider, key, model, messages, maxTokens)
    : geminiRequest(key, model, messages, maxTokens);
  try {
    const res = await fetch(url, { method: 'POST', signal, ...init });
    if (!res.ok) {
      return {
        status: res.status,
        reason: reasonFor(res.status),
        retryAfter: Number(res.headers.get('retry-after')) || undefined,
        body: (await res.text().catch(() => '')).slice(0, 500),
      };
    }
    const json = await res.json();
    const reply = provider.url ? readOpenAi(json) : readGemini(json);
    return reply.text?.trim() ? reply : { status: 200, reason: reply.cutShort ? 'used up its answer on thinking' : 'empty reply' };
  } catch (err) {
    return err.name === 'TimeoutError'
      ? { status: 408, reason: 'timed out' }
      : { status: 0, reason: 'unreachable', body: err.cause?.code || err.message };
  }
}

function reasonFor(status) {
  if (status === 401 || status === 403) return 'key rejected';
  if (status === 402) return 'needs billing set up';
  if (status === 404 || status === 410) return 'model retired';
  if (status === 413) return 'request too long for its free tier';
  if (status === 429) return 'rate limited';
  return `error ${status}`;
}

/** How long to put a provider last after this failure. */
function restFor({ status, retryAfter }) {
  if ([401, 402, 403, 404, 410].includes(status)) return 10 * MINUTE;
  if (status === 429) return Math.min(retryAfter || 30, 600) * 1000;
  if (status === 413) return 0; // the next request may be shorter
  return MINUTE;
}

/** The first reply among these, or null once all of them have failed. */
const firstReply = asked =>
  Promise.any(asked.map(async a => (await a) ?? Promise.reject(new Error('failed')))).catch(() => null);

/**
 * Ask the free providers until one answers.
 * @param {Array<{role: string, content: string}>} messages
 * @param {object} [options]
 * @param {number} [options.maxTokens]
 * @param {'primary'|'secondary'|'tertiary'} [options.role] - which lane's order to use
 * @param {string[]} [options.avoid] - providers other lanes already used; tried after the rest
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{ attempts: Array<{provider: string, model?: string, status?: number, reason: string}> }
 *   & ({ok: false} | {ok: true, provider: string, model: string, text: string, usage?: object, cutShort: boolean})>}
 *   `attempts` lists what went wrong on the way, also when there is an answer
 */
export async function rotateFreeProviders(messages, { maxTokens = 1200, role = 'primary', avoid = [], signal } = {}) {
  const now = Date.now();
  const lateness = name => (resting.get(name) > now ? 2 : 0) + (avoid.includes(name) ? 1 : 0);
  const order = [...ORDERS[Object.hasOwn(ORDERS, role) ? role : 'primary']].sort((a, b) => lateness(a) - lateness(b));
  const attempts = [];
  const answered = new AbortController(); // stops the others once there is an answer
  const gone = signal ? AbortSignal.any([answered.signal, signal]) : answered.signal;
  const limit = AbortSignal.any([gone, AbortSignal.timeout(TOTAL_MS)]);

  /** Ask one provider, and its second model if that can help. Null when it fails. */
  async function tryProvider(name) {
    const provider = PROVIDERS[name];
    const chosen = process.env[provider.model];
    const startedAt = Date.now();
    let result;
    for (const model of chosen ? [chosen] : provider.models) {
      result = await ask(name, model, messages, Math.max(maxTokens, MIN_TOKENS), limit);
      if (result.text) {
        if (Date.now() - startedAt < PATIENCE_MS) resting.delete(name);
        return { provider: name, ...result, model: result.model || model };
      }
      if (gone.aborted) return null; // stopped by us, which says nothing about it
      attempts.push({ provider: name, model, ...result });
      // Only these are about the model rather than the account or the request.
      if (![404, 410, 429].includes(result.status)) break;
    }
    rest(name, restFor(result));
    return null;
  }

  const asked = [];
  let reply = null;
  for (const name of order) {
    if (limit.aborted) break;
    if (!process.env[PROVIDERS[name].key]) { attempts.push({ provider: name, reason: 'no key' }); continue; }

    const current = tryProvider(name);
    asked.push(current);
    let timer;
    const patience = new Promise(resolve => { timer = setTimeout(resolve, PATIENCE_MS, 'slow'); });
    reply = await Promise.race([current, firstReply(asked), patience]);
    clearTimeout(timer);
    if (reply === 'slow') {
      reply = null;
      attempts.push({ provider: name, status: 408, reason: `no answer in ${PATIENCE_MS / 1000}s` });
      rest(name, 5 * MINUTE);
    }
    if (reply) break;
  }
  reply ??= await firstReply(asked);
  answered.abort();
  return reply ? { ok: true, ...reply, attempts } : { ok: false, attempts };
}

/**
 * "provider/model" for display, without repeating a vendor prefix the model id
 * already carries. NVIDIA reports some models under an internal "private/" path.
 */
export function formatModelLabel(provider, model) {
  const id = model.replace(/^private\//, '');
  return id.startsWith(`${provider}/`) ? id : `${provider}/${id}`;
}
