import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const reply = (content, model) => new Response(JSON.stringify({ model, choices: [{ message: { content }, finish_reason: 'stop' }] }));
const failure = (status, headers) => new Response('{"error":"secret account detail"}', { status, headers });
/** A model that keeps us waiting until we hang up. */
const silence = ({ signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
const messages = [{ role: 'user', content: 'hi' }];

const GROQ = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const OPENROUTER = ['google/gemma-4-31b-it:free', 'openrouter/free'];
const NVIDIA = ['nvidia/nemotron-3.5-super-vl-120b-a12b', 'nvidia/nemotron-3.5-lightning-30b-a3b'];

let calls;
let answers; // model → function returning a Response
let rotateFreeProviders;
let formatModelLabel;

beforeEach(async () => {
  calls = [];
  answers = {};
  vi.resetModules(); // forget which providers were resting
  vi.stubEnv('GROQ_API_KEY', 'g');
  vi.stubEnv('OPENROUTER_API_KEY', 'o');
  vi.stubEnv('NVIDIA_API_KEY', 'n');
  vi.stubGlobal('fetch', async (url, init) => {
    const body = JSON.parse(init.body);
    const model = body.model || url.match(/models\/([^:]+)/)[1];
    calls.push({ url, model, body, headers: init.headers, signal: init.signal });
    return answers[model]?.(init) ?? reply('fine', model);
  });
  ({ rotateFreeProviders, formatModelLabel } = await import('../lib/free-providers.mjs'));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('rotateFreeProviders', () => {
  it('starts each lane on a different provider', async () => {
    const used = [];
    for (const role of ['primary', 'secondary', 'tertiary']) {
      used.push((await rotateFreeProviders(messages, { role, avoid: used })).provider);
    }
    expect(new Set(used).size).toBe(3);
  });

  it('tries the same provider\'s next model when one was retired or is rate limited', async () => {
    answers['openai/gpt-oss-120b'] = () => failure(429, { 'retry-after': '7' });
    const result = await rotateFreeProviders(messages);
    expect(result).toMatchObject({ ok: true, provider: 'groq', model: 'openai/gpt-oss-20b' });
  });

  it('moves straight on when the key is the problem', async () => {
    answers['openai/gpt-oss-120b'] = () => failure(401);
    const result = await rotateFreeProviders(messages);
    expect(result.provider).toBe('openrouter');
    expect(calls.map(c => c.model)).not.toContain('openai/gpt-oss-20b');
  });

  it('tries a provider that just failed last, not never', async () => {
    answers['openai/gpt-oss-120b'] = () => failure(401);
    await rotateFreeProviders(messages);
    calls = [];
    await rotateFreeProviders(messages);
    expect(calls[0].model).not.toMatch(/gpt-oss/);

    vi.stubEnv('OPENROUTER_API_KEY', '');
    vi.stubEnv('NVIDIA_API_KEY', '');
    answers = {};
    expect(await rotateFreeProviders(messages)).toMatchObject({ ok: true, provider: 'groq' });
  });

  it('treats an empty reply as a failure', async () => {
    answers['openai/gpt-oss-120b'] = () => reply('', 'openai/gpt-oss-120b');
    expect((await rotateFreeProviders(messages)).provider).toBe('openrouter');
  });

  it('leaves room for hidden reasoning in short requests', async () => {
    await rotateFreeProviders(messages, { maxTokens: 150 });
    expect(calls[0].body.max_tokens).toBeGreaterThanOrEqual(1024);
  });

  it('turns hidden thinking down, but asks nothing special of a model the owner chose', async () => {
    await rotateFreeProviders(messages);
    expect(calls[0].body.reasoning_effort).toBe('low');
    vi.stubEnv('GROQ_MODEL', 'my-model');
    await rotateFreeProviders(messages);
    expect(calls[1].body).toEqual({ model: 'my-model', max_tokens: 1200, messages });
  });

  it('asks the next provider as well when one is slow, and then hangs up on the slow one', async () => {
    vi.useFakeTimers();
    answers[GROQ[0]] = silence;
    const asking = rotateFreeProviders(messages);
    await vi.advanceTimersByTimeAsync(9_900);
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(200);
    expect(await asking).toMatchObject({ ok: true, provider: 'openrouter', attempts: [{ provider: 'groq', reason: 'no answer in 10s' }] });
    expect(calls[0].signal.aborted).toBe(true);

    calls = [];
    await rotateFreeProviders(messages);
    expect(calls[0].model).not.toBe(GROQ[0]); // asked last for a while
  });

  // At 25 s the third provider has just been asked; at 40 s there is nobody left to ask.
  it.each([25_000, 40_000])('takes the slow one\'s answer when that is the first to arrive, after %i ms', async ms => {
    vi.useFakeTimers();
    answers[GROQ[0]] = () => new Promise(resolve => { setTimeout(resolve, ms, reply('worth the wait', GROQ[0])); });
    for (const m of [...OPENROUTER, ...NVIDIA]) answers[m] = silence;
    const asking = rotateFreeProviders(messages);
    await vi.advanceTimersByTimeAsync(ms + 100);
    expect(await asking).toMatchObject({ ok: true, provider: 'groq', text: 'worth the wait' });
  });

  it('stops when the reader leaves, without holding that against the provider', async () => {
    const reader = new AbortController();
    answers[GROQ[0]] = silence;
    const asking = rotateFreeProviders(messages, { signal: reader.signal });
    reader.abort();
    expect((await asking).ok).toBe(false);
    expect(calls).toHaveLength(1);

    answers = {};
    expect((await rotateFreeProviders(messages)).provider).toBe('groq');
  });

  it.each(['constructor', '__proto__', 42])('falls back to the usual order for the role %s', async role => {
    expect(await rotateFreeProviders(messages, { role })).toMatchObject({ ok: true, provider: 'groq' });
  });

  it('reports the model that actually answered', async () => {
    answers[OPENROUTER[0]] = () => failure(404);
    answers['openrouter/free'] = () => reply('fine', 'someone/else:free');
    const result = await rotateFreeProviders(messages, { avoid: ['groq', 'nvidia'] });
    expect(result.model).toBe('someone/else:free');
  });

  it('keeps the Gemini key out of the address and reads its token counts', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'top-secret');
    answers['gemini-3.6-flash'] = () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'fine' }] } }], usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2 },
    }));
    const result = await rotateFreeProviders(messages, { role: 'secondary' });
    expect(result).toMatchObject({ provider: 'gemini', usage: { prompt_tokens: 5, completion_tokens: 2 } });
    expect(calls[0].url).not.toContain('top-secret');
  });

  it('gives a plain reason per provider when all fail', async () => {
    for (const m of GROQ) answers[m] = () => failure(413);
    for (const m of OPENROUTER) answers[m] = () => failure(402);
    for (const m of NVIDIA) answers[m] = () => failure(410);
    const { ok, attempts } = await rotateFreeProviders(messages);
    expect(ok).toBe(false);
    const reasons = Object.fromEntries(attempts.map(a => [a.provider, a.reason]));
    expect(reasons).toMatchObject({ groq: 'request too long for its free tier', openrouter: 'needs billing set up', nvidia: 'model retired', mistral: 'no key' });
  });
});

describe('formatModelLabel', () => {
  it.each([
    ['groq', 'openai/gpt-oss-120b', 'groq/openai/gpt-oss-120b'],
    ['nvidia', 'nvidia/nemotron', 'nvidia/nemotron'],
    ['nvidia', 'private/nvidia/nemotron', 'nvidia/nemotron'],
  ])('%s + %s', (provider, model, label) => expect(formatModelLabel(provider, model)).toBe(label));
});
