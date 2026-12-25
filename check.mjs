// Checks every story in stories.js for missing parts. Run: node check.mjs
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const S = vm.runInNewContext(readFileSync(new URL('stories.js', import.meta.url), 'utf8') + ';S', {});
const errors = [], seen = new Set(), date = /^\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/;
const need = (ok, id, msg) => { if (!ok) errors.push(`${id}: ${msg}`); };
for (const s of S) {
  const id = s.id || '(no id)', html = `${s.t} ${s.d} ${s.hero || ''} ${s.b} ${(s.g || []).join(' ')}`;
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) && !['home', 'how-we-work'].includes(id), id, 'id must be lowercase words joined by hyphens');
  need(!seen.has(id), id, 'id is used twice'); seen.add(id);
  for (const k of ['cat', 'fig', 'cap', 't', 'd', 'b']) need(typeof s[k] === 'string' && s[k].trim(), id, `missing ${k}`);
  for (const k of ['date', 'checked']) need(date.test(s[k] || ''), id, `${k} must look like 25 December 2026`);
  need(s.g?.length === 3 && s.g.every(x => x.trim()), id, 'needs three "What it means for you" lines');
  need(s.s?.length >= 2, id, 'needs at least two sources');
  for (const [name, url] of s.s || []) need(name && /^https:\/\//.test(url || ''), id, `bad source: ${name}`);
  need(/The side you may have missed/.test(s.b || ''), id, 'missing "The side you may have missed"');
  need(!/<script|<iframe|<img|javascript:|\bon\w+=/i.test(html), id, 'contains code or images that are not allowed');
  need(!/\bTO ADD\b|\bTODO\b|undefined|NaN/.test(html), id, 'contains an unfinished gap');
  for (const tag of ['p', 'ul', 'li', 'h2', 'b']) need((html.match(new RegExp(`<${tag}[ >]`, 'g')) || []).length === (html.match(new RegExp(`</${tag}>`, 'g')) || []).length, id, `unbalanced <${tag}>`);
}
need(S.filter(s => s.lead).length === 1, 'site', 'exactly one story must be the lead');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`${S.length} stories passed.`);
