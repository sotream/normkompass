## 1. Page

- [x] 1.1 Add the static page and a render function from an `AnswerResponse` to the page content, with tests for a cited answer, a refusal, markup in text and each error state
- [x] 1.2 Serve the page at the root address from the API application, with a test that the page is returned and shows the notice
- [ ] 1.3 Make the page accessible (label, announced results, focus, contrast, language marks) and record a manual keyboard and screen reader check in the pull request
  - Accessibility markup is implemented. The manual keyboard and screen reader check was **not performed**: it was
    left to the owner, who chose to archive without it.
- [x] 1.4 Listen on the loopback address by default, with a test

## 2. Protections

- [x] 2.1 Rate limit per client with a test that the model is not called over the limit
- [x] 2.2 Daily cap on model calls with a test
- [x] 2.3 Request timeout, request body size limit and content security policy with tests

## 3. Wrap-up

- [x] 3.1 Update the README: the page and how to start it for local use, the user interface removed from "Out of scope for v1", the protections stated as a precondition for non-local use
- [x] 3.2 Run `openspec archive web-ui`, keeping the Purpose section filled
