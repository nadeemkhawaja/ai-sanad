// What one run produced, and everything derived from it: telemetry insights
// and the text of the exports. Pure functions, so the page, the archive and the
// exports all describe a run the same way.
import { unmark } from './format.js';

// A record: {
//   topic, position, persona, tone, depth, at,
//   references: [{ ref, grade?, text }],   verses and hadith given to the layers
//   passages:   [{ name, text }],          excerpts from the reader's documents
//   layers: { 1…5: { sources, lane, text, in, out, model, cutShort, seconds } or { sources, lane, error } },
//   score, coaching, tokensIn, tokensOut, seconds,
//   stopped,                               true when the reader stopped it
// }

export const DEPTHS = { '10-20': 'Compact', '20-50': 'Brief', '120-180': 'Standard', '220-280': 'Deep' };

export const LAYERS = {
  1: {
    title: 'Context Analysis', sub: 'AI Scholar objectively maps the debate', color: 'var(--ink2)',
    role: 'secondary', scipab: 'S — Situation', doing: 'Mapping the debate landscape...',
  },
  2: {
    title: 'Argument Builder', sub: 'Three evidence-backed arguments in your defence', color: 'var(--red)',
    role: 'primary', scipab: 'C — Complication', doing: 'Building your strongest arguments...',
  },
  3: {
    title: 'Counter-Argument', sub: 'The strongest case against your position', color: 'var(--ink3)',
    role: 'tertiary', scipab: 'I — Implication', doing: 'Generating the strongest opposition...',
  },
  4: {
    title: 'Self-Critique', sub: 'Honest flaws in the Layer 2 arguments', color: 'var(--gold)',
    role: 'secondary', scipab: 'P — Position', doing: 'Auditing weaknesses in your case...',
  },
  5: {
    // Not "ruling": the interface must not claim religious authority (PRODUCT.md).
    title: 'Final Strategy & Verdict', sub: 'Where the debate comes out, and when each side wins', color: 'var(--ink)',
    role: 'primary', scipab: 'A — Action + B — Benefit', doing: 'AI Scholar weighs the whole debate...',
  },
};

const numbers = Object.keys(LAYERS).map(Number);

/** A layer's text, or '' when it failed or never ran. */
export const said = (record, n) => record?.layers[n]?.text || '';

export const hasText = record => numbers.some(n => said(record, n));

const seconds = s => `${s.toFixed(1)}s`;

/** "Tafsir Ibn Kathir & Al-Qurtubi · 8 passages supplied" */
export function sourceLine(layer, record) {
  const supplied = record.references.length + record.passages.length;
  const names = layer.sources.length > 2 ? `all ${layer.sources.length} category sources` : layer.sources.join(' & ');
  return [names, supplied ? `${supplied} passage${supplied === 1 ? '' : 's'} supplied` : 'no passages found'].filter(Boolean).join(' · ');
}

/** "Primary (LOCAL) · google/gemma-4". Never names a model that did not answer. */
export const modelLine = layer => [layer.lane, layer.error ? '' : layer.model || 'model not reported'].filter(Boolean).join(' · ');

export const efficiency = (tokensIn, tokensOut) => (tokensIn ? (tokensOut / tokensIn).toFixed(2) : '—');

/**
 * What the telemetry says about a run, and what to do about it. Every number
 * here was measured, and every suggestion names a setting that exists.
 */
export function insights(record) {
  const ran = numbers.filter(n => record.layers[n]).map(n => ({ n, ...record.layers[n] }));
  const done = ran.filter(l => l.text);
  const list = [];
  const add = (type, icon, title, action, layer) => list.push({ type, icon, title, action, layer });

  if (record.stopped) {
    add('info', '■', `Stopped after ${done.length} of ${numbers.length} layers`,
      'What had been printed by then is kept. Press Run to start again from the first layer.', 'All layers');
  }

  const failed = ran.filter(l => l.error);
  if (failed.length) {
    add('warn', '⚠', `${failed.length} of ${ran.length} layers did not answer`,
      'The other layers were written without them. The reason is printed on each one. Press Run to try again, or choose another model in Settings.',
      failed.map(l => `L${l.n}`).join(', '));
  }

  const cut = done.filter(l => l.cutShort);
  if (cut.length) {
    add('warn', '✂', 'An answer was cut off at the length limit',
      'The end of the text is missing. Choose a shallower Argument Depth, or a model that thinks less before it answers.',
      cut.map(l => `L${l.n}`).join(', '));
  }

  const lanes = new Map(); // model → { roles, layers }
  for (const l of done) {
    const seen = lanes.get(l.model) || { roles: new Set(), layers: [] };
    seen.roles.add(LAYERS[l.n].role);
    seen.layers.push(`L${l.n}`);
    lanes.set(l.model, seen);
  }
  for (const [model, { roles, layers }] of lanes) {
    if (!model || roles.size < 2) continue;
    add('warn', '⚖', `${model} answered for ${roles.size} of the 3 model groups`,
      'Arguments and criticism from the same model are less independent. Add a key for another free-tier provider, or give the groups different models in Settings.',
      layers.join(', '));
  }

  if (record.seconds > 60 && done.length) {
    const slowest = done.reduce((a, b) => (b.seconds > a.seconds ? b : a));
    add('warn', '⏱', `Slow run: ${record.seconds.toFixed(0)}s in total`,
      `Layer ${slowest.n} took the longest: ${seconds(slowest.seconds)} on ${slowest.model || 'its model'}. A shallower Argument Depth or a faster model for that group would help most.`,
      `L${slowest.n}`);
  }

  const heaviest = done.reduce((a, b) => ((b.in || 0) > (a?.in || 0) ? b : a), null);
  if (heaviest?.in > 6000) {
    add('info', '📊', `Layer ${heaviest.n} read ${heaviest.in} tokens`,
      'Some free tiers stop at 8,000 tokens a minute. A shallower Argument Depth shortens what each layer passes on to the next.',
      `L${heaviest.n}`);
  }

  const ratio = record.tokensIn ? record.tokensOut / record.tokensIn : 1;
  if (ratio < 0.6 && done.length) {
    const deeper = { '10-20': 'Brief', '20-50': 'Standard', '120-180': 'Deep' }[record.depth];
    add('info', '↔', `${Math.round(ratio * 100)} tokens written for every 100 read`,
      `Each layer re-reads the sources and the layers before it, so this is normally low.${deeper ? ` ${deeper} depth would give fuller arguments for about the same reading.` : ''}`,
      'All layers');
  }

  if (!record.stopped && !list.some(i => i.type === 'warn')) {
    list.unshift({ type: 'ok', icon: '✓', title: 'Healthy run', action: 'Every layer answered in full and in good time, and no model answered for two groups.', layer: 'All layers' });
  }
  return list;
}

