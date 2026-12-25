// Builds the site's pages from stories.js and src/. Run: node build.mjs
// Private preview, all stories in one file: node build.mjs --preview <folder>
import {readFileSync, writeFileSync, mkdirSync, rmSync} from 'node:fs';
import vm from 'node:vm';
const SITE = 'https://theunheardside.github.io', NAME = 'The Unheard Side';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const S = vm.runInNewContext(read('stories.js') + ';S', {});
const [css, galah, about, js] = ['style.css', 'galah.svg', 'about.html', 'site.js'].map(f => read('src/' + f));
const preview = process.argv[2] === '--preview' && process.argv[3];
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const iso = d => new Date(d + ' UTC').toISOString().slice(0, 10);
const FONT = 'https://fonts.googleapis.com/css2?family=Gabarito:wght@500;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap';

// Links differ between the real pages (separate files) and the preview (one file).
const links = base => preview
  ? {home: '#home', how: '#how-we-work', story: s => '#' + s.id}
  : {home: base || './', how: base + 'how-we-work.html', story: s => `${base}stories/${s.id}.html`};

const header = l => `<header><div class="w"><a class="logo" href="${l.home}">${NAME}</a><nav aria-label="Main"><a href="${l.home}">Stories</a><a href="${l.how}">How we work</a></nav></div></header>`;
const footer = l => `<footer><div class="w"><p>${NAME}, published by evanj. Written with AI from the sources linked on each story. Not an emergency warning service.</p><a href="${l.how}">How we work</a></div></footer>`;
const card = (s, big, l) => `<a class="card${s.y ? ' y' : ''}${big ? ' big' : ''}" data-cat="${s.cat}"${s.lead ? ' data-lead="1" hidden' : ''} href="${l.story(s)}"><div class="fig"><strong>${s.fig}</strong><span>${s.cap}</span></div><p class="meta">${s.cat}</p><h2>${s.t}</h2><p>${s.d}</p></a>`;
const home = l => {
  const lead = S.find(s => s.lead), n = S.length - 1, wide = [0, Math.min(n, 4), 2][n % 3];
  let i = -1;
  const cards = S.map(s => { if (!s.lead) i++; return card(s, !s.lead && (i < 2 ? i < wide : i >= n - (wide - 2)), l); });
  const cats = ['All stories', ...new Set(S.map(s => s.cat))];
  return `<div class="hero"><div class="w"><div class="t"><p class="meta">${lead.cat}, ${lead.date}</p><h1><a href="${l.story(lead)}">${lead.t}</a></h1><p>${lead.hero || lead.d}</p><a class="go" href="${l.story(lead)}">Read the story</a></div>
${galah}</div></div>
<div class="w"><div id="filters" role="group" aria-label="Filter stories by topic">${cats.map((c, k) => `<button data-c="${c}" aria-pressed="${!k}">${c}</button>`).join('')}</div>
<div id="grid">${cards.join('\n')}</div></div>`;
};
const story = (s, l) => `<div class="top"><div class="w"><a class="back" href="${l.home}">All stories</a><p class="meta">${s.cat}, <time datetime="${iso(s.date)}">${s.date}</time></p><h1>${s.t}</h1><p>${s.d}</p></div></div>
<div class="w body"><article>${s.b}</article><aside><div class="gen"><h2>What it means for you</h2>${['Gen Z', 'Millennials', 'Gen X'].map((n, i) => `<p><b>${n}</b>${s.g[i]}</p>`).join('')}</div><div class="src"><h2>Sources</h2><ul>${s.s.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul><p class="note">Written with AI, and checked by AI against these sources on ${s.checked}. Approved by evanj.</p></div></aside></div>`;
const how = l => `<div class="top"><div class="w"><a class="back" href="${l.home}">All stories</a><h1>How we work</h1><p>Current stories, told from the side that gets less attention, with something useful at the end.</p></div></div>
<div class="w"><div class="about">${about}</div></div>`;

