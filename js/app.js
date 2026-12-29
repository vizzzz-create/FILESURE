// Connects the page to the search engine. State lives in the URL so a search can be shared.
import { loadCompanies } from './data.js';
import { createSearch, MAX_QUERY } from './search.js';

const PAGE = 25;
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  // Text always goes in as text, never HTML, so typed input cannot run as code.
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c !== null && c !== undefined));
  return node;
};
const plural = (n, one, many) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;
const count = (n) => plural(n, 'company', 'companies');
const clip = (s, n = 60) => (s.length > n ? `${s.slice(0, n)}…` : s);
const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');

const params = new URLSearchParams(location.search);
const view = {
  q: params.get('q') ?? '',
  state: params.get('state') ?? '',
  status: params.get('status') ?? '',
  shown: PAGE,
};
let engine;

function money(n) {
  if (!Number.isFinite(n)) return 'Not given';
  const f = (v) => v.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  if (n >= 1e7) return `₹${f(n / 1e7)} crore`;
  if (n >= 1e5) return `₹${f(n / 1e5)} lakh`;
  return `₹${f(n)}`;
}
function date(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? 'Not given'
    : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

function set(changes) {
  Object.assign(view, { shown: PAGE }, changes);
  if ('q' in changes && $('q').value !== view.q) $('q').value = view.q;
  const url = new URLSearchParams();
  if (view.q.trim()) url.set('q', view.q.trim().slice(0, MAX_QUERY));
  if (view.state) url.set('state', view.state);
  if (view.status) url.set('status', view.status);
  history.replaceState(null, '', url.size ? `?${url}` : location.pathname);
  render();
}

const action = (label, changes) => el('button', {
  type: 'button', className: 'button', textContent: label, onclick: () => { set(changes); $('q').focus({ preventScroll: true }); },
});

function marked(text, marks) {
  const norm = (w) => ({ pvt: 'private', ltd: 'limited' }[w.toLowerCase()] ?? w.toLowerCase());
  return text.split(/([A-Za-z0-9]+)/).filter(Boolean)
    .map((part) => (marks.includes(norm(part)) ? el('mark', { textContent: part }) : part));
}

function row({ company: c, viaOldName, marks }) {
  const copy = el('button', { type: 'button', className: 'copy', textContent: 'Copy' });
  copy.setAttribute('aria-label', `Copy company number ${c.number}`);
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(c.number); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Could not copy'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1600);
  };
  const fact = (label, value, className = '') => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: value, className }));
  return el('article', { className: 'row' },
    el('div', {},
      el('h2', {}, ...(viaOldName ? [c.name] : marked(c.name, marks))),
      c.oldName ? el('p', { className: 'old' }, 'Old name: ', ...(viaOldName ? marked(c.oldName, marks) : [c.oldName])) : null,
      el('div', { className: 'number' }, el('span', { textContent: c.number }), copy)),
    el('dl', {},
      fact('State', c.state),
      fact('Registered', date(c.incorporated)),
      fact('Paid-up capital', money(c.capital)),
      fact('Status', c.status, `status s-${slug(c.status)}`)));
}

/** Rows with exactly the same name sit in one box with a note, so twins are never missed. */
function list(results) {
  const groups = [];
  for (const r of results) {
    const last = groups.at(-1);
    if (last && last[0].company.name === r.company.name) last.push(r);
    else groups.push([r]);
  }
  const head = el('div', { className: 'head', ariaHidden: 'true' },
    ...['Company', 'State', 'Registered', 'Paid-up capital', 'Status'].map((t) => el('span', { textContent: t })));
  return [head, ...groups.map((g) => {
    const { twins } = g[0];
    const { name } = g[0].company;
    let note = null;
    if (g.length > 1 && g.length === twins) {
      note = el('p', {}, `${twins} different companies have this exact name. Compare the state, date and company number.`);
    } else if (g.length < twins) {
      // Some twins are hidden by a filter, by "show more", or because an old name was searched.
      note = el('p', {}, `${twins} different companies are called ${name}. `, el('button', {
        type: 'button', className: 'link', textContent: `Show all ${twins}`,
        onclick: () => { set({ q: name, state: '', status: '' }); $('q').focus({ preventScroll: true }); },
      }));
    }
    return el('section', { className: 'group' }, note, ...g.map(row));
  })];
}

