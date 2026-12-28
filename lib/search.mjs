// Text ranking shared by the server (Quran/Hadith library) and the browser
// (passages from documents uploaded this session). Pure JS — no fs, no DOM.
//
// Why not substring matching: "bila" matched "Bilal", "art" matched "part",
// and a question about riba never reached Quran 2:275 because the library's
// translation says "usury". So: whole words, light stemming, BM25 scoring,
// and a glossary that maps a topic's vocabulary to the translations' own.

const STOP_WORDS = new Set((
  'the a an of in on and or is are was were to for vs with do does did be been being not no it at by from that this these those ' +
  'should would can could may might must shall will who whom what when where how why which whose all any some each both many more most ' +
  'his her hers their theirs has have had into about than then them they there its only also but if as he she we you your our us my me ' +
  'him i so such two out up over under between through during before after same other own very just now ' +
  'cannot others say says mean means ' +
  'thee thou thy thine ye hath hast doth unto upon lo whoso whosoever wherein thereof ' +
  // Words this app's topic titles use to frame a question. They say nothing
  // about its subject, and being rare in the corpus they would dominate it.
  'versus role concept status nature reality interpretation understanding understand modern contemporary classical traditional context ' +
  'contextual framework approach approaches methodology methodological methodologies critical critique analysis comparative reevaluation ' +
  'validity primacy epistemological ontological theological philosophical teleological semantic structural integrity tension conflict ' +
  'dilemma paradox dialectic implication implications impact case study light debate question issue issues based strict strictly mandatory ' +
  'obligation requirement rather absolute entirely literal metaphorical attribute attributes focus applies apply applying support oppose ' +
  'position positions argument view views perspective full fully total overall specific general world society societal islam islamic ' +
  'muslim muslims quran quranic hadith sahih sunan bukhari legal ruling rulings right rights equal worth free balance balances aligns human humans divine'
).split(' '));

const IRREGULAR = {
  forbidden: 'forbid', forbade: 'forbid', women: 'woman', men: 'man', wives: 'wife', children: 'child',
  fought: 'fight', strove: 'strive', sought: 'seek', taught: 'teach', given: 'give', gave: 'give', slain: 'slay', slew: 'slay',
  befell: 'befall', befallen: 'befall', forgave: 'forgive', forgiven: 'forgive', written: 'write', wrote: 'write',
  paid: 'pay', lent: 'lend', sent: 'send', chosen: 'choose', chose: 'choose', tried: 'try', trying: 'try',
};

// "Is X allowed?" is about X. These may break a tie, but a verse that shares
// nothing else with the question is not an answer to it.
const FRAMING = new Set((
  'allow permit permissible permission forbid prohibit prohibition haram halal lawful unlawful sin sinful major minor ' +
  'obligatory compulsory require valid accept acceptable reject'
).split(' ').map(w => stem(w)));
const FRAMING_WEIGHT = 0.25;
const HINT = 0.3; // terms weighing less than this never count as a match

/** Reduce a lower-case word to a crude stem. Only has to be consistent. */
export function stem(word) {
  let w = IRREGULAR[word] || word;
  if (w.length > 4 && w.endsWith('ies')) w = w.slice(0, -3) + 'y';
  else if (w.length > 4 && /(ch|sh|ss|x|z)es$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && /[^sui]s$/.test(w)) w = w.slice(0, -1);
  if (w.length > 7 && /[st]ion$/.test(w)) w = w.slice(0, -3);
  else if (w.length > 6 && w.endsWith('ment')) w = w.slice(0, -4);
  else {
    // Pickthall writes "forbiddeth", "willeth", "ascribeth".
    const bare = w.length > 5 && /(ing|eth)$/.test(w) ? w.slice(0, -3)
      : w.length > 4 && w.endsWith('eed') ? w.slice(0, -1) // decreed, agreed
      : w.length > 4 && w.endsWith('ed') ? w.slice(0, -2) : w;
    w = bare !== w ? bare.replace(/([bdgmnprt])\1$/, '$1') : w;
  }
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1);
  return w.replace(/^(.{3,})our$/, '$1or'); // neighbour, neighbor
}

