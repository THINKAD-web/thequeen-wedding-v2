#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function walkHtml(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'api' || ent.name === 'templates') continue;
      walkHtml(p, acc);
    } else if (ent.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

function count(re, text) {
  return (text.match(re) || []).length;
}

const pages = walkHtml(ROOT);
let b64jpeg = 0;
let ibb = 0;
const h1Issues = [];

for (const p of pages) {
  const rel = path.relative(ROOT, p);
  const t = fs.readFileSync(p, 'utf8');
  b64jpeg += count(/data:image\/jpeg;base64/g, t);
  ibb += count(/i\.ibb\.co/g, t);
  if (rel.startsWith('admin')) continue;
  const h1 = count(/<h1[\s>]/gi, t);
  if (!rel.includes('dress-show2') && h1 !== 1 && !rel.startsWith('admin')) {
    if (h1 > 0) h1Issues.push({ rel, h1 });
  }
}

const sizes = ['index.html', 'queens-table.html', 'dress-show.html'].map((f) => {
  const b = fs.statSync(path.join(ROOT, f)).size;
  return { f, kb: Math.round(b / 1024) };
});

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const badLastmod = count(/<lastmod>Sun /g, sitemap);

const ldScripts = [];
for (const p of pages) {
  const t = fs.readFileSync(p, 'utf8');
  const blocks = [...t.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const b of blocks) {
    try {
      JSON.parse(b[1]);
      ldScripts.push(true);
    } catch (e) {
      ldScripts.push(false);
      console.error('Invalid JSON-LD in', path.relative(ROOT, p), e.message);
    }
  }
}

const report = {
  htmlKb: sizes,
  base64JpegCount: b64jpeg,
  ibbCoCount: ibb,
  h1NotOne: h1Issues,
  sitemapBadLastmod: badLastmod,
  jsonLdValid: ldScripts.every(Boolean),
  jsonLdBlocks: ldScripts.length,
};

console.log(JSON.stringify(report, null, 2));
if (b64jpeg > 0 || ibb > 0 || badLastmod > 0 || !report.jsonLdValid) process.exit(1);