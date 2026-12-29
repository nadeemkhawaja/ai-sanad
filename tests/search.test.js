import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATS } from '../lib/catalog.mjs';
import { createLibrary } from '../lib/library-search.mjs';
import { excerpt, indexPassages, queryTerms, stem } from '../lib/search.mjs';

const library = createLibrary(path.join(import.meta.dirname, '../data/library'));
const refs = (...query) => library.search(...query).map(r => r.ref);

describe('library search', () => {
  // The translations' wording differs from the question's: "usury" for riba,
  // "strong drink" for alcohol, "veils" for hijab.
  it.each([
    ['Interpretation of Ayatul Kursi', 'Quran 2:255'],
    ['Islamic Finance & Mortgages', 'Quran 2:275'],
    ['The Reality of the Hijab', 'Quran 24:31'],
    ['Apostasy (Riddah)', 'Quran 2:256'],
    ['Abrogation (Naskh) in the Quran', 'Quran 2:106'],
    ['Is alcohol always forbidden?', 'Quran 5:90'],
    ['Actions Judged by Intentions', 'Sahih al-Bukhari 1'],
    // The same narration as an-Nawawi 32, in the collection he took it from.
    ["The Hadith on 'No Harm and No Reciprocation of Harm'", 'Sunan Ibn Majah 2340'],
    // Questions as readers type them. "Allowed" and "sin" say nothing about the subject.
    ['Should a traveller shorten and combine the daily prayers?', 'Quran 4:101'],
    ['Is backbiting a major sin?', 'Quran 49:12'],
    ['Is gambling haram?', 'Quran 5:90'],
    ['Is abortion allowed?', 'Quran 17:31'],
    ['Is Friday prayer obligatory?', 'Quran 62:9'],
    ['What does the Quran say about respecting parents?', 'Quran 17:23'],
    ['What does 2:286 say about responsibility?', 'Quran 2:286'],
    ['Comment on Sahih Muslim 95', 'Sahih Muslim 95'],
  ])('%s finds %s', (question, ref) => expect(refs(question)).toContain(ref));

  it('matches whole words only', () => {
    // "Bila Kayf" used to match every narration that mentions Bilal.
    for (const { text } of library.search('Literal Attributes (Bila Kayf)')) expect(text).not.toMatch(/\bBilal\b/);
  });

  it('finds something for every built-in topic, Quran first', () => {
    for (const topic of CATS.flatMap(c => c.subs.flatMap(s => s.topics))) {
      const found = refs(topic.title, topic.positions.join(' '));
      expect(found.length, topic.title).toBeGreaterThan(0);
      const lastVerse = found.findLastIndex(ref => ref.startsWith('Quran'));
      expect(found.slice(0, lastVerse + 1).every(ref => ref.startsWith('Quran')), topic.title).toBe(true);
    }
  });

  it.each(['', '???', 'the and of', 'xyzzy'])('returns nothing for %j', q => expect(refs(q)).toEqual([]));

  it('quotes its source exactly', () => {
    const [verse] = library.search('2:275');
    const pieces = verse.text.split('…').filter(Boolean);
    expect(pieces).toHaveLength(1);
    expect(pieces[0]).toContain('usury');
  });
});

describe('stem', () => {
  it('treats British and American spellings alike', () => {
    expect(stem('neighbours')).toBe(stem('neighbors'));
    expect(stem('hour')).toBe('hour');
  });

  it.each([['forbidden', 'forbiddeth'], ['women', 'woman'], ['charities', 'charity'], ['decreed', 'decree'], ['striving', 'strive']])(
    '%s and %s agree', (a, b) => expect(stem(a)).toBe(stem(b)));
});

describe('excerpt', () => {
  it('shows the relevant part of a long text', () => {
    const text = `${'Narrated by someone from someone. '.repeat(40)}Usury is forbidden here. ${'More words follow after it. '.repeat(40)}`;
    const shown = excerpt(text, queryTerms('riba'), 200);
    expect(shown).toContain('Usury is forbidden');
    expect(shown.length).toBeLessThanOrEqual(202);
    expect(text).toContain(shown.replaceAll('…', ''));
  });
});

describe('indexPassages', () => {
  const documents = [
    { name: 'a.md', text: 'Patience in hardship is rewarded.\n\nThe weather was pleasant.' },
    { name: 'b.md', text: 'A recipe for bread with yeast and flour.' },
  ];
  const { select } = indexPassages(documents);
  const terms = queryTerms('patience during hardship');

  it('picks matching passages', () => expect(select(terms, 6000).map(p => p.name)).toEqual(['a.md']));
  it('stays within the budget', () => expect(select(terms, 10)).toEqual([]));
  it('can leave documents out', () => expect(select(terms, 6000, { skip: ['a.md'] })).toEqual([]));
  it('falls back to the opening when asked to', () => {
    expect(select(queryTerms('astronomy telescopes'), 6000, { fallback: true })).toHaveLength(2);
  });
});
