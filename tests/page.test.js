// @vitest-environment jsdom
//
// The real index.html and src/main.js, with stand-ins for the server and the
// models. Buttons are clicked rather than functions called, so that a handler
// the page cannot reach fails here and not in front of a reader.
import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const page = fs.readFileSync(path.resolve(import.meta.dirname, '../index.html'), 'utf8');
const $ = id => document.getElementById(id);
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers });

const VERSE = { ref: 'Quran 2:256', text: 'There is no compulsion in religion.' };
const ATTACK = '<img src=x onerror=alert(1)>';

/** What a model would answer to each prompt. */
const ANSWERS = [
  ['L0', /logic expert/, '{"fallacies":[{"type":"False Dichotomy","description":"Only two answers.","reframe":"Ask how far."}]}'],
  ['L1', /Layer 1 — /, 'CONTEXT TEXT'],
  ['L2', /Layer 2 — /, 'ARGUMENT TEXT'],
  ['L3', /Layer 3 — /, 'COUNTER TEXT'],
  ['L4', /Layer 4 — /, 'CRITIQUE TEXT'],
  ['L5', /Layer 5 — /, 'VERDICT TEXT'],
  ['socratic', /Socratic questions/, '1. **Why** this verse?\n2. Is it general?'],
  ['score', /debate judge/, '{"strength":82,"evidence":"78/100","logic":75,"persuasion":71,"overall":77,"verdict":"Clear.","recommendation":"Quote gradings."}'],
  ['coach', /debate coach/, '**Key Strength** Clear.'],
  ['arena judge', /^Impartial judge/, '{"winner":"Opponent","winner_reason":"Better evidence","scholar_score":70,"opp_score":81,"verdict":"Close."}'],
  ['arena', /Arguing: "/, 'ARENA TURN'],
  ['live judge', /^Judge this live debate/, '{"winner":"Human","winner_reason":"Better evidence","human_score":80,"ai_score":70,"verdict":"Fair."}'],
  ['live', /AI debate host|debate opponent/, 'LIVE TURN'],
];

const ownNames = new Set(Object.keys(globalThis)); // before main.js adds its own
let calls; // every model call: { kind, prompt, url, role }

/** Open the page. `answer(kind, prompt)` may return other text, or a Response. */
async function open({ answer = () => undefined, search = '', topics = {} } = {}) {
  calls = [];
  vi.resetModules();
  history.replaceState(null, '', `/${search}`);
  document.body.innerHTML = page.slice(page.indexOf('<body>') + 6, page.indexOf('</body>'));

  globalThis.fetch = vi.fn(async (url, { method = 'GET', body } = {}) => {
    if (url === '/api/status') return json({ localModel: 'model-a', freeProviders: ['gemini', 'nvidia'] });
    if (url.startsWith('/api/dynamic-topics')) return json(topics);
    if (url.startsWith('/api/library/search')) return json({ results: [VERSE] });
    if (url.startsWith('/api/uploads')) return json({ files: ['kept.md'], passages: [{ name: '1766900000000-1-kept.md', text: 'A kept note.' }] });
    if (method !== 'POST' || !['/api/local', '/api/free-chat'].includes(url)) throw new Error(`Unexpected request: ${method} ${url}`);
    const { role = 'primary', messages: [{ content: prompt }] } = JSON.parse(body);
    const [kind, , text] = ANSWERS.find(([, pattern]) => pattern.test(prompt));
    calls.push({ kind, prompt, url, role });
    const reply = answer(kind, prompt) ?? text;
    if (typeof reply !== 'string') return reply;
    const [model, provider] = { primary: ['model-a'], secondary: ['model-b', 'gemini'], tertiary: ['model-c', 'nvidia'] }[role];
    return json({ model, provider, choices: [{ message: { content: reply }, finish_reason: 'stop' }], usage: { prompt_tokens: 100, completion_tokens: 20 } });
  });

  await import('../src/main.js');
  // onclick attributes run in the page's own window, which in Vitest is not the
  // global object. Hand over what main.js exposed, and nothing else.
  for (const name of Object.keys(globalThis)) if (!ownNames.has(name)) jsdom.window[name] = globalThis[name];
  await vi.waitFor(() => expect($('masthead-models').textContent).toContain('model-a'));
}

/** The functions called by on… attributes on the page as it is now. */
const handlerNames = () => new Set([...document.querySelectorAll('*')].flatMap(el => [...el.attributes])
  .filter(a => a.name.startsWith('on')).flatMap(a => [...a.value.matchAll(/(?<![.\w])([a-zA-Z]+)\(/g)].map(m => m[1])).filter(name => name !== 'if'));

function chooseTopic() {
  document.querySelector('.topic-card').click();
  $('sel-pos').selectedIndex = 1;
}

const finished = () => vi.waitFor(() => expect($('press-btn').disabled).toBe(false), { timeout: 3000 });
async function run() {
  $('press-btn').click();
  await finished();
}
const layer = n => document.querySelectorAll('#pipeline .article')[n - 1];
const asked = kind => calls.find(c => c.kind === kind);
const archive = () => JSON.parse(localStorage.getItem('am_archive')) || [];

beforeEach(() => {
  localStorage.clear();
  sessionStorage.setItem('topic_generated', 'true'); // no background topic unless a test wants one
  // Not in jsdom, and nothing to see in a test.
  globalThis.scrollTo = jsdom.window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

describe('Reason', () => {
  it('prints five layers, a score and coaching notes, and archives them', async () => {
    await open();
    chooseTopic();
    await run();

    expect([1, 2, 3, 4, 5].map(n => layer(n).querySelector('.article-status').textContent)).toEqual(Array(5).fill('PRINTED'));
    expect(layer(5).textContent).toContain('VERDICT TEXT');
    expect($('fallacy-alert').textContent).toContain('False Dichotomy');
    expect($('score-wrap').textContent).toContain('77');
    expect($('coach-wrap').textContent).toContain('Key Strength');
    expect($('insights-wrap').textContent).toContain('Healthy run');
    expect($('ticker-text').textContent).toContain('DISPATCH PRINTED');
    expect(archive()).toHaveLength(1);
  });

  it('gives every layer the evidence, and the full text of the layers it builds on', async () => {
    await open();
    chooseTopic();
    await run();

    for (const n of [1, 2, 3, 4, 5]) {
      expect(asked(`L${n}`).prompt).toContain('[Quran 2:256] There is no compulsion in religion.');
      expect(asked(`L${n}`).prompt).toContain('[kept.md] A kept note.');
    }
    expect(asked('L2').prompt).toContain('CONTEXT TEXT');
    expect(asked('L3').prompt).toContain('ARGUMENT TEXT');
    expect(asked('L4').prompt).toContain('COUNTER TEXT');
    for (const text of ['CONTEXT TEXT', 'ARGUMENT TEXT', 'COUNTER TEXT', 'CRITIQUE TEXT']) expect(asked('L5').prompt).toContain(text);
  });

  it('asks three different model groups, and names the model on each layer', async () => {
    await open();
    chooseTopic();
    await run();

    const role = n => asked(`L${n}`).role;
    expect([1, 2, 3, 4, 5].map(role)).toEqual(['secondary', 'primary', 'tertiary', 'secondary', 'primary']);
    expect([1, 2, 3].map(n => layer(n).textContent.match(/model-\w/)[0])).toEqual(['model-b', 'model-a', 'model-c']);
  });

  it('shows a failed layer as failed, and does not pass it on', async () => {
    await open({ answer: kind => (kind === 'L3' ? json({ error: 'All free models are busy.' }, 502) : undefined) });
    chooseTopic();
    await run();

    expect(layer(3).querySelector('.article-status').textContent).toBe('FAILED');
    expect(layer(3).textContent).toContain('All free models are busy.');
    expect(asked('L4').prompt).not.toContain('Counter-arguments faced');
    expect($('ticker-text').textContent).toContain('PRINTED IN PART');
    expect($('insights-wrap').textContent).toContain('1 of 5 layers did not answer');
  });

  it('never archives a run in which nothing answered', async () => {
    await open({ answer: () => json({ error: 'No model.' }, 502) });
    chooseTopic();
    await run();
    expect($('ticker-text').textContent).toBe('NO LAYER ANSWERED');
    expect(archive()).toEqual([]);
  });

  it('prints no HTML that a model wrote', async () => {
    await open({
      answer: kind => ({
        L0: JSON.stringify({ fallacies: [{ type: ATTACK, description: ATTACK, reframe: ATTACK }] }),
        score: JSON.stringify({ strength: 1, overall: 1, verdict: ATTACK, recommendation: ATTACK }),
      }[kind] ?? `**${ATTACK}**\n\n1. ${ATTACK}`),
    });
    chooseTopic();
    await run();
    expect($('tab-debate').querySelectorAll('img[src="x"], [onerror]')).toHaveLength(0);
    expect(layer(2).textContent).toContain(ATTACK); // still readable, as text
  });

  it('keeps what was printed when the reader stops', async () => {
    await open({ answer: kind => { if (kind === 'L3') document.querySelector('[onclick="stopRun()"]').click(); } });
    chooseTopic();
    await run();
    expect($('ticker-text').textContent).toContain('DISPATCH STOPPED');
    expect($('insights-wrap').textContent).toContain('Stopped after 2 of 5 layers');
    expect($('insights-wrap').textContent).not.toContain('Healthy run');
    expect(archive()[0].stopped).toBe(true);
  });

  it('hands the Socratic answers to the counter-argument', async () => {
    await open();
    chooseTopic();
    $('tog-socratic').click();
    $('press-btn').click();
    await vi.waitFor(() => expect($('sq0')).toBeTruthy());
    $('sq0').value = 'Because it is general.';
    document.querySelector('.sb-submit').click();
    await finished();
    expect(asked('L3').prompt).toContain('User reinforced position: Why this verse? → Because it is general.');
  });

  it('takes a question of the reader\'s own', async () => {
    await open();
    $('custom-in').value = 'Is "music" allowed?';
    document.querySelector('.custom-btn').click();
    expect([...$('sel-pos').options].map(o => o.value)).toEqual(['', 'Support: "Is "music" allowed?"', 'Oppose: "Is "music" allowed?"']);
  });

  it('reloads an archived run without asking a model', async () => {
    await open();
    chooseTopic();
    await run();
    await open(); // a new visit
    document.querySelector('.archive-entry').click();
    expect(document.querySelectorAll('#pipeline .article.done')).toHaveLength(5);
    expect($('score-wrap').textContent).toContain('77');
    expect(calls).toEqual([]);
  });
});

it('Arena plays its rounds and gives a verdict', async () => {
  await open();
  chooseTopic();
  $('aia-lufia-side').selectedIndex = 1;
  $('aia-rounds').value = '2';
  $('aia-btn').click();
  await vi.waitFor(() => expect($('aia-verdict').textContent).toContain('Better evidence'));
  expect(calls.map(c => c.role)).toEqual(['primary', 'secondary', 'primary', 'secondary', 'tertiary']);
});

it('Live Debate answers a typed argument and gives a verdict', async () => {
  await open();
  chooseTopic();
  $('live-start').click();
  await vi.waitFor(() => expect($('live-send').disabled).toBe(false));
  $('live-in').value = 'My strongest point.';
  $('live-send').click();
  await vi.waitFor(() => expect(calls).toHaveLength(2));
  expect(calls[1].prompt).toContain('Human just said: "My strongest point."');
  await vi.waitFor(() => expect($('live-send').disabled).toBe(false));
  document.querySelector('[onclick="endLive()"]').click();
  await vi.waitFor(() => expect($('live-result').textContent).toContain('Better evidence'));
});

it('every button on the page calls a function that exists', async () => {
  await open();
  chooseTopic();
  await run();
  const missing = [...handlerNames()].filter(name => typeof globalThis[name] !== 'function');
  expect(missing).toEqual([]);
  for (const tab of document.querySelectorAll('.nav-item[data-tab]')) {
    tab.click();
    expect($(`tab-${tab.dataset.tab}`).hidden).toBe(false);
  }
});

it('opens a shared link, whatever is written in it', async () => {
  await open({ search: `?t=${encodeURIComponent(ATTACK)}&p=${encodeURIComponent('A "quoted" side')}` });
  await vi.waitFor(() => expect($('sel-pos').value).toBe('A "quoted" side'));
  expect($('custom-in').value).toBe(ATTACK);
  expect(document.querySelectorAll('[onerror]')).toHaveLength(0);
});

it('forgets API keys that an older version saved in the browser', async () => {
  localStorage.setItem('am_settings', JSON.stringify({ primaryKey: 'not-a-real-key', primaryProvider: 'anthropic', secondaryModel: 'llama3.2' }));
  await open();
  expect(JSON.parse(localStorage.getItem('am_settings'))).toEqual({ secondaryModel: 'llama3.2' });
});

it('saves the settings, and uses them for the next question', async () => {
  await open();
  document.querySelector('.settings-btn').click();
  await vi.waitFor(() => expect($('settings-modal').open).toBe(true));
  $('set-primary-provider').value = 'free';
  $('settings-modal').querySelector('form').requestSubmit();
  expect(JSON.parse(localStorage.getItem('am_settings'))).toEqual({ primaryProvider: 'free' });
  expect($('masthead-models').textContent).toContain('Layers 0·2·5: free tier');
  chooseTopic();
  await run();
  expect(asked('L2').url).toBe('/api/free-chat');
});
