// Quran/Hadith library search over data/library/*.json (built by
// scripts/fetch-library.mjs). Used by server/app.js and api/library-search.js.
import fs from 'node:fs';
import path from 'node:path';
import { createIndex, excerpt, matchesNeeded, plainText, queryTerms, tokenize } from './search.mjs';

const isQuran = doc => doc.ref.startsWith('Quran ');
const isSahihMuslim = doc => doc.ref.startsWith('Sahih Muslim ');

// A subject index, like the one at the back of a printed translation: verses
// people ask for by name, and the verses both sides of a well-known question
// cite. Word matching alone cannot get from "women's rights" to "Men are in
// charge of women". Listing a verse here only puts it in front of the model.
const SUBJECT_INDEX = [
  [/\bay[ae]t[\s-]*(ul|al)[\s-]*kurs[iy]\b|\bthrone verse\b/, ['2:255']],
  [/\bay[ae]t[\s-]*(un|an|al)[\s-]*nur\b|\blight verse\b/, ['24:35']],
  [/\b(riba|usury|mortgages?|interest|islamic finance|banking)\b/, ['2:275', '2:278', '3:130']],
  [/\b(naskh|abrogat\w*)\b/, ['2:106', '16:101']],
  [/\b(hijab|veils?|veiling|headscar\w+)\b/, ['24:31', '33:59']],
  [/\b(qadar|predestination|predestined|fate|free will)\b/, ['57:22', '18:29', '76:30']],
  [/\b(riddah|apostasy|apostates?|no compulsion|freedom of (belief|religion))\b/, ['2:256', '2:217']],
  [/\bjihad\b/, ['2:190', '22:39', '29:69']],
  [/\b(women|womens|gender)\b/, ['4:34', '33:35', '2:228']],
  [/\b(salvation|pluralism)\b/, ['2:62', '3:85']],
  [/\b(suffering|problem of evil|calamit\w+)\b/, ['2:155', '21:35']],
  [/\b(zakat|charity|almsgiving)\b/, ['9:60', '9:103']],
  [/\b(tawhid|monotheism)\b/, ['112:1', '2:163', '21:25']],
  [/\b(intent|intentions?|niyyah)\b/, ['98:5', '2:225']],
  [/\b(music|musical|singing)\b/, ['31:6']],
  [/\b(punishments?|penal|hudud)\b/, ['42:40', '5:38', '16:126']],
  [/\b(ahad|solitary|isnad|sanad|mawdu|fabricated)\b/, ['49:6']],
  [/\b(alcohol|wine|intoxicants?)\b/, ['5:90', '2:219']],
  [/\b(necessity|darurah)\b/, ['2:173']],
  [/\b(tawil|allegorical|mutashabih\w*)\b/, ['3:7']],
  [/\b(ghayb|unseen|omniscience)\b/, ['6:59', '27:65']],
  [/\btawakkul\b/, ['65:3', '3:159']],
  [/\b(fatwa|mufti|madhhab|madhab|taqlid|taklid|ijtihad)\b/, ['4:59', '16:43']],
  [/\b(preservation|tawatur)\b/, ['15:9']],
  [/\b(justice|adl)\b/, ['4:135', '16:90']],
  [/\b(evolution|cosmology|modern science)\b/, ['21:30', '23:14']],
  [/\bmiracles?\b/, ['29:50', '17:59']],
];