function describe(result, n) {
  const typed = `“${clip(result.query)}”`;
  const strong = (t) => el('strong', { textContent: t });
  const lines = [];
  if (result.truncated) lines.push(el('p', {}, `That was very long, so only the first ${MAX_QUERY} characters were searched.`));
  if (n) {
    if (result.kind === 'all') lines.push(el('p', {}, strong(count(n)), view.state || view.status ? ' match your filters' : ' on the list, A to Z'));
    if (result.kind === 'exact') lines.push(el('p', {}, strong(count(n)), ` found for ${typed}`));
    if (result.kind === 'fuzzy') {
      lines.push(el('p', {}, 'Nothing is spelt exactly like ', typed, '. ',
        ...(result.readAs ? ['Showing ', strong(count(n)), ' for ', strong(result.readAs), '.'] : ['Showing the closest: ', strong(count(n)), '.'])));
    }
    if (result.kind === 'partial') {
      lines.push(el('p', {}, strong(`No company matches all of ${typed}.`),
        result.missing.length ? ` No name contains “${clip(result.missing.join(' '), 40)}”.` : '',
        ` Showing ${count(n)} that match part of it.`));
    }
  }
  return lines;
}

function emptyBox(result) {
  const typed = `“${clip(result.query)}”`;
  const box = (title, text, tips, actions) => el('div', { className: 'empty' },
    el('h2', { textContent: title }), el('p', { textContent: text }),
    tips.length ? el('ul', {}, ...tips.map((t) => el('li', { textContent: t }))) : null,
    el('div', { className: 'actions' }, ...actions));
  const clearSearch = action('Clear search', { q: '', state: '', status: '' });

  if (result.results.length) {
    const where = [view.status && `status ${view.status}`, view.state && `state ${view.state}`].filter(Boolean).join(' and ');
    const only = (key) => result.results.filter((r) => r.company[key] === view[key]).length;
    return box('Your filters hide every match', `${count(result.results.length)} found, but none with ${where}.`, [], [
      action(`Remove filters and show ${result.results.length}`, { state: '', status: '' }),
      ...(view.state && view.status && only('status') ? [action(`Any state (${only('status')})`, { state: '' })] : []),
      ...(view.state && view.status && only('state') ? [action(`Any status (${only('state')})`, { status: '' })] : []),
    ]);
  }
  if (result.kind === 'unreadable') {
    return box('Type a name in English letters', 'Names on this list use English letters, and company numbers use letters and digits.', [], [clearSearch]);
  }
  if (result.byNumber) {
    const length = result.numberLength;
    return box(`No company has the number ${typed}`,
      length === 21 ? 'It has the right number of characters, but it is not on this list.'
        : `A full company number has 21 characters. This one has ${length}.`,
      ['Check it against the certificate or letterhead', 'Or search by company name instead'], [clearSearch]);
  }
  const { state, status, year } = result.context;
  const context = [state, status, year].filter(Boolean).join(', ');
  const tryQuery = result.tryWords.join(' ');
  const actions = [];
  if (tryQuery && tryQuery !== result.query.toLowerCase()) {
    const found = engine.search(tryQuery).results.length;
    if (found) actions.push(action(`Search “${tryQuery}” (${found})`, { q: tryQuery, state: '', status: '' }));
  }
  actions.push(clearSearch);
  return box(`No company found for ${typed}`,
    result.missing.length ? `No name on this list is close to “${clip(result.missing.join(' '), 40)}”.`
      : context ? `Nothing with that name also matches ${context}.` : 'No single company has all of these words in its name.',
    ['Type only the first word of the name', 'Try an old name, if the company was renamed', 'Use the company number from an invoice or letterhead'],
    actions);
}

