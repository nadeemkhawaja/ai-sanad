import { describe, expect, it } from 'vitest';
import { cleanFileName, markdown, parseJsonReply, plain, pullQuote, stripThinking, toScore, unmark, withArticle } from '../src/format.js';

describe('markdown', () => {
  it('escapes what the model wrote before adding any tag of its own', () => {
    const html = markdown('**<img src=x onerror=alert(1)>**\n\n1. <script>alert(1)</script>\n\n[here](javascript:alert(1)) "quoted"');
    expect(html).not.toMatch(/<(img|script|a)\b/);
    expect(html).toContain('<strong>&lt;img src=x onerror=alert(1)&gt;</strong>');
    expect(html).toContain('&quot;quoted&quot;');
  });

  it('turns headings, lists and emphasis into HTML, and keeps line breaks', () => {
    expect(markdown('### Three points\nText with *emphasis*.\nNext line.'))
      .toBe('<p><strong>Three points</strong></p><p>Text with <em>emphasis</em>.<br>Next line.</p>');
    expect(markdown('- one\n- two\n  continued\n\nAfter')).toBe('<ul><li>one</li><li>two continued</li></ul><p>After</p>');
  });

  it('goes on counting when a list is interrupted', () => {
    expect(markdown('1. First\n\nA remark.\n\n2. Second')).toBe('<ol><li>First</li></ol><p>A remark.</p><ol start="2"><li>Second</li></ol>');
  });

  it('leaves lone asterisks alone', () => {
    expect(markdown('2 * 3 * 4')).toBe('<p>2 * 3 * 4</p>');
  });
});

describe('plain-text copies', () => {
  it('drop the Markdown marks and keep the lines and lists', () => {
    expect(unmark('## Verdict\n\n1. **Text** first\n2. *Then* practice')).toBe('Verdict\n\n1. Text first\n2. Then practice');
    expect(unmark(undefined)).toBe('');
  });

  it('for reading aloud keep only the words', () => {
    expect(plain('## Verdict\n\n- **Patience** is [light](https://example.com).')).toBe('Verdict Patience is light.');
  });
});

describe('pullQuote', () => {
  const text = `### Heading\n\n${'The verse speaks of patience in hardship and of thanks in ease. '.repeat(8)}`;

  it('takes the first sentence, never the heading', () => {
    expect(pullQuote(text)).toBe('The verse speaks of patience in hardship and of thanks in ease.');
  });

  it('skips a heading that is not marked as one', () => {
    expect(pullQuote(`Context Analysis: Abrogation\n\n${text}`)).toBe('The verse speaks of patience in hardship and of thanks in ease.');
  });

  it('skips the paragraph in which AI Scholar introduces itself', () => {
    const intro = 'Welcome. I am AI Scholar. Let us analyze the strategy of *Naskh* [abrogation: replacing one rule with another].';
    expect(pullQuote(`${intro}\n\n**The Synthesis**\n\n${text}`)).toBe('The verse speaks of patience in hardship and of thanks in ease.');
  });

  it('ends with the sentence, also after a [gloss] in brackets', () => {
    const first = 'It either changes only laws (Ahkam [legal rulings]) or belief as well (Aqidah [creed]).';
    expect(pullQuote(`${first} ${text}`)).toBe(first);
  });

  it('is left out when the answer is short', () => {
    expect(pullQuote('A short answer.')).toBe('');
  });
});

describe('model replies', () => {
  it('finds the JSON in whatever surrounds it', () => {
    expect(parseJsonReply('Sure!\n```json\n{"overall": 77}\n```\nAnything else? }')).toEqual({ overall: 77 });
    expect(() => parseJsonReply('I would rather not.')).toThrow('expected format');
  });

  it('reads scores in the forms models use', () => {
    expect([85, '85', '85/100', '84.6', 140, -3].map(toScore)).toEqual([85, 85, 85, 85, 100, 0]);
    expect([undefined, null, '<0-100>', 'high'].map(toScore)).toEqual([null, null, null, null]);
  });

  it('drops the thinking some local models print', () => {
    expect(stripThinking('<think>hidden</think>\nAnswer')).toBe('Answer');
    expect(stripThinking('no opening tag</think>Answer')).toBe('Answer');
    expect(stripThinking('<think>cut off before the answer')).toBe('');
  });
});

it('names things the way a reader expects', () => {
  expect(withArticle('Islamic Scholar')).toBe('an Islamic Scholar');
  expect(withArticle('Historian')).toBe('a Historian');
  expect(cleanFileName('1766900000000-123456789-notes.md')).toBe('notes.md');
  expect(cleanFileName('2024-notes.md')).toBe('2024-notes.md');
});
