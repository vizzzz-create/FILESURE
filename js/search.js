// The search engine. No page code in here, so it can be tested on its own.
//
// A query goes through four steps:
//   1. read      split into words; spot company numbers, states, years, statuses
//   2. match     compare each word with every word used in the company list
//   3. score     rank companies whose current OR old name contains those words
//   4. explain   say how the match was made, so the page can be honest about it

export const MAX_QUERY = 120;

const SYNONYMS = {
  pvt: 'private', pte: 'private', p: 'private',
  ltd: 'limited', ltda: 'limited', lmt: 'limited', lt: 'limited',
  ind: 'india',
};
// Words nearly every company has. They help ranking but never decide a match.
const GENERIC = new Set(['private', 'limited', 'india']);
const FILLER = new Set(['the', 'and', 'of', 'cin', 'company', 'co', 'm', 's', 'ms', 'messrs', 'in']);
const STATE_CODES = {
  up: 'Uttar Pradesh', rj: 'Rajasthan', tn: 'Tamil Nadu', wb: 'West Bengal', ka: 'Karnataka',
  tg: 'Telangana', ts: 'Telangana', mh: 'Maharashtra', kl: 'Kerala', gj: 'Gujarat', dl: 'Delhi',
};

const words = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/['’.]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const compact = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
const nameWords = (s) => words(s).map((w) => SYNONYMS[w] ?? w);

/** Number of single-letter slips between two words; a swapped pair counts once. */
export function distance(a, b, max = 3) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cur[j] = Math.min(cur[j], before[j - 2] + 1);
      }
    }
    before = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** Rough "how it sounds" key for Indian-English spellings (Vasundhara ~ Wasundara). */
export function sound(word) {
  return word
    .replace(/ph/g, 'f').replace(/ck|q/g, 'k').replace(/c(?!h)/g, 'k')
    .replace(/w/g, 'v').replace(/z/g, 's').replace(/ee|ea|y/g, 'i').replace(/oo|ou/g, 'u')
    .replace(/([bdgjkst])h/g, '$1').replace(/(.)\1+/g, '$1').replace(/a$/, '');
}

const allowedSlips = (len) => (len < 4 ? 0 : len < 6 ? 1 : len < 10 ? 2 : 3);

