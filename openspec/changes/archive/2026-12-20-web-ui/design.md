## Context

`POST /ask` (`apps/api/src/ask.controller.ts`) returns `{answer, citations[{source, path, url, quote}], refused, stand}`. A refusal is `refused: true` with an empty answer and no citations; reason codes are diagnostics and never reach clients. Citations are checked by code (`packages/answer/src/verify.ts`): quotes are verbatim substrings of retrieved chunks and path and URL come from the stored chunk. The API has no CORS, authentication, rate limit or content security policy, and no public deployment exists. The GitHub Pages site (`packages/site`) is static and, by the `docs-site` spec, built only from repository files with no scripts required and no tracking.

## Decisions

- **Served by the API app (approach B).** One static HTML file is served by the Nest application at `/`, on the same origin as `/ask`, so no CORS is needed and the model key never reaches the browser. This fits the audience of a reference implementation: someone who runs the stack locally.
- **Not on GitHub Pages calling a hosted API (A).** It needs a public API, a database with the index and a paid model key open to the internet, and it would break the `docs-site` rule on external requests. Rejected for now.
- **Recorded demo on Pages (C) later.** Precomputed real answers need no key. The renderer is written as a plain function from a response object to the page so it can be reused; the demo itself is a separate change.
- **No framework.** Plain HTML, one script, one `fetch` call. All response text is inserted as text, never as HTML.
- **Quote, not passage.** The API returns only the quote. The page shows the quote and links to the law text. Returning the surrounding passage would change the response type and the citation spec, and is not needed now.
- **English interface, German content.** Interface text is English; answers and quotes are German and marked `lang="de"`.
- **Refusal is not an error.** A refusal is a correct outcome and is shown as such; transport and server failures are shown as errors with a retry.
- **Protections before non-local use.** Local use needs none beyond binding to the loopback address by default. Rate limit per client, a daily cap on model calls, a request timeout and a content security policy are required before the page is reachable on another address, and they are a separate pull request so that the page can be reviewed on its own.

## Risks

- Cost and quota drain if someone exposes the page publicly without the protections: mitigated by the loopback default and by documenting that the protections are a precondition.
- Prompt injection cannot forge a citation, since quotes are checked by code, so its worst effect is a refusal; the page must not suggest that an answer is legally correct.
- A reader may take an answer for legal advice: the notice is always visible, not only after an answer.
- The page script depends on the response shape; a test pins it to the exported `AnswerResponse` fields.
