// Surenka svetainės puslapius: saltiniai/puslapiai/*.html + bendros dalys -> svetaine/*.html
// Paleidimas:  node saltiniai/kurti.js
const fs = require('fs');
const path = require('path');

/* Bendri duomenys. Pakeitus telefoną ar el. paštą čia, pasikeičia visuose puslapiuose. */
const DUOMENYS = {
  tel: '+370 633 32293',
  telHref: '+37063332293',
  email: 'angelasvienisas@gmail.com',
  metai: String(new Date().getFullYear()),
};

const MENIU = [
  ['paslaugos.html', 'Paslaugos'],
  ['paminklai.html', 'Paminklai'],
  ['kapu-dengimas.html', 'Kapo dengimas'],
  ['darbai.html', 'Darbai'],
  ['skulptorius.html', 'Skulptorius'],
  ['kontaktai.html', 'Kontaktai'],
];

const DOMENAS = 'https://sculpture.lt/';
const src = __dirname;
const out = path.join(src, '..', 'svetaine');
const read = (p) => fs.readFileSync(path.join(src, p), 'utf8').replace(/\r\n/g, '\n');

// {{> dalis h=1 limit=12}}  -> įterpia dalys/dalis.html; h numatytasis 2
function surinkti(text, vars) {
  return text
    .replace(/\{\{>\s*([\w-]+)([^}]*)\}\}/g, (_, name, args) => {
      const local = { ...vars, h: '2', limit: '', cat: '' };
      for (const m of args.matchAll(/(\w+)=([\w-]+)/g)) local[m[1]] = m[2];
      return surinkti(read('dalys/' + name + '.html'), local).replace(/\n$/, '');
    })
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vars ? vars[k] : m));
}

const sablonas = read('sablonas.html');
const sitemap = [];

for (const file of fs.readdirSync(path.join(src, 'puslapiai')).sort()) {
  const raw = read('puslapiai/' + file);
  const head = raw.match(/^<!--(\{[\s\S]*?\})-->\n/);
  if (!head) throw new Error(file + ': trūksta antraštės <!--{...}-->');
  const meta = JSON.parse(head[1]);
  const home = file === 'index.html';
  const url = DOMENAS + (home ? '' : file);
  const base = meta.absolute ? '/' : '';
  const nuoroda = (h) => base + h;
  const meniu = MENIU.map(([h, t]) => `<a href="${nuoroda(h)}"${h === file ? ' aria-current="page"' : ''}>${t}</a>`);
  const vars = {
    ...DUOMENYS,
    title: meta.title,
    desc: meta.desc,
    url,
    base,
    home: base || './',
    meniu: meniu.join('\n      '),
    meniuSarasas: meniu.map((a) => `<li>${a}</li>`).join('\n      '),
    cta: meta.noForm ? nuoroda('kontaktai.html#uzklausa') : '#uzklausa',
    robots: meta.noindex ? '<meta name="robots" content="noindex">\n' : '',
    preload: meta.preload ? `<link rel="preload" href="${meta.preload}" as="image">\n` : '',
  };
  vars.ld = meta.ld ? surinkti(read('dalys/ld.html'), vars) : '';
  vars.turinys = surinkti(raw.slice(head[0].length), vars);
  const html = surinkti(sablonas, vars);
  const liko = html.match(/\{\{[^}]*\}\}/);
  if (liko) throw new Error(file + ': neužpildyta ' + liko[0]);
  fs.writeFileSync(path.join(out, file), html);
  if (!meta.noindex) sitemap.push(url);
  console.log('sukurta', file);
}

const data = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(out, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemap.map((u) => `  <url><loc>${u}</loc><lastmod>${data}</lastmod></url>`).join('\n') +
  '\n</urlset>\n');
