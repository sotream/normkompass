## Why

The only way to use `POST /ask` today is `curl` or code. The project's point is that an answer comes with the exact passage it rests on (for example "§ 14 Abs. 1 UStG") and that the service refuses when the corpus does not support an answer; a reader sees this fastest on a page where they type a question. The README lists a user interface as out of scope for v1; the owner has decided to add one, in a deliberately small form.

## What Changes

- Add one web page, served by the API application itself, where a person types a question and sees either the answer with its citations (source, path, link to the law text and the verbatim quote) or a refusal, with a permanent "not legal advice" notice and distinct loading, refusal and error states.
- The page is for local use: it is reachable where the API runs (`compose.yaml` plus `.env`), the answer model key stays on the server, and nothing is hosted publicly.
- Before the page is allowed on any non-local address, the API gets a per-client rate limit, a cap on model calls per day, a request timeout and a content security policy.
- Record the decision where the page is served from, and why, in ADR 0006.
- Change the README: a user interface is no longer listed as out of scope; the README says the page exists only after it is implemented.

Out of scope: public hosting, accounts, history, streaming, chat or multi-turn questions, analytics or any tracking, a JavaScript framework, other corpora, returning the full passage around a quote (the page shows the quote and a link), and the recorded-answers demo on the GitHub Pages site (a later change).

## Capabilities

### New Capabilities

- `ask-page`: the question page, its states, its content rules, accessibility and the protections that must exist before non-local use.

### Modified Capabilities

None. The README wording changes with the implementation pull request, so that the README never describes a page that does not exist yet.

## Impact

- This change is documentation only. The implementation follows in separate pull requests: the page with its serving and tests, then rate limit, daily cap, timeout and content security policy.
- Later code touches `apps/api` (static serving, throttling, response headers) and adds one static page file; no change to search, answer generation, citation verification or evaluation. One new runtime dependency is likely (a rate limiter), version chosen at implementation.