export function totals(record) {
  const done = numbers.filter(n => said(record, n)).length;
  const pace = record.seconds ? (done / record.seconds) * 60 : 0;
  return `Total: ${record.tokensIn} in · ${record.tokensOut} out · eff ${efficiency(record.tokensIn, record.tokensOut)} · ${seconds(record.seconds)} · ${pace.toFixed(1)} layers/min`;
}

const when = record => new Date(record.at).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short' });
const depthName = record => (DEPTHS[record.depth] ? `${DEPTHS[record.depth]}, ${record.depth} words` : record.depth);
const grade = r => (r.grade ? ` (${r.grade})` : '');

function scoreLines({ strength, evidence, logic, persuasion, overall, verdict, recommendation }) {
  const show = n => (n === null ? 'not scored' : `${n}/100`);
  return [
    `Overall: ${show(overall)}`,
    `Argument Strength: ${show(strength)}`, `Evidence Quality: ${show(evidence)}`,
    `Logical Coherence: ${show(logic)}`, `Persuasiveness: ${show(persuasion)}`,
    verdict, recommendation && `Tip: ${recommendation}`,
  ].filter(Boolean);
}

/** The run as Markdown. The disclaimer goes first: a file travels without the page. */
export function toMarkdown(record, disclaimer) {
  const out = [
    `# AI-Sanad reasoning record: ${record.topic}`,
    `**Position:** ${record.position}  \n**Persona:** ${record.persona} | **Tone:** ${record.tone} | **Depth:** ${depthName(record)}  \n**Printed:** ${when(record)}`,
    `> ${disclaimer}`,
  ];
  for (const n of numbers) {
    const layer = record.layers[n];
    if (!layer) continue;
    out.push(`## Layer ${n}: ${LAYERS[n].title}`, `*${modelLine(layer)} · ${sourceLine(layer, record)}*`,
      layer.text || `*No answer: ${layer.error}*`);
  }
  if (record.score) out.push('## Score card', scoreLines(record.score).map(l => `- ${l}`).join('\n'));
  if (record.coaching) out.push('## Coaching notes', record.coaching);
  if (record.references.length) {
    out.push('## Verses and hadith supplied to the layers', record.references.map(r => `- **${r.ref}**${grade(r)}: ${r.text}`).join('\n'));
  }
  if (record.passages.length) {
    out.push('## Passages supplied from documents', record.passages.map(p => `- **${p.name}**: ${p.text.replace(/\s+/g, ' ')}`).join('\n'));
  }
  return `${out.join('\n\n')}\n`;
}

/** The run as plain text, also used by Copy. */
export function toText(record, disclaimer) {
  const out = [
    `AI-SANAD REASONING RECORD: ${record.topic}\nPosition: ${record.position}\nPersona: ${record.persona} | Tone: ${record.tone} | Depth: ${depthName(record)}\nPrinted: ${when(record)}`,
    disclaimer,
  ];
  for (const n of numbers) {
    const layer = record.layers[n];
    if (!layer) continue;
    out.push(`=== LAYER ${n}: ${LAYERS[n].title.toUpperCase()} ===\n[${modelLine(layer)} · ${sourceLine(layer, record)}]\n\n${unmark(layer.text) || `No answer: ${layer.error}`}`);
  }
  if (record.score) out.push(`=== SCORE CARD ===\n${scoreLines(record.score).join('\n')}`);
  if (record.coaching) out.push(`=== COACHING NOTES ===\n${unmark(record.coaching)}`);
  if (record.references.length) {
    out.push(`=== VERSES AND HADITH SUPPLIED TO THE LAYERS ===\n${record.references.map(r => `${r.ref}${grade(r)}: ${r.text}`).join('\n\n')}`);
  }
  if (record.passages.length) {
    out.push(`=== PASSAGES SUPPLIED FROM DOCUMENTS ===\n${record.passages.map(p => `${p.name}: ${p.text.replace(/\s+/g, ' ')}`).join('\n\n')}`);
  }
  return `${out.join('\n\n')}\n`;
}

export const toJson = (record, disclaimer) => JSON.stringify({ disclaimer, ...record }, null, 2);