/** Lower-case words with diacritics and in-word apostrophes removed. */
function words(text) {
  return String(text || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’‘`ʿʾ]/g, '')
    .match(/[a-z]+/g) || [];
}

/** The text as plain lower-case words, for matching topic patterns against. */
export const plainText = text => words(text).join(' ');

export function tokenize(text) {
  const out = [];
  for (const w of words(text)) if (w.length > 2 && !STOP_WORDS.has(w)) out.push(stem(w));
  return out;
}

// Topic vocabulary → the words the library's translations actually use
// (Pickthall for the Quran). Translation equivalents only: this decides which
// passages get looked up, never what they mean.
const GLOSSARY = [
  [/\b(riba|mortgages?|interest|finance|banking)\b/, 'usury riba debt loan trade'],
  [/\b(naskh|abrogat\w*)\b/, 'abrogate revelation verse'],
  [/\b(zakat|charity|alms|sadaqa\w*)\b/, 'alms poor-due zakat sadaqa charity needy'],
  [/\b(hijab|veils?|veiling)\b/, 'veil cloak bosom adornment curtain women'],
  [/\b(qadar|qadariyyah|jabariyyah|predestination|preordained|fate|free will)\b/, 'decree decreed predestined destiny measure willeth befall'],
  [/\b(riddah|apostasy|apostates?)\b/, 'apostate renegade renounce religion compulsion'],
  [/\b(no compulsion|freedom of (belief|religion))\b/, 'compulsion religion'],
  [/\bjihad\b/, 'jihad strive fight warfare'],
  [/\b(music|musical|instruments?|duff|singing)\b/, 'music musical singing tambourine song pastime'],
  [/\b(evil|suffering)\b/, 'affliction adversity ordeal try trial tribulation calamity misfortune steadfast patience'],
  [/\b(women|gender|egalitarian\w*)\b/, 'women wives men female husband'],
  [/\b(salvation|pluralism|saved)\b/, 'jews christians sabaeans surrender religion'],
  [/\b(intent|intentions?|niyyah)\b/, 'intention intend deed'],
  [/\b(tawhid|monotheism|uluhiyyah|rububiyyah)\b/, 'one god deity worship'],
  [/\b(ahruf|recitation|dialects?)\b/, 'seven ahruf recite ways'],
  [/\b(asbab|nuzul|occasions? of revelation)\b/, 'revealed revelation connection'],
  [/\b(alcohol|intoxicants?|wine)\b/, 'wine liquor intoxicant khamr strong drink'],
  [/\b(harm|darar)\b/, 'harm injury reciprocate'],
  [/\b(ghayb|unseen|omniscience)\b/, 'unseen invisible knoweth keys'],
  [/\b(tawakkul|trust in allah)\b/, 'trust rely'],
  [/\b(hikmah|wisdom)\b/, 'wisdom'],
  [/\b(justice|adl)\b/, 'justice equity'],
  [/\b(mercy|merciful|rehabilitation)\b/, 'mercy pardon'],
  [/\b(punishments?|penal\w*|penalt\w*|hudud)\b/, 'punishment retaliation prescribed exemplary scourge thief'],
  [/\b(evolution|cosmology|science)\b/, 'create creation heavens clot clay'],
  [/\b(fabricated|mawdu|forg\w*)\b/, 'lie falsely attribute'],
  [/\b(ahad|solitary|authentic\w*|isnad|sanad|transmission|tadlis)\b/, 'narrator tidings verify lie report'],
  [/\b(ijtihad|madhhab|madhab|taklid|taqlid|fatwa|mufti)\b/, 'judge judgment opinion verdict knowledge scholar'],
  [/\b(customs?|urf)\b/, 'custom usage kindness'],
  [/\bmiracles?\b/, 'sign portent miracle'],
  [/\b(preservation|tawatur)\b/, 'reveal guardian collect memorize'],
  [/\b(necessity|darurah)\b/, 'necessity driven craving'],
  [/\bwealth\b/, 'wealth riches spend property'],
  [/\b(tribal|loyalty|solidarity)\b/, 'kin kinsmen justice parents'],
  [/\b(pray|prayers?|praying|sala[ht]|namaz)\b/, 'prayer worship'],
  [/\b(shorten\w*|qasr)\b/, 'shorten curtail'],
  [/\b(travel\w*|journeys?|safar)\b/, 'travel travelled travelling traveller journey wayfarer'],
  [/\b(wudu|ablutions?|ghusl|tayammum)\b/, 'ablution wash purify unclean'],
  [/\b(hajj|umrah?|pilgrimage)\b/, 'pilgrimage house'],
  [/\b(friday|jumuah?)\b/, 'friday congregation'],
  [/\b(fast|fasting|ramadan|sawm)\b/, 'fast ramadan'],
  [/\bqiblah?\b/, 'qiblah turn face'],
  [/\bpolygam\w*\b/, 'marry wives two three four'],
  [/\b(marriages?|marry|married|nikah|wedding)\b/, 'marry marriage wed'],
  [/\b(dowry|dower|mahr)\b/, 'dowry marriage portion'],
  [/\b(divorced?|talaq|khula|iddah)\b/, 'divorce wait period'],
  [/\b(inherit\w*|heirs?)\b/, 'inherit inheritance heir portion'],
  [/\b(adoption|adopt(ed|ing)?)\b/, 'adopt adopted claim sons'],
  [/\b(abortions?|infanticide)\b/, 'slay children womb poverty'],
  [/\b(adultery|fornication|zina)\b/, 'adultery adulterer adulteress fornication lewdness'],
  [/\b(homosexual\w*|sodomy)\b/, 'lust men women lot'],
  [/\b(theft|steal\w*|stole|thie(f|ves))\b/, 'thief steal stole'],
  [/\b(kill\w*|murder\w*|homicide|suicide)\b/, 'kill slay slain murder'],
  [/\b(gambl\w*|betting|lottery|maysir)\b/, 'gamble games chance'],
  [/\b(pork|pigs?|swine)\b/, 'swineflesh swine pig'],
  [/\b(drunk\w*|drugs?)\b/, 'strong drink drunken intoxicant'],
  [/\b(bribe\w*|corruption)\b/, 'bribe judges wealth wrongfully corruption'],
  [/\b(wast(e|ing|eful)|extravagan\w*)\b/, 'waste squander prodigal'],
  [/\b(rac(e|es|ism|ial|ist)|ethnic\w*)\b/, 'nations tribes colours'],
  [/\bslave(s|ry)?\b/, 'slave bondmen captives'],
  [/\b(christians?|jews?|jewish|people of the book)\b/, 'christians jews scripture'],
  [/\b(shirk|polytheis\w*|idolat\w*)\b/, 'idolaters partners ascribe'],
  [/\b(repent\w*|tawbah?|forgiveness)\b/, 'repent repentance forgive'],
  [/\b(arrogan\w*|proud|pride)\b/, 'proud pride scornful'],
  [/\b(sabr|patien(t|ce))\b/, 'patient patience steadfast'],
  [/\b(parents?|mothers?|fathers?)\b/, 'parents kindness'],
  [/\b(gossip|slander\w*|gheebah?|ghibah)\b/, 'backbite slander'],
  [/\b(magic\w*|sorcer\w*|witchcraft)\b/, 'magic magician sorcery'],
  [/\b(environment\w*|ecolog\w*|pollution)\b/, 'earth land corruption'],
  [/\b(afterlife|akhirah?|judg[e]?ment day|day of judg[e]?ment)\b/, 'resurrection hereafter'],
  [/\b(heaven|paradise|jannah)\b/, 'paradise garden gardens'],
  [/\b(hell|hellfire|jahannam)\b/, 'hell fire'],
];

const TOPIC_WEIGHT = 1;
const POSITION_WEIGHT = 0.45;
const GLOSSARY_WEIGHT = 0.8;

/**
 * Weighted query terms for a topic and the side being argued. The topic counts
 * for more: positions are full sentences and carry a lot of framing.
 * @returns {Map<string, number>} stem → weight
 */
export function queryTerms(topic, position = '') {
  const terms = new Map();
  const add = (text, weight) => {
    for (const t of tokenize(text)) {
      terms.set(t, Math.max(terms.get(t) || 0, FRAMING.has(t) ? weight * FRAMING_WEIGHT : weight));
    }
  };
  for (const [text, weight] of [[topic, TOPIC_WEIGHT], [position, POSITION_WEIGHT]]) {
    add(text, weight);
    const plain = plainText(text);
    for (const [pattern, equivalents] of GLOSSARY) {
      if (pattern.test(plain)) add(equivalents, weight * GLOSSARY_WEIGHT);
    }
  }
  return terms;
}

/** How many words a text must share with the question. One is chance, unless it's all there is. */
export function matchesNeeded(terms) {
  const telling = [...terms.values()].filter(weight => weight >= HINT).length;
  return telling > 2 ? 2 : Math.min(telling, 1);
}

/**
 * Build a BM25 index over [{ text, ... }].
 * @returns {{ size: number, rank: (terms: Map<string, number>) => Array<{doc: object, score: number, matched: number}> }}
 */
export function createIndex(docs) {
  const K1 = 1.2;
  const B = 0.6;
  // Below this many words a passage gains nothing more from being short.
  // Without it a five-word verse beats every real answer on one shared word.
  const MIN_LENGTH = 18;
  const postings = new Map(); // stem → [docId, termFrequency, docId, …]
  const lengths = new Uint32Array(docs.length);
  let total = 0;

  docs.forEach((doc, id) => {
    const counts = new Map();
    const tokens = tokenize(doc.text);
    for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);
    lengths[id] = Math.max(tokens.length, MIN_LENGTH);
    total += lengths[id];
    for (const [t, n] of counts) {
      let list = postings.get(t);
      if (!list) postings.set(t, (list = []));
      list.push(id, n);
    }
  });
  const average = total / (docs.length || 1) || 1;

  return {
    size: docs.length,
    rank(terms) {
      const scores = new Map();
      const matched = new Map();
      for (const [term, weight] of terms) {
        const list = postings.get(term);
        if (!list) continue;
        const df = list.length / 2;
        const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5));
        for (let i = 0; i < list.length; i += 2) {
          const id = list[i];
          const tf = list[i + 1];
          const saturation = (tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * lengths[id]) / average));
          scores.set(id, (scores.get(id) || 0) + weight * idf * saturation);
          matched.set(id, (matched.get(id) || 0) + (weight >= HINT ? 1 : 0));
        }
      }
      return [...scores]
        .map(([id, score]) => ({ doc: docs[id], score: score * (1 + 0.12 * (matched.get(id) - 1)), matched: matched.get(id) }))
        .sort((a, b) => b.score - a.score);
    },
  };
}

/**
 * A verbatim window of at most `max` characters around the densest cluster of
 * query terms, so a long narration is quoted at its relevant part rather than
 * at its chain of narrators. Cuts fall on spaces and are marked with "…".
 */
export function excerpt(text, terms, max = 420) {
  if (text.length <= max) return text;
  const hits = [];
  for (const m of text.matchAll(/[A-Za-z'’]+/g)) {
    const weight = terms.get(tokenize(m[0])[0]);
    if (weight) hits.push([m.index, weight]);
  }
  let best = 0;
  let bestSum = 0;
  for (let i = 0; i < hits.length; i++) {
    let sum = 0;
    for (let j = i; j < hits.length && hits[j][0] < hits[i][0] + max * 0.8; j++) sum += hits[j][1];
    if (sum > bestSum) { bestSum = sum; best = hits[i][0]; }
  }
  let start = Math.max(0, Math.min(best - Math.floor(max * 0.15), text.length - max));
  let end = start + max;
  if (start > 0) start = text.indexOf(' ', start) + 1;
  if (end < text.length) end = Math.max(text.lastIndexOf(' ', end), start + 1);
  return (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
}

/** Split a document into paragraph-aligned chunks of roughly `size` characters. */
export function chunk(text, size = 900) {
  const chunks = [];
  let current = '';
  const flush = () => { if (current.trim()) chunks.push(current.trim()); current = ''; };
  for (let paragraph of String(text || '').split(/\n\s*\n/)) {
    if (current.length + paragraph.length > size) flush();
    while (paragraph.length > size) {
      const cut = paragraph.lastIndexOf(' ', size);
      const at = cut > size / 2 ? cut : size;
      chunks.push(paragraph.slice(0, at).trim());
      paragraph = paragraph.slice(at);
    }
    current += (current ? '\n\n' : '') + paragraph;
  }
  flush();
  return chunks;
}

/**
 * Index documents [{ name, text }] by passage.
 *
 * select() returns the best matches within `budget` characters, leaving out
 * the documents named in `skip`. A passage that shares a single word with the
 * question is not a match. With `fallback`, documents with no match give their
 * opening instead: use it when the reader chose those files on purpose.
 */
export function indexPassages(documents) {
  const passages = documents.flatMap(d => chunk(d.text).map(text => ({ name: d.name, text })));
  const index = createIndex(passages);
  return {
    /** @returns {Array<{ name: string, text: string }>} */
    select(terms, budget, { fallback = false, skip = [] } = {}) {
      const wanted = passage => !skip.includes(passage.name);
      const ranked = index.rank(terms).filter(r => wanted(r.doc));
      const enough = matchesNeeded(terms);
      const floor = (ranked[0]?.score || 0) * 0.35;
      let pool = ranked.filter(r => r.matched >= enough && r.score >= floor).map(r => r.doc);
      if (!pool.length && fallback) pool = passages.filter(wanted);

      const picked = [];
      let left = budget;
      for (const passage of pool) {
        if (passage.text.length > left) continue;
        picked.push(passage);
        left -= passage.text.length;
      }
      return picked;
    },
  };
}
