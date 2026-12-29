import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import app from '../server/app.js';

const uploads = path.join(process.env.SANAD_STATE_DIR, 'uploads');
const stored = () => (fs.existsSync(uploads) ? fs.readdirSync(uploads) : []);
const upload = (name, content) => request(app).post('/api/upload').attach('file', Buffer.from(content), name);
const question = { messages: [{ role: 'user', content: 'test' }] };

const PDF = text => `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length ${text.length + 33}>>stream
BT /F1 18 Tf 20 80 Td (${text}) Tj ET
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`;

afterEach(() => vi.unstubAllGlobals());

describe('documents', () => {
  it('never deletes what is already in the library, however old', async () => {
    fs.mkdirSync(uploads, { recursive: true });
    const old = path.join(uploads, 'placed-by-hand.md');
    fs.writeFileSync(old, 'A document the owner put here.');
    fs.utimesSync(old, new Date('2020-01-01'), new Date('2020-01-01'));

    expect((await upload('notes.md', 'New notes.')).status).toBe(200);
    expect(stored()).toContain('placed-by-hand.md');
  });

  it('reads PDFs', async () => {
    const res = await upload('Patience.PDF', PDF('Patience is light'));
    expect(res.status).toBe(200);
    expect(res.body.text).toContain('Patience is light');
    expect(res.body.name).toMatch(/Patience\.PDF\.txt$/);
  });

  it('explains a scanned PDF instead of accepting an empty text', async () => {
    const res = await upload('scan.pdf', PDF(''));
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('scan');
  });

  it('keeps the letters of an Arabic file name', async () => {
    const res = await upload('ملاحظات.txt', 'Notes with an Arabic name.');
    expect(res.body.name).toMatch(/ملاحظات\.txt$/);
  });

  it('removes an upload by its receipt, and only by its receipt', async () => {
    const { body } = await upload('temporary.txt', 'Only here for a moment.');
    await request(app).delete(`/api/uploads/${encodeURIComponent(body.name)}`).expect(404);
    expect(stored()).toContain(body.name);
    await request(app).delete(`/api/uploads/${body.receipt}`).expect(200);
    expect(stored()).not.toContain(body.name);
  });

  it('reuses an identical document and gives no receipt for deleting it', async () => {
    const first = (await upload('one.txt', 'The same words.')).body;
    const second = (await upload('two.txt', 'The same words.')).body;
    expect(second.name).toBe(first.name);
    expect(second.receipt).toBeNull();
  });

  it('answers with JSON when a file is too large', async () => {
    const res = await upload('big.txt', 'x'.repeat(11 * 1024 * 1024));
    expect(res.status).toBe(413);
    expect(res.body.error).toContain('10 MB');
  });

  it('returns only the passages that match the question', async () => {
    await upload('patience.md', 'Patience in hardship earns a great reward.\n\n' + 'Unrelated filler paragraph. '.repeat(60));
    const res = await request(app).get('/api/uploads').query({ q: 'patience and hardship' });
    expect(res.body.passages.length).toBeGreaterThan(0);
    for (const passage of res.body.passages) expect(passage.text.toLowerCase()).toMatch(/patience|hardship/);
  });
});

describe('requests from other sites', () => {
  it('are refused by Sec-Fetch-Site', async () => {
    await upload('x.txt', 'x').set('Sec-Fetch-Site', 'cross-site').expect(403);
  });
  it('are refused by Origin, which is all a browser sends on a plain http LAN address', async () => {
    await upload('x.txt', 'x').set('Origin', 'http://evil.example').expect(403);
  });
  it('do not include the app itself', async () => {
    await upload('same-origin.txt', 'fine').set('Host', '192.168.1.5:3210').set('Origin', 'http://192.168.1.5:3210').expect(200);
  });
});

describe('POST /api/dynamic-topics', () => {
  const save = body => request(app).post('/api/dynamic-topics').send(body);
  const topic = { title: 'A new question', positions: ['Yes', 'No'] };

  it('stores a valid topic once, without stray fields', async () => {
    await save({ subId: 'quranic_ethics', topic: { ...topic, extra: 1 } }).expect(200);
    await save({ subId: 'quranic_ethics', topic: { ...topic, title: 'A NEW question' } }).expect(200);
    const { body } = await request(app).get('/api/dynamic-topics');
    expect(body.quranic_ethics).toEqual([{ title: 'A new question', sub: '', positions: ['Yes', 'No'] }]);
  });

  it.each([
    ['an unknown sub-category', { subId: 'nope', topic }],
    ['a prototype name', { subId: '__proto__', topic }],
    ['a single position', { subId: 'quranic_ethics', topic: { title: 'x', positions: ['only'] } }],
    ['nothing at all', {}],
  ])('refuses %s', async (_, body) => { await save(body).expect(400); });
});

describe('POST /api/local', () => {
  const ask = baseUrl => request(app).post('/api/local').send({ ...question, baseUrl });

  it.each(['http://example.com', 'http://169.254.169.254', 'http://[::ffff:169.254.169.254]'])('will not contact %s', async baseUrl => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    await ask(baseUrl).expect(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('passes on what the model server says is wrong', async () => {
    vi.stubGlobal('fetch', async () => new Response('{"error":{"message":"model not found"}}', { status: 404 }));
    const res = await ask('http://127.0.0.1:11434').expect(404);
    expect(res.body.error).toContain('model not found');
  });
});

describe('errors', () => {
  it.each([
    ['malformed JSON', '{bad', 400],
    ['an oversized request', JSON.stringify({ messages: 'x'.repeat(1_100_000) }), 413],
  ])('are JSON without a stack trace: %s', async (_, body, status) => {
    const res = await request(app).post('/api/free-chat').set('Content-Type', 'application/json').send(body);
    expect(res.status).toBe(status);
    expect(Object.keys(res.body)).toEqual(['error']);
    expect(res.text).not.toMatch(/node_modules|\.js:/);
  });

  it('say which key to set when no provider is configured', async () => {
    const res = await request(app).post('/api/free-chat').send(question).expect(503);
    expect(res.body.error).toContain('GROQ_API_KEY');
  });
});
