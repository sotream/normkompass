import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAX_QUESTION_LENGTH as API_MAX } from '../search.controller.js';
import { PAGE_HTML } from './page.js';
import { MAX_QUESTION_LENGTH, remaining, toView } from './view.js';

const answer = {
  answer: 'Eine Rechnung ist ein Dokument.',
  citations: [
    {
      source: 'UStG',
      path: '§ 14 Abs. 1',
      url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html',
      quote: 'Rechnung ist jedes Dokument',
    },
  ],
  refused: false,
  stand: 'UStG: Stand X',
};

describe('toView', () => {
  it('shows a cited answer with label, link, quote and stand', () => {
    expect(toView({ status: 200, body: answer })).toEqual({
      kind: 'answer',
      answer: answer.answer,
      stand: 'UStG: Stand X',
      citations: [
        {
          label: 'UStG § 14 Abs. 1',
          url: 'https://www.gesetze-im-internet.de/ustg_1980/__14.html',
          quote: 'Rechnung ist jedes Dokument',
        },
      ],
    });
  });

  it('keeps markup as plain text and drops non-http links', () => {
    const view = toView({
      status: 200,
      body: {
        ...answer,
        answer: '<img src=x onerror=alert(1)>',
        citations: [{ source: 'A', path: 'B', url: 'javascript:alert(1)', quote: '<b>q</b>' }],
      },
    });
    expect(view).toMatchObject({
      kind: 'answer',
      answer: '<img src=x onerror=alert(1)>',
      citations: [{ url: null, quote: '<b>q</b>' }],
    });
  });

  it('shows a refusal without answer or citations', () => {
    const view = toView({
      status: 200,
      body: { answer: '', citations: [], refused: true, stand: null },
    });
    expect(view.kind).toBe('refusal');
    expect(view).not.toHaveProperty('citations');
  });

  it.each([
    [400, 'Question not accepted'],
    [429, 'Too many requests'],
    [503, 'Answer model not configured'],
    [500, 'Request failed'],
  ])('shows status %i as an error, distinct from a refusal', (status, title) => {
    expect(toView({ status, body: { message: 'x' } })).toMatchObject({ kind: 'error', title });
  });

  it('tells the daily limit from the rate limit', () => {
    expect(
      toView({ status: 429, body: { message: 'Daily limit of model calls reached' } }),
    ).toMatchObject({ title: 'Daily limit reached' });
  });

  it('shows an unreachable API as an error', () => {
    expect(toView({ unreachable: true })).toMatchObject({
      kind: 'error',
      title: 'API not reachable',
    });
  });

  it.each([
    undefined,
    null,
    'text',
    {},
    { refused: false },
    { refused: false, answer: 'a', citations: [{}] },
  ])('treats a malformed 200 body %j as an error', (body) => {
    expect(toView({ status: 200, body })).toMatchObject({ kind: 'error' });
  });
});

describe('question limit', () => {
  it('matches the API limit and counts what is left', () => {
    expect(MAX_QUESTION_LENGTH).toBe(API_MAX);
    expect(remaining('abc')).toBe(MAX_QUESTION_LENGTH - 3);
    expect(remaining('x'.repeat(MAX_QUESTION_LENGTH + 1))).toBe(-1);
  });
});

describe('page rules', () => {
  const client = readFileSync(new URL('./client.ts', import.meta.url), 'utf8');

  it('never inserts API text as HTML', () => {
    expect(client).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
  });

  it('requests only its own origin and loads no third-party resources', () => {
    expect(/fetch\(\s*'([^']*)'/.exec(client)?.[1]).toBe('/ask');
    expect(PAGE_HTML).not.toMatch(/(?:src|href)=["']?(?:https?:)?\/\//);
    expect(PAGE_HTML).not.toMatch(/@import|url\(/);
  });

  it('shows the notice and a labelled question field', () => {
    expect(PAGE_HTML).toContain('Not legal advice');
    expect(PAGE_HTML).toMatch(/<label for="question">/);
    expect(PAGE_HTML).toContain('lang="en"');
  });
});