function renderFilters(results) {
  const tally = (key, other) => {
    const n = {};
    let total = 0;
    for (const { company } of results) {
      if (view[other] && company[other] !== view[other]) continue;
      n[company[key]] = (n[company[key]] ?? 0) + 1;
      total++;
    }
    return { n, total };
  };
  const byState = tally('state', 'status');
  $('state').replaceChildren(
    el('option', { value: '', textContent: `All states (${byState.total})` }),
    ...engine.states.map((s) => el('option', { value: s, textContent: `${s} (${byState.n[s] ?? 0})` })));
  $('state').value = view.state;

  const byStatus = tally('status', 'state');
  for (const input of $('status').querySelectorAll('input')) {
    input.checked = input.value === view.status;
    input.nextElementSibling.querySelector('small').textContent = input.value ? byStatus.n[input.value] ?? 0 : byStatus.total;
  }
}

function render() {
  const result = engine.search(view.q);
  const visible = result.results.filter(({ company }) => (!view.state || company.state === view.state)
    && (!view.status || company.status === view.status));

  $('clear').hidden = !view.q;
  $('examples').hidden = Boolean(view.q.trim());
  renderFilters(result.results);
  $('summary').replaceChildren(...describe(result, visible.length));
  if (!visible.length) $('summary').append(el('span', { className: 'sr', textContent: 'No companies to show.' }));
  $('results').replaceChildren(...(visible.length ? list(visible.slice(0, view.shown)) : [emptyBox(result)]));

  const left = visible.length - view.shown;
  $('more').hidden = left <= 0;
  $('more').textContent = `Show ${Math.min(PAGE, left)} more of ${visible.length}`;
}

function buildStatusFilter() {
  $('status').replaceChildren(...['', ...engine.statuses].flatMap((s) => {
    const id = `status-${slug(s) || 'any'}`;
    const label = el('label', { htmlFor: id }, s || 'Any', el('small'));
    return [el('input', { type: 'radio', name: 'status', id, value: s, onchange: () => set({ status: s }) }), label];
  }));
}

async function start() {
  $('results').replaceChildren();
  $('summary').textContent = 'Loading the company list…';
  try {
    engine = createSearch(await loadCompanies('data/companies.csv'));
  } catch (error) {
    console.error(error);
    $('summary').textContent = '';
    $('results').replaceChildren(el('div', { className: 'empty' },
      el('h2', { textContent: 'The company list did not load' }),
      el('p', { textContent: 'Check your internet connection, then try again.' }),
      el('div', { className: 'actions' }, el('button', { type: 'button', className: 'button', textContent: 'Try again', onclick: start }))));
    return;
  }
  // Ignore filter values in a hand-edited link that do not exist.
  if (!engine.states.includes(view.state)) view.state = '';
  if (!engine.statuses.includes(view.status)) view.status = '';
  buildStatusFilter();
  $('filters').hidden = false;
  render();
}

$('q').value = view.q;
$('q').addEventListener('input', (e) => { view.q = e.target.value; if (engine) set({ q: view.q }); });
$('form').addEventListener('submit', (e) => { e.preventDefault(); $('q').blur(); });
$('clear').addEventListener('click', () => { set({ q: '' }); $('q').focus(); });
$('examples').addEventListener('click', (e) => { if (engine && e.target.dataset.q) set({ q: e.target.dataset.q }); });
$('state').addEventListener('change', (e) => set({ state: e.target.value }));
$('more').addEventListener('click', () => {
  const next = $('results').querySelectorAll('.row').length;
  view.shown += PAGE;
  render();
  const first = $('results').querySelectorAll('.row')[next]?.querySelector('.copy');
  first?.focus({ preventScroll: true });
});
start();
