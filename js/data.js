// Loads the company list and turns each CSV row into a plain object.

const REQUIRED = [
  'company_number', 'name', 'old_name', 'state',
  'incorporated', 'status', 'paid_up_capital_inr',
];

/** Minimal CSV parser that handles quoted fields, escaped quotes and CRLF. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (ch !== '\r') field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((f) => f.trim()));
}

export function toCompanies(csvText) {
  const [header = [], ...rows] = parseCsv(csvText);
  const missing = REQUIRED.filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`Company list is missing: ${missing.join(', ')}`);

  return rows.map((cells) => {
    const get = (col) => (cells[header.indexOf(col)] ?? '').trim();
    return {
      number: get('company_number'),
      name: get('name'),
      oldName: get('old_name'),
      state: get('state'),
      incorporated: get('incorporated'),
      status: get('status'),
      capital: Number(get('paid_up_capital_inr')),
    };
  });
}

export async function loadCompanies(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Company list returned ${res.status}`);
  return toCompanies(await res.text());
}