/** Verses and hadith the text names outright: "2:286", "Sahih Muslim 95". */
function explicitRefs(text) {
  const refs = [];
  for (const m of text.matchAll(/\b(\d{1,3}):(\d{1,3})\b/g)) refs.push(`Quran ${+m[1]}:${+m[2]}`);
  for (const m of text.matchAll(/\b(?:sahih\s+)?(?:al-)?(bukhari|muslim)\s+(?:no\.?\s*|#\s*)?(\d{1,4})\b/gi)) {
    refs.push(`Sahih ${m[1].toLowerCase() === 'muslim' ? 'Muslim' : 'al-Bukhari'} ${+m[2]}`);
  }
  return refs;
}

/** Subject-index verses, one from each matching subject before a second from any. */
function indexedRefs(text, max) {
  const plain = plainText(text);
  const lists = SUBJECT_INDEX.filter(([pattern]) => pattern.test(plain)).map(([, refs]) => refs);
  const refs = [];
  for (let i = 0; lists.some(l => i < l.length); i++) {
    for (const l of lists) if (l[i]) refs.push(`Quran ${l[i]}`);
  }
  return [...new Set(refs)].slice(0, max);
}

// Graders often disagree, and the grade string lists all of them. A narration
// is only marked down when nobody it cites calls it sahih or hasan.
function gradeFactor(grade) {
  if (!grade) return 1;
  const g = grade.toLowerCase();
  if (/\b(sahih|hasan)\b/.test(g)) return 1;
  if (/mawdu|munkar|fabricat/.test(g)) return 0.3;
  if (/daif|da'if|shadh|weak/.test(g)) return 0.6;
  return 1;
}

export function loadLibrary(dir) {
  const docs = [];
  if (!fs.existsSync(dir)) return docs;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith('.json')) continue;
    try {
      for (const item of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))) {
        if (item?.ref && item?.text) docs.push(item);
      }
    } catch (err) {
      console.error(`Library: skipping ${file} — ${err.message}`);
    }
  }
  return docs;
}

/**
 * @param {string} dir - folder holding the library JSON files
 * @returns {{ size: number, search: (topic: string, position?: string, limit?: number) => Array<{ref: string, grade?: string, text: string}> }}
 */
export function createLibrary(dir) {
  const docs = loadLibrary(dir);
  const byRef = new Map(docs.map(d => [d.ref, d]));
  const index = createIndex(docs);

  return {
    size: docs.length,
    search(topic, position = '', limit = 8) {
      const terms = queryTerms(topic, position);
      const quranPlaces = Math.ceil(limit * 0.375);
      const fromIndex = indexedRefs(topic, quranPlaces);
      const named = [...new Set([
        ...explicitRefs(`${topic} ${position}`),
        ...(fromIndex.length ? fromIndex : indexedRefs(position, quranPlaces)),
      ])].map(ref => byRef.get(ref)).filter(Boolean).slice(0, limit);
      const ranked = index.rank(terms)
        .map(r => ({ ...r, score: r.score * gradeFactor(r.doc.grade) }))
        .sort((a, b) => b.score - a.score);

      // PRODUCT.md: the Quran is the final authority and Sahih Muslim carries
      // the most weight among the hadith, so both get reserved places and are
      // listed first. What is left goes to the best match from anywhere.
      const picked = new Set(named);
      const pickedWords = named.map(doc => new Set(tokenize(doc.text)));
      // Measured over the built-in topics: real answers score above ~0.45 of
      // the best match, coincidences below 0.40. An empty place is better than
      // an irrelevant verse the model would then feel obliged to use.
      const floor = (ranked[0]?.score || 0) * 0.42;
      // One shared word is not a match: "weak hadith" is not about "man was
      // created weak". Short questions have too few words to ask for two.
      const enough = matchesNeeded(terms);
      const take = (wanted, count) => {
        for (const { doc, score, matched } of ranked) {
          if (count <= 0 || picked.size >= limit || score < floor) return;
          if (matched < enough || !wanted(doc) || picked.has(doc)) continue;
          // The same event is narrated many times over. One telling is enough.
          const own = new Set(tokenize(doc.text));
          const repeats = pickedWords.some(seen => {
            const [small, large] = own.size < seen.size ? [own, seen] : [seen, own];
            let shared = 0;
            for (const w of small) if (large.has(w)) shared++;
            return shared / (small.size || 1) > 0.6;
          });
          if (repeats) continue;
          picked.add(doc);
          pickedWords.push(own);
          count--;
        }
      };
      take(isQuran, quranPlaces - named.filter(isQuran).length);
      take(isSahihMuslim, Math.ceil(limit * 0.25));
      take(() => true, limit);

      const tier = doc => (isQuran(doc) ? 0 : isSahihMuslim(doc) ? 1 : 2);
      return [...picked].slice(0, limit)
        .sort((a, b) => tier(a) - tier(b))
        .map(doc => ({ ref: doc.ref, grade: doc.grade || undefined, text: excerpt(doc.text, terms) }));
    },
  };
}
