import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toCompanies, parseCsv } from '../js/data.js';
import { createSearch, distance, MAX_QUERY } from '../js/search.js';

const companies = toCompanies(readFileSync(new URL('../data/companies.csv', import.meta.url), 'utf8'));
const { search } = createSearch(companies);
const names = (q) => search(q).results.map((r) => r.company.name);
const lead = (q) => names(q)[0]?.split(' ').slice(0, 2).join(' ');

test('every company is found first by its own number', () => {
  for (const c of companies) assert.equal(search(c.number).results[0].company, c);
});

test('every company is found by its exact name, along with all its twins and no others above them', () => {
  for (const c of companies) {
    const twins = companies.filter((x) => x.name === c.name).length;
    assert.ok(names(c.name).slice(0, twins).every((n) => n === c.name), c.name);
  }
});

test('every renamed company is found by its old name', () => {
  for (const c of companies.filter((x) => x.oldName)) {
    assert.ok(search(c.oldName).results.some((r) => r.company === c && r.viaOldName), c.oldName);
  }
});

test('one slip anywhere in the first word still finds the company', () => {
  const missed = [];
  for (const brand of new Set(companies.map((c) => c.name.split(' ')[0]))) {
    for (let i = 0; i < brand.length; i++) {
      const variants = [
        brand.slice(0, i) + brand.slice(i + 1),
        brand.slice(0, i) + 'e' + brand.slice(i + 1),
        brand.slice(0, i) + brand[i] + brand.slice(i),
        i ? brand.slice(0, i - 1) + brand[i] + brand[i - 1] + brand.slice(i + 1) : brand,
      ];
      for (const v of variants) if (!names(v).some((n) => n.startsWith(brand))) missed.push(`${v} (${brand})`);
    }
  }
  assert.deepEqual(missed, []);
});

test('real-world misspellings', () => {
  const cases = {
    'chandrika textile': 'Chandika Textiles', 'wasundara chemical pvt ltd': 'Vasundhra Chemicals',
    'qulion agro': 'Quillon Agro', 'zefirus foods': 'Zephyrus Foods', 'blue peak trading': 'Bluepeak Trading',
    bluepeaktrading: 'Bluepeak Trading', 'kaveriya trading (india) (p) ltd': 'Kaveriya Trading',
    'textiles chandika': 'Chandika Textiles',
  };
  for (const [q, want] of Object.entries(cases)) assert.equal(lead(q), want, q);
});

test('company number: spaces, part of it, and a typo', () => {
  assert.equal(search('u63241 up 2023 ptc 100000').results.length, 1);
  assert.equal(search('100274').results[0].company.number, 'U63583TN2003PTC100274');
  assert.equal(search('U63241UP2023PTC10000O').readAs, 'U63241UP2023PTC100000');
});

test('state, status and year typed with the name narrow the results', () => {
  assert.ok(search('bluepeak karnatka').results.every((r) => r.company.state === 'Karnataka'));
  assert.ok(search('bluepeak west bangal').results.every((r) => r.company.state === 'West Bengal'));
  assert.equal(search('indrayani chemicals rajasthan 2014').results.length, 1);
});

test('names that are not on the list find nothing', () => {
  for (const q of ['tata', 'Reliance Industries Ltd', 'infosys', 'mahindra', 'wipro', 'adani', 'Reliance Textiles',
    'U99999UP2023PTC999999', 'x'.repeat(5000), 'the', '<b>x</b>', 'zzzz']) {
    const r = search(q);
    assert.equal(r.kind, 'none', `${q.slice(0, 30)} gave ${r.results.length}`);
  }
});

test('says so when only part of the query matched', () => {
  const r = search('Bluepeak Motors');
  assert.equal(r.kind, 'partial');
  assert.deepEqual(r.missing, ['motors']);
});

test('empty, symbols, other scripts and very long input', () => {
  assert.equal(search('   ').results.length, 600);
  assert.equal(search('!!!').kind, 'unreadable');
  assert.equal(search('रिलायंस').kind, 'unreadable');
  const long = search(`Bluepeak ${'trading '.repeat(500)}`);
  assert.ok(long.truncated && long.query.length <= MAX_QUERY);
});

test('helpers', () => {
  assert.equal(distance('abcd', 'abdc'), 1);
  assert.deepEqual(parseCsv('a,b\r\n"x, ""y""",z\r\n'), [['a', 'b'], ['x, "y"', 'z']]);
});
