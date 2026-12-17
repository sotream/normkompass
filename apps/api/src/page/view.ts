/**
 * What the question page shows for a response of POST /ask. Pure functions without DOM access, so the
 * logic is testable in Node; the browser module `client.ts` only turns these values into elements.
 * This file is also served to the browser, so it must not import anything.
 */

/** Same limit as MAX_QUESTION_LENGTH in search.controller.ts; a test keeps the two equal. */
export const MAX_QUESTION_LENGTH = 1000;

export interface CitationView {
  /** For example "UStG § 14 Abs. 1". */
  label: string;
  /** Only an http(s) address; anything else is dropped so the page never links to a script. */
  url: string | null;
  quote: string;
}

export type View =
  | { kind: 'answer'; answer: string; stand: string | null; citations: CitationView[] }
  | { kind: 'refusal'; title: string; message: string }
  | { kind: 'error'; title: string; message: string };

/** What the browser got: an HTTP response with its parsed JSON body, or no response at all. */
export type Outcome = { status: number; body: unknown } | { unreachable: true };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const safeUrl = (value: unknown): string | null =>
  typeof value === 'string' && /^https?:\/\//i.test(value) ? value : null;

const error = (title: string, message: string): View => ({ kind: 'error', title, message });

export function remaining(text: string): number {
  return MAX_QUESTION_LENGTH - text.length;
}

export function toView(outcome: Outcome): View {
  if ('unreachable' in outcome) {
    return error(
      'API not reachable',
      'The request did not reach the API. Check that it is running.',
    );
  }
  const { status, body } = outcome;
  if (status === 400) {
    return error(
      'Question not accepted',
      `The question must not be empty and must have at most ${MAX_QUESTION_LENGTH} characters.`,
    );
  }
  if (status === 429) {
    if (isObject(body) && typeof body.message === 'string' && /daily/i.test(body.message)) {
      return error(
        'Daily limit reached',
        'The API has used up its model calls for today. Try again tomorrow.',
      );
    }
    return error('Too many requests', 'Wait a moment and try again.');
  }
  if (status === 503) {
    return error(
      'Answer model not configured',
      'The API runs, but no answer model is configured on the server. This is not a refusal.',
    );
  }
  if (status !== 200) {
    return error('Request failed', `The API answered with status ${status}.`);
  }
  if (!isObject(body) || typeof body.refused !== 'boolean') {
    return error('Unexpected response', 'The API answered in a format this page does not know.');
  }
  if (body.refused) {
    return {
      kind: 'refusal',
      title: 'No answer',
      message:
        'The corpus does not support an answer to this question, or the answer could not be verified against the law text. Nothing is guessed. Rephrase the question or read the law directly.',
    };
  }
  if (typeof body.answer !== 'string' || !Array.isArray(body.citations)) {
    return error('Unexpected response', 'The API answered in a format this page does not know.');
  }
  const citations: CitationView[] = [];
  for (const item of body.citations as unknown[]) {
    if (!isObject(item) || typeof item.source !== 'string' || typeof item.quote !== 'string') {
      return error('Unexpected response', 'The API answered in a format this page does not know.');
    }
    const path = typeof item.path === 'string' ? ` ${item.path}` : '';
    citations.push({ label: `${item.source}${path}`, url: safeUrl(item.url), quote: item.quote });
  }
  return {
    kind: 'answer',
    answer: body.answer,
    stand: typeof body.stand === 'string' ? body.stand : null,
    citations,
  };
}
