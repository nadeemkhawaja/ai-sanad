import { describe, expect, it } from 'vitest';
import { insights, toJson, toMarkdown, toText, totals } from '../src/record.js';

const DISCLAIMER = 'Not a fatwa.';
const layer = (model, extra = {}) => ({
  sources: ['Al-Tabari', 'Al-Kashshaf'], lane: 'Primary (LOCAL)', model,
  text: '**Patience** comes first.', in: 1000, out: 100, cutShort: false, seconds: 4, ...extra,
});

/** Five answered layers, a different model for each group. */
function record(changes = {}) {
  return {
    topic: 'Patience', position: 'It is a duty', persona: 'Historian', tone: 'Balanced', depth: '20-50', at: '2026-12-28T10:00:00Z',
    references: [{ ref: 'Sunan Ibn Majah 1', grade: 'Sahih', text: 'A hadith.' }], passages: [{ name: 'notes.md', text: 'A\nnote.' }],
    layers: { 1: layer('model-b'), 2: layer('model-a'), 3: layer('model-c'), 4: layer('model-b'), 5: layer('model-a') },
    score: { strength: 80, evidence: null, logic: 70, persuasion: 75, overall: 75, verdict: 'Clear.', recommendation: 'Quote gradings.' },
    coaching: '**Key Strength** Clear.', tokensIn: 5000, tokensOut: 500, seconds: 20, stopped: false, ...changes,
  };
}
const titles = changes => insights(record(changes)).map(i => i.title);

describe('insights', () => {
  it('calls a good run healthy', () => {
    expect(titles()[0]).toBe('Healthy run');
  });

  it('never calls a run healthy that was stopped, failed, cut off, slow, or answered by one model', () => {
    const { layers } = record();
    const cases = {
      'Stopped after 2 of 5 layers': { stopped: true, layers: { 1: layers[1], 2: layers[2] } },
      '1 of 5 layers did not answer': { layers: { ...layers, 3: { sources: [], lane: 'Tertiary (FREE TIER)', error: 'busy' } } },
      'An answer was cut off at the length limit': { layers: { ...layers, 2: layer('model-a', { cutShort: true }) } },
      'Slow run: 90s in total': { seconds: 90 },
      'model-a answered for 2 of the 3 model groups': { layers: { ...layers, 3: layer('model-a') } },
    };
    for (const [title, changes] of Object.entries(cases)) {
      expect(titles(changes)).toContain(title);
      expect(titles(changes)).not.toContain('Healthy run');
    }
  });

  it('points at the layer that read the most, and suggests a depth that exists', () => {
    const { layers } = record();
    const list = insights(record({ layers: { ...layers, 5: layer('model-a', { in: 7200 }) } }));
    expect(list.find(i => i.title.includes('7200')).layer).toBe('L5');
    expect(list.find(i => i.title.includes('for every 100 read')).action).toContain('Standard depth');
  });

  it('copes with providers that report no token counts', () => {
    const blank = { in: undefined, out: undefined };
    const layers = Object.fromEntries([1, 2, 3, 4, 5].map(n => [n, layer(`model-${n % 3}`, blank)]));
    expect(() => insights(record({ layers, tokensIn: 0, tokensOut: 0 }))).not.toThrow();
    expect(totals(record({ layers, tokensIn: 0, tokensOut: 0 }))).toContain('eff —');
  });
});

describe('exports', () => {
  it('carry the disclaimer, the models and the sources', () => {
    for (const write of [toMarkdown, toText, toJson]) {
      const out = write(record(), DISCLAIMER);
      for (const part of [DISCLAIMER, 'model-c', 'Al-Tabari', 'Sunan Ibn Majah 1', 'Sahih', 'notes.md', 'Quote gradings.']) {
        expect(out).toContain(part);
      }
    }
  });

  it('say so when a layer gave no answer or a score is missing', () => {
    const { layers } = record();
    const out = toMarkdown(record({ layers: { ...layers, 3: { sources: [], lane: 'Tertiary (FREE TIER)', error: 'All providers are busy.' } } }), DISCLAIMER);
    expect(out).toContain('No answer: All providers are busy.');
    expect(out).toContain('Evidence Quality: not scored');
  });

  it('as text have no Markdown marks', () => {
    expect(toText(record(), DISCLAIMER)).not.toContain('**');
  });

  it('as JSON can be read back', () => {
    expect(JSON.parse(toJson(record(), DISCLAIMER))).toEqual({ disclaimer: DISCLAIMER, ...record() });
  });
});
