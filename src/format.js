// Text helpers with no DOM and no state.

/**
 * Escape text for HTML. Model output, uploaded file names, shared links and
 * typed questions are all untrusted: nothing reaches innerHTML without going
 * through this, or through markdown(), which does it first.
 */
export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const BOLD = /\*\*(.+?)\*\*/g;
const ITALIC = /(^|[\s(])\*(\S|\S.*?\S)\*(?=[\s).,;:!?]|$)/g;

const inline = text => esc(text)
  .replace(BOLD, '<strong>$1</strong>')
  .replace(ITALIC, '$1<em>$2</em>')
  .replace(/\n/g, '<br>');

/** The Markdown that models use in short answers, as safe HTML. */
export function markdown(text) {
  const blocks = [];
  let open = null; // the block a following line continues
  let afterBlank = false;
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      afterBlank = true;
      if (open?.tag === 'p') open = null;
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    const item = line.match(/^(?:[-*•]|(\d{1,3})[.)])\s+(.+)$/);
    if (/^([-*_])(\s*\1){2,}$/.test(line)) {
      open = null; // a horizontal rule: the paragraph spacing is enough
    } else if (heading) {
      blocks.push({ tag: 'p', items: [`**${heading[1].replaceAll('**', '')}**`] });
      open = null;
    } else if (item) {
      const tag = item[1] ? 'ol' : 'ul';
      if (open?.tag !== tag) blocks.push(open = { tag, start: item[1], items: [] });
      open.items.push(item[2]);
    } else if (open && (open.tag === 'p' || !afterBlank || /^\s{2,}/.test(raw))) {
      // Models break lines on purpose, so a paragraph keeps its line breaks.
      open.items[open.items.length - 1] += (open.tag === 'p' ? '\n' : ' ') + line;
    } else {
      blocks.push(open = { tag: 'p', items: [line] });
    }
    afterBlank = false;
  }
  return blocks.map(({ tag, start, items }) => {
    if (tag === 'p') return `<p>${inline(items[0])}</p>`;
    const from = start && start !== '1' ? ` start="${start}"` : '';
    return `<${tag}${from}>${items.map(i => `<li>${inline(i)}</li>`).join('')}</${tag}>`;
  }).join('');
}

/** Markdown without its marks but with its lines and lists, for plain-text copies. */
export const unmark = text => String(text ?? '')
  .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
  .replace(BOLD, '$1')
  .replace(ITALIC, '$1$2');

/** Markdown reduced to its words, for reading aloud and for pull quotes. */
export const plain = text => String(text ?? '')
  .replace(/^\s*(#{1,6}|[-*•]|\d{1,3}[.)])\s+/gm, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/[*_`~#]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

/** The first full sentence or so, for a pull quote. Empty when the text is short. */
export function pullQuote(text, max = 140) {
  const greeting = /^\s*(hello|welcome|greetings|as your ai|i am|i[’']m)\b.*\n/i; // AI Scholar likes to introduce itself
  const headings = /^[ \t]*(#{1,6}\s.*|\*\*[^*\n]+\*\*:?|[^.!?\n]{1,80})[ \t]*$/gm; // marked as one, or just a few words
  const all = plain(String(text ?? '').replace(greeting, '').replace(headings, ''));
  if (all.length < max * 3) return ''; // it would only repeat the text below it
  const sentence = all.match(/^.{40,}?[\p{L}\p{N})\]”"’]{3,}[.!?](?=\s+\p{Lu})/u)?.[0] ?? all;
  return sentence.length <= max ? sentence : `${sentence.slice(0, sentence.lastIndexOf(' ', max))}…`;
}

/** "an Islamic Scholar", "a Historian" */
export const withArticle = noun => `${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}`;

/** Drop the reasoning that some local models print before their answer. */
export const stripThinking = text => String(text ?? '')
  .replace(/^[\s\S]*<\/think(ing)?>/i, '')
  .replace(/<think(ing)?>[\s\S]*$/i, '')
  .trim();

/** Read a JSON object out of a reply, whatever the model wrapped around it. */
export function parseJsonReply(text) {
  const start = text.indexOf('{');
  for (let end = text.lastIndexOf('}'); start !== -1 && end > start; end = text.lastIndexOf('}', end - 1)) {
    try { return JSON.parse(text.slice(start, end + 1)); } catch { /* try a shorter piece */ }
  }
  throw new Error('The model did not answer in the expected format.');
}

/** A 0–100 score from "85", 85 or "85/100". Null when it isn't a number. */
export function toScore(value) {
  const n = Math.round(Number.parseFloat(value));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : null;
}

/** Stored uploads are named "<timestamp>-<random>-notes.md". Readers see "notes.md". */
export const cleanFileName = name => name.replace(/^\d{10,}-\d+-/, '');