export function createSearch(companies) {
  const docs = companies.map((company) => ({
    company,
    number: compact(company.number),
    year: company.incorporated.slice(0, 4),
    names: [
      { words: nameWords(company.name), old: false },
      ...(company.oldName ? [{ words: nameWords(company.oldName), old: true }] : []),
    ],
  }));

  const vocab = new Set(docs.flatMap((d) => d.names.flatMap((n) => n.words)));
  // The first word is what identifies a company; the rest say what it does.
  const leading = new Set(docs.flatMap((d) => d.names.map((n) => n.words[0])));
  const states = [...new Set(companies.map((c) => c.state))];
  const statuses = [...new Set(companies.map((c) => c.status))]
    .sort((a, b) => (b === 'Active') - (a === 'Active') || a.localeCompare(b));
  const twins = new Map();
  for (const c of companies) twins.set(c.name, (twins.get(c.name) ?? 0) + 1);

  /** Words in the list that a typed word could mean, best kind of match only. */
  function matchWord(typed) {
    if (vocab.has(typed)) return { kind: 'exact', terms: new Map([[typed, 1]]) };

    const starts = [...vocab].filter((t) => t.startsWith(typed));
    if (starts.length) return { kind: 'prefix', terms: new Map(starts.map((t) => [t, 0.9])) };

    const limit = allowedSlips(typed.length);
    if (!limit) return null;
    const found = [];
    for (const term of vocab) {
      const slips = distance(typed, term, limit);
      if (slips <= limit && slips / Math.max(typed.length, term.length) <= 0.34) {
        found.push([term, 0.85 - slips * 0.1]);
      } else if (sound(typed) === sound(term)) {
        found.push([term, 0.75]);
      } else if (typed.length >= 5 && term.length > typed.length
        && distance(typed, term.slice(0, typed.length), 1) <= 1) {
        found.push([term, 0.65]);
      }
    }
    if (!found.length) return null;
    const best = Math.max(...found.map(([, q]) => q));
    return { kind: 'fuzzy', terms: new Map(found.filter(([, q]) => q >= best - 0.05)) };
  }

  /** "blue peak" -> "bluepeak" and "bluepeaktrading" -> "bluepeak trading". */
  function fixSpacing(tokens) {
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const a = tokens[i];
      const b = tokens[i + 1];
      if (b && !(vocab.has(a) && vocab.has(b)) && !GENERIC.has(b)) {
        const joined = a + b;
        const near = [...vocab].find((t) => t === joined
          || (joined.length >= 7 && distance(joined, t, 1) <= 1));
        if (near) { out.push(joined); i++; continue; }
      }
      if (!matchWord(a) && a.length >= 7) {
        const cut = [...a].findIndex((_, k) => k >= 4 && a.length - k >= 4
          && leading.has(a.slice(0, k)) && matchWord(a.slice(k))?.kind !== 'fuzzy' && matchWord(a.slice(k)));
        if (cut > 0) { out.push(a.slice(0, cut), a.slice(cut)); continue; }
      }
      out.push(a);
    }
    return out;
  }

  /** Pull state and status phrases out of the words, leaving the name. */
  function readContext(tokens) {
    const context = { state: null, status: null, year: null };
    let rest = [...tokens];
    const take = (phrase) => {
      const p = words(phrase);
      const at = rest.findIndex((_, i) => p.every((w, k) => rest[i + k] === w));
      if (at < 0) return false;
      rest.splice(at, p.length);
      return true;
    };
    context.state = take('new delhi') ? 'Delhi' : states.find(take) ?? null;
    context.status = statuses.find(take) ?? null;
    if (!context.status && take('struck off')) context.status = 'Strike Off';

    // Misspelt states, one word ("karnatka") or two ("west bangal").
    const nearState = (text) => states.find((s) => {
      const limit = Math.min(2, allowedSlips(text.length));
      return distance(text, s.toLowerCase(), limit) <= limit;
    });
    for (let i = 0; !context.state && i < rest.length - 1; i++) {
      const near = nearState(`${rest[i]} ${rest[i + 1]}`);
      if (near) { context.state = near; rest.splice(i, 2); }
    }

    rest = rest.filter((w, i) => {
      if (!context.year && /^(19|20)\d\d$/.test(w)) { context.year = w; return false; }
      // Two-letter codes only count after a name, so typing "ka" still finds Kaveriya.
      if (!context.state && i > 0 && STATE_CODES[w]) { context.state = STATE_CODES[w]; return false; }
      if (!context.state && w.length >= 5 && !matchWord(w)) {
        const near = nearState(w);
        if (near) { context.state = near; return false; }
      }
      return true;
    });
    return { context, rest };
  }

  function searchNumber(raw) {
    const typed = compact(raw).replace(/^CIN(?=[A-Z]?\d)/, '');
    const digits = typed.replace(/\D/g, '').length;
    const letters = typed.length - digits;
    if (digits < 5 || letters > 8 || typed.length > 25) return null;

    const direct = docs.filter((d) => d.number.includes(typed));
    if (direct.length) {
      return { kind: typed.length === 21 ? 'exact' : 'prefix', hits: direct.map((d) => ({ doc: d, score: 1 })) };
    }
    if (typed.length >= 17) {
      const near = docs.map((d) => ({ doc: d, slips: distance(typed, d.number, 3) })).filter((h) => h.slips <= 3);
      const best = Math.min(...near.map((h) => h.slips));
      if (near.length) {
        return { kind: 'fuzzy', hits: near.filter((h) => h.slips === best).map((h) => ({ doc: h.doc, score: 1 })) };
      }
    }
    return { kind: 'none', hits: [], length: typed.length };
  }

  /** Score one name against the query. Returns null when no useful word matched. */
  function scoreName(name, tokens) {
    let got = 0;
    let total = 0;
    let missed = 0;
    let lead = false;
    const used = new Set();
    for (const t of tokens) {
      const weight = GENERIC.has(t.text) ? 0.15 : 1;
      total += weight;
      let best = 0;
      let bestAt = -1;
      name.words.forEach((w, i) => {
        const q = t.match?.terms.get(w) ?? 0;
        if (q > best && !used.has(i)) { best = q; bestAt = i; }
      });
      if (bestAt >= 0) {
        used.add(bestAt);
        got += best * weight;
        if (bestAt === 0 && t.text.length >= 3) lead = true;
      } else if (t.required) missed++;
    }
    if (!used.size) return null;
    const extra = name.words.filter((w, i) => !used.has(i));
    const extraCost = extra.reduce((n, w) => n + (GENERIC.has(w) ? 0.01 : 0.03), 0);
    const same = name.words.length === tokens.length && tokens.every((t, i) => t.text === name.words[i]);
    const score = got / total + (same ? 0.2 : 0) + (lead ? 0.05 : 0) - extraCost - (name.old ? 0.04 : 0);
    return { score, missed, lead, old: name.old, marks: [...used].map((i) => name.words[i]) };
  }

  function rank(hits) {
    return hits.sort((a, b) => b.score - a.score
      || a.doc.company.name.localeCompare(b.doc.company.name)
      || (b.doc.company.status === 'Active') - (a.doc.company.status === 'Active')
      || a.doc.company.state.localeCompare(b.doc.company.state)
      || a.doc.company.incorporated.localeCompare(b.doc.company.incorporated));
  }

  const present = (hits) => rank(hits).map((h) => ({
    company: h.doc.company,
    viaOldName: Boolean(h.old),
    marks: h.marks ?? [],
    twins: twins.get(h.doc.company.name),
  }));

  /**
   * kind: all      nothing typed, whole list
   *       exact    typed words found as they are
   *       fuzzy    found after allowing for spelling; `readAs` says how it was read
   *       partial  the company's main word matched but `missing` words did not
   *       none     nothing suitable; `missing` and `tryWords` help the next attempt
   *       unreadable  no letters or digits we can search
   */
  function search(input) {
    const trimmed = String(input ?? '').trim().replace(/\s+/g, ' ');
    const truncated = trimmed.length > MAX_QUERY;
    const query = trimmed.slice(0, MAX_QUERY);
    const base = { query, truncated, results: [], readAs: null, missing: [], tryWords: [], context: {}, byNumber: false };

    if (!query) return { ...base, kind: 'all', results: present(docs.map((doc) => ({ doc, score: 0 }))) };
    if (!/[a-z0-9]/i.test(query.normalize('NFKD'))) return { ...base, kind: 'unreadable' };

    const byNumber = searchNumber(query);
    if (byNumber?.hits.length) {
      return {
        ...base,
        byNumber: true,
        kind: byNumber.kind === 'fuzzy' ? 'fuzzy' : 'exact',
        readAs: byNumber.kind === 'fuzzy' && byNumber.hits.length === 1 ? byNumber.hits[0].doc.company.number : null,
        results: present(byNumber.hits),
      };
    }

    const { context, rest } = readContext(words(query));
    const numbers = rest.filter((w) => w.replace(/\D/g, '').length >= 5).map((w) => w.toUpperCase());
    let typed = rest.filter((w) => !numbers.includes(w.toUpperCase()));
    if (typed.some((w) => !FILLER.has(w))) typed = typed.filter((w) => !FILLER.has(w));
    // A lone "p" is someone starting to type; "(P) Ltd" is an abbreviation.
    const synonym = (w, i) => (i > 0 ? SYNONYMS[w] ?? w : w === 'p' || w === 'ind' ? w : SYNONYMS[w] ?? w);
    typed = fixSpacing(typed.map(synonym));

    const tokens = typed.map((text) => {
      const match = matchWord(text);
      // "privat" or "limted" should be as unimportant as the word it stands for.
      const onlyGeneric = match && [...match.terms.keys()].every((t) => GENERIC.has(t));
      return { text: onlyGeneric && match.terms.size === 1 ? [...match.terms.keys()][0] : text, typed: text, match };
    });
    const hasRealWord = tokens.some((t) => !GENERIC.has(t.text));
    for (const t of tokens) t.required = !hasRealWord || !GENERIC.has(t.text);

    const pool = docs.filter((d) => (!context.state || d.company.state === context.state)
      && (!context.status || d.company.status === context.status)
      && (!context.year || d.year === context.year)
      && numbers.every((n) => d.number.includes(n)));

    const hits = [];
    if (!tokens.length) {
      if (context.state || context.status || context.year) hits.push(...pool.map((doc) => ({ doc, score: 0, missed: 0 })));
    } else {
      for (const doc of pool) {
        const scored = doc.names.map((n) => scoreName(n, tokens)).filter(Boolean)
          .sort((a, b) => a.missed - b.missed || b.score - a.score)[0];
        if (!scored) continue;
        // "Infra India" and "Infra (India)" are different companies: exact typing wins.
        if (doc.company.name.toLowerCase() === query.toLowerCase()) scored.score += 0.01;
        hits.push({ doc, ...scored });
      }
    }

    const full = hits.filter((h) => h.missed === 0);
    if (full.length) {
      const fuzzy = tokens.some((t) => t.match?.kind === 'fuzzy' && t.required);
      const top = rank(full)[0];
      const readAs = fuzzy
        ? tokens.filter((t) => t.required).map((t) => {
          if (t.match.kind !== 'fuzzy') return t.typed;
          return [...t.match.terms.entries()].sort((a, b) => b[1] - a[1]).map(([w]) => w)
            .find((w) => top.marks.includes(w)) ?? t.typed;
        }).join(' ')
        : null;
      return { ...base, context, kind: fuzzy ? 'fuzzy' : 'exact', readAs, results: present(full) };
    }

    const missing = [
      ...tokens.filter((t) => t.required && !t.match).map((t) => t.typed),
      ...numbers.filter((n) => !docs.some((d) => d.number.includes(n))),
    ];
    const partial = hits.filter((h) => h.lead);
    if (partial.length) {
      const fewest = Math.min(...partial.map((h) => h.missed));
      return { ...base, context, kind: 'partial', missing, results: present(partial.filter((h) => h.missed === fewest)) };
    }
    const tryWords = tokens.filter((t) => t.required && t.match).map((t) => [...t.match.terms.keys()][0]);
    return { ...base, context, kind: 'none', missing, tryWords, byNumber: Boolean(byNumber), numberLength: byNumber?.length };
  }

  return { search, states: states.sort(), statuses, total: companies.length };
}