const page = ({title, desc, path, body, base = '', ld, extra = ''}) => `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${path}">
<meta property="og:site_name" content="${NAME}"><meta property="og:type" content="${ld ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}/${path}"><meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}<link rel="stylesheet" href="${FONT}">
<link rel="stylesheet" href="${base}style.css">${extra}
</head><body>
${header(links(base))}
<main id="main">
${body}
</main>
${footer(links(base))}
<script src="${base}site.js"></script></body></html>
`;

if (preview) {
  const l = links(''), old = Object.fromEntries(S.filter(s => s.old).map(s => [s.old, s.id]));
  mkdirSync(preview, {recursive: true});
  writeFileSync(preview + '/index.html', `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${NAME}</title>
<meta name="claude:search" content="A magazine-style news and ideas website called The Unheard Side. Readers browse current Australian stories, under-reported world stories and practical ideas, filter them by topic, and open each article with its sources. Bright yellow and pink look with a large illustrated galah. Also a blog, online magazine or news site draft.">
<link rel="stylesheet" href="${FONT}"><style>${css}</style></head><body>
${header(l)}<main id="main" tabindex="-1" style="outline:none">
<section data-v="home">${home(l)}</section>
${S.map(s => `<section data-v="${s.id}" hidden>${story(s, l)}</section>`).join('\n')}
<section data-v="how-we-work" hidden>${how(l)}</section>
</main>${footer(l)}
<script>${js}
{const old=${JSON.stringify(old)},V=[...document.querySelectorAll('[data-v]')],go=f=>{let h=location.hash.slice(1);h=old[h]||h;const v=V.find(x=>x.dataset.v===h)||V[0];V.forEach(x=>x.hidden=x!==v);if(f!==true)scrollTo(0,0)};addEventListener('hashchange',go);go(true)}</script></body></html>
`);
  console.log(`Preview written to ${preview}/index.html`);
} else {
  const put = (f, x) => writeFileSync(new URL(f, import.meta.url), x);
  rmSync(new URL('stories', import.meta.url), {recursive: true, force: true});
  mkdirSync(new URL('stories', import.meta.url));
  const moved = Object.fromEntries(S.filter(s => s.old).map(s => [s.old, `stories/${s.id}.html`]).concat([['how-we-work', 'how-we-work.html']]));
  put('style.css', css); put('site.js', js);
  put('index.html', page({title: `${NAME}: Australian news and untold world stories`, desc: 'Current Australian stories, under-reported world news and practical ideas, with sources on every story.', path: '', body: home(links('')),
    extra: `\n<script>{const u=${JSON.stringify(moved)}[location.hash.slice(1)];if(u)location.replace(u)}</script>`}));
  put('how-we-work.html', page({title: `How we work | ${NAME}`, desc: 'How The Unheard Side chooses, writes, checks and corrects its stories, how it uses AI, and how to report a mistake.', path: 'how-we-work.html', body: how(links(''))}));
  for (const s of S) put(`stories/${s.id}.html`, page({title: s.title, desc: s.desc, path: `stories/${s.id}.html`, base: '../', body: story(s, links('../')),
    ld: {'@context': 'https://schema.org', '@type': 'NewsArticle', headline: s.t, description: s.desc, datePublished: iso(s.date), dateModified: iso(s.checked), image: `${SITE}/og.png`, mainEntityOfPage: `${SITE}/stories/${s.id}.html`,
      author: {'@type': 'Organization', name: NAME, url: `${SITE}/how-we-work.html`}, publisher: {'@type': 'Organization', name: NAME}}}));
  const urls = [['', S.map(s => iso(s.checked)).sort().at(-1)], ...S.map(s => [`stories/${s.id}.html`, iso(s.checked)]), ['how-we-work.html']];
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${SITE}/${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
  put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`Built ${S.length} story pages.`);
}
