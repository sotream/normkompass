export const PAGE_CSS = `  body { font: 1rem/1.5 system-ui, sans-serif; color: #1a1a1a; background: #fff; max-width: 46rem; margin: 0 auto; padding: 1rem; }
  .notice { border: 2px solid #1a1a1a; padding: .5rem .75rem; background: #fff8dc; }
  textarea { width: 100%; box-sizing: border-box; font: inherit; padding: .5rem; border: 2px solid #1a1a1a; }
  button { font: inherit; padding: .4rem .9rem; border: 2px solid #1a1a1a; background: #fff; color: #1a1a1a; cursor: pointer; }
  button:disabled { color: #595959; border-color: #595959; cursor: not-allowed; }
  :focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; }
  #counter, #stand { color: #444; font-size: .9rem; }
  #result.refusal { border-left: 6px solid #1a1a1a; padding-left: .75rem; }
  #result.error { border-left: 6px dashed #8a1c1c; padding-left: .75rem; }
  #result h2:focus { outline: none; }
  blockquote { margin: .5rem 0 1rem 0; padding-left: .75rem; border-left: 3px solid #888; }
  mark { background: #ffe97a; color: #1a1a1a; }
  ul.examples { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: .5rem; }
`;

export const PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Normkompass: ask the law</title>
<link rel="stylesheet" href="/page/style.css">
</head>
<body>
<main>
<h1>Normkompass</h1>
<p class="notice" role="note"><strong>Not legal advice.</strong> A demo corpus of five German federal laws; answers can be wrong or out of date. <span id="stand"></span></p>
<form id="ask-form">
  <label for="question">Your question (German works best)</label>
  <textarea id="question" rows="4" aria-describedby="counter"></textarea>
  <p id="counter"></p>
  <button id="send" type="submit">Ask</button>
  <span class="hint" id="hint"> or press Ctrl/Cmd+Enter</span>
</form>
<p id="examples-label">Example questions:</p>
<ul class="examples" aria-labelledby="examples-label">
  <li><button type="button" data-example="Wann gilt ein Landfahrzeug als neu?">Wann gilt ein Landfahrzeug als neu?</button></li>
  <li><button type="button" data-example="Wie hoch ist der gesetzliche Mindestlohn pro Stunde?">Wie hoch ist der gesetzliche Mindestlohn pro Stunde?</button></li>
</ul>
<p id="status" role="status"></p>
<section id="result" aria-live="polite" aria-label="Result"></section>
<noscript><p>This page needs JavaScript to send a question.</p></noscript>
</main>
<script type="module" src="/page/client.js"></script>
</body>
</html>
`;
