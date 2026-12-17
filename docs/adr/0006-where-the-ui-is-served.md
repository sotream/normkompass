# 0006. Where the question page is served

- Status: Accepted
- Date: 2026-12-17

## Context

`POST /ask` returns a cited answer or a refusal, but the only ways to use it are `curl` and code, and the README lists a user interface as out of scope for v1. A page where a person types a question and sees the citations would show the project's point (verifiable citations, refusal) without reading JSON. Constraints: the answer model needs a key, so a browser must never hold it; the GitHub Pages site is static and, by the `docs-site` spec, built from repository files only with no tracking; no public API deployment exists and the owner does not want one now. The API has no authentication, rate limit or content security policy (`apps/api/src/main.ts`).

## Decision

One static page is served by the API application at its root address, on the same origin as `POST /ask`. It is for local use (`compose.yaml` plus `.env`). The model key stays on the server. Public hosting is not part of this decision. Before the page is documented as usable on a non-local address, the API gets a per-client rate limit, a daily cap on model calls, a request timeout and a content security policy. The page shows the quote and a link to the law text; the API response does not change. A recorded-answers demo on the GitHub Pages site is a later, separate change that can reuse the same render code. The behavior is specified in the OpenSpec change `web-ui`.

## Alternatives considered

- **Static page on GitHub Pages calling a hosted API.** Best for a visitor, but needs a public API with the Postgres index and a paid model key reachable from the internet, CORS, and abuse protection, and it breaks the `docs-site` rule that the site makes no requests beyond its pinned library and badges. Rejected for now; revisit if the owner wants a public demo.
- **Recorded demo only.** No key, no cost, no abuse, but nobody can type a question. Kept as a later addition, not as the only page.
- **A frontend framework or a separate frontend package.** More tooling and dependencies for one form and one result view. Rejected.

## Consequences

- A reader who runs the stack can try the project in a browser; a reader of the website cannot until the recorded demo exists.
- The page cannot highlight the quote inside its full paragraph, since the API returns only the quote.
- The rate limit and the cap are a precondition for non-local use and are implemented in a pull request after the page. Until then the page must not be exposed publicly, and the documentation says so.
- The README limitation "no user interface" is removed when the page is implemented.
- Follow-up: the recorded-answers demo; a response field with the full passage if quote plus link proves too little.
