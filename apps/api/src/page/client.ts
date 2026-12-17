/**
 * Browser side of the question page. All text from the API is inserted with `textContent`, never as
 * HTML, and the only request goes to the page's own origin.
 */
import { MAX_QUESTION_LENGTH, remaining, toView, type Outcome, type View } from './view.js';

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing element #${id}`);
  return element;
}

function el(tag: string, text?: string, lang?: string): HTMLElement {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (lang) node.lang = lang;
  return node;
}

const form = byId('ask-form') as HTMLFormElement;
const input = byId('question') as HTMLTextAreaElement;
const send = byId('send') as HTMLButtonElement;
const counter = byId('counter');
const status = byId('status');
const result = byId('result');
const notice = byId('stand');

function heading(text: string): HTMLElement {
  const h = el('h2', text);
  h.tabIndex = -1;
  return h;
}

function retry(): HTMLElement {
  const button = el('button', 'Try again') as HTMLButtonElement;
  button.type = 'button';
  button.addEventListener('click', () => {
    form.requestSubmit();
  });
  return button;
}

function show(view: View): void {
  result.replaceChildren();
  let focus: HTMLElement;
  if (view.kind === 'answer') {
    focus = heading('Answer');
    result.append(focus, el('p', view.answer, 'de'));
    const list = el('ol');
    list.className = 'citations';
    for (const c of view.citations) {
      const item = el('li');
      const label = el('strong', c.label, 'de');
      item.append(label);
      if (c.url) {
        const link = el('a', 'Law text') as HTMLAnchorElement;
        link.href = c.url;
        link.rel = 'noopener noreferrer';
        item.append(' ', link);
      }
      const quote = el('blockquote', undefined, 'de');
      quote.append('“', el('mark', c.quote), '”');
      item.append(quote);
      list.append(item);
    }
    result.append(el('h3', 'Citations'), list);
    notice.textContent = view.stand ? `Stand: ${view.stand}` : '';
  } else {
    const isRefusal = view.kind === 'refusal';
    result.className = isRefusal ? 'refusal' : 'error';
    focus = heading(`${isRefusal ? 'ℹ Refusal: ' : '⚠ Error: '}${view.title}`);
    result.append(focus, el('p', view.message));
    if (!isRefusal) result.append(retry());
    notice.textContent = '';
  }
  if (view.kind === 'answer') result.className = 'answer';
  focus.focus();
}

async function ask(question: string): Promise<Outcome> {
  try {
    const response = await fetch('/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
    });
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = undefined;
    }
    return { status: response.status, body };
  } catch {
    return { unreachable: true };
  }
}

function update(): void {
  const left = remaining(input.value);
  counter.textContent = left >= 0 ? `${left} characters left` : `${-left} characters too many`;
  send.disabled = input.value.trim() === '' || left < 0;
}

input.addEventListener('input', update);
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) form.requestSubmit();
});
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-example]')) {
  button.addEventListener('click', () => {
    input.value = button.dataset.example ?? '';
    update();
    input.focus();
  });
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const question = input.value.trim();
  if (question === '' || question.length > MAX_QUESTION_LENGTH || send.disabled) return;
  send.disabled = true;
  input.readOnly = true;
  result.replaceChildren();
  status.textContent = 'Searching the law and checking quotes…';
  void ask(question).then((outcome) => {
    status.textContent = '';
    input.readOnly = false;
    update();
    show(toView(outcome));
  });
});
update();
