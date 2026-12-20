#!/usr/bin/env node
/** Extract all data:image/jpeg base64 from IMAGES in SPA HTML → /images/spa/*.webp */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SPA_HTML = ['index.html', 'queens-table.html', 'dress-show.html'];
const SPA_DIR = path.join(ROOT, 'images', 'spa');

function toWebp(inputPath, outPath, maxW = 1920) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  execFileSync('cwebp', ['-q', '82', '-resize', String(maxW), '0', inputPath, '-o', outPath], {
    stdio: 'pipe',
  });
}

function parseImagesObject(html) {
  const start = html.indexOf('const IMAGES = {');
  if (start < 0) return null;
  const end = html.indexOf('\n};', start) + 3;
  const block = html.slice(start, end);
  const entries = {};
  for (const line of block.split('\n')) {
    const m = line.match(/^\s*(\w+):\s*'(data:image\/[^']+|https?:\/\/[^']+)'/);
    if (m) entries[m[1]] = m[2];
  }
  return { entries, start, end };
}

function replaceBlock(html, entries, start, end) {
  const lines = ['const IMAGES = {'];
  for (const [key, val] of Object.entries(entries)) {
    lines.push(`  ${key}: '${val}',`);
  }
  lines.push('};');
  return html.slice(0, start) + lines.join('\n') + html.slice(end);
}

function main() {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const parsed = parseImagesObject(src);
  if (!parsed) throw new Error('no IMAGES');
  const newEntries = { ...parsed.entries };

  for (const [key, val] of Object.entries(parsed.entries)) {
    if (!val.startsWith('data:image/jpeg;base64,')) continue;
    const b64 = val.split(',')[1];
    const buf = Buffer.from(b64, 'base64');
    const jpg = path.join(SPA_DIR, `${key}.jpg`);
    const webpRel = `/images/spa/${key}.webp`;
    const webpAbs = path.join(ROOT, webpRel.slice(1));
    if (!fs.existsSync(webpAbs)) {
      fs.mkdirSync(SPA_DIR, { recursive: true });
      fs.writeFileSync(jpg, buf);
      const maxW = ['heroMain', 'expVideo'].includes(key) ? 1440 : 1920;
      console.log('webp', key, buf.length);
      toWebp(jpg, webpAbs, maxW);
      fs.unlinkSync(jpg);
    }
    newEntries[key] = webpRel;
  }

  for (const file of SPA_HTML) {
    const p = path.join(ROOT, file);
    const html = fs.readFileSync(p, 'utf8');
    const p2 = parseImagesObject(html);
    if (!p2) {
      console.warn('skip', file);
      continue;
    }
    fs.writeFileSync(p, replaceBlock(html, newEntries, p2.start, p2.end), 'utf8');
    console.log('patched', file);
  }
}

main();