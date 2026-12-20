#!/usr/bin/env node
/**
 * One-off migration: inline base64 + i.ibb.co → /images/hosted/*.webp
 * Run from repo root: node scripts/seo-image-migrate.js
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const HOSTED = path.join(ROOT, 'images', 'hosted');
const SPA_DIR = path.join(ROOT, 'images', 'spa');
const OG_DIR = path.join(ROOT, 'images', 'og');
const MAP_PATH = path.join(ROOT, 'data', 'image-url-map.json');

const SPA_HTML = ['index.html', 'queens-table.html', 'dress-show.html'];

function ensureDir(d) {
  fs.mkdirSync(d, { recursive: true });
}

function slugFromUrl(url) {
  const clean = url.replace(/\)+$/, '');
  const base = path.basename(clean.split('?')[0]);
  const id = clean.match(/i\.ibb\.co\/([^/]+)\/([^/?]+)/);
  if (id) return `${id[1]}-${id[2]}`.replace(/[^\w.-]+/g, '-').slice(0, 120);
  return base.replace(/[^\w.-]+/g, '-').slice(0, 120);
}

function toWebp(inputPath, outPath, maxW = 1920, quality = 82) {
  ensureDir(path.dirname(outPath));
  try {
    execFileSync(
      'cwebp',
      ['-q', String(quality), '-resize', String(maxW), '0', inputPath, '-o', outPath],
      { stdio: 'pipe' },
    );
    return true;
  } catch {
    try {
      execFileSync('cwebp', ['-q', String(quality), inputPath, '-o', outPath], { stdio: 'pipe' });
      return true;
    } catch (e) {
      console.error('cwebp failed', inputPath, e.message);
      return false;
    }
  }
}

function weservUrl(url) {
  const bare = url.replace(/^https?:\/\//, '');
  return `https://images.weserv.nl/?url=${encodeURIComponent(bare)}&output=jpg&n=-1`;
}

function fetchBuffer(url, attempt = 1) {
  const fetchUrl = url.includes('i.ibb.co') ? weservUrl(url) : url;
  return new Promise((resolve, reject) => {
    const lib = fetchUrl.startsWith('https') ? https : http;
    const req = lib.get(
      fetchUrl,
      {
        headers: { 'User-Agent': 'thequeen-seo-migrate/1.0', Accept: 'image/*,*/*' },
        timeout: 120000,
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchBuffer(res.headers.location, attempt).then(resolve).catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`${url} HTTP ${res.statusCode}`));
          res.resume();
          return;
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      },
    );
    req.on('error', (err) => {
      if (attempt < 5) {
        const delay = 2000 * attempt;
        setTimeout(() => fetchBuffer(url, attempt + 1).then(resolve).catch(reject), delay);
        return;
      }
      reject(err);
    });
    req.on('timeout', () => {
      req.destroy(new Error('timeout'));
    });
  });
}

function parseImagesObject(html) {
  const start = html.indexOf('const IMAGES = {');
  if (start < 0) return null;
  const end = html.indexOf('\n};', start);
  if (end < 0) return null;
  const block = html.slice(start, end + 3);
  const entries = {};
  const re = /^\s*(\w+):\s*'(data:image\/[^']+|https?:\/\/[^']+)'/gm;
  let m;
  while ((m = re.exec(block))) {
    entries[m[1]] = m[2];
  }
  return { block, entries, start, end: end + 3 };
}

function collectIbbUrls(files) {
  const urls = new Set();
  const re = /https:\/\/i\.ibb\.co\/[A-Za-z0-9._/-]+/g;
  for (const rel of files) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, 'utf8');
    for (const u of text.match(re) || []) {
      const clean = u.replace(/\)+$/, '');
      if (clean.includes('...')) continue;
      if (!/^https:\/\/i\.ibb\.co\/[A-Za-z0-9]+\/[^/\s)]+$/.test(clean)) continue;
      urls.add(clean);
    }
  }
  return [...urls].sort();
}

function walkFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules' || ent.name === '.git') continue;
      walkFiles(p, acc);
    } else if (/\.(html|js|md|json)$/.test(ent.name)) acc.push(path.relative(ROOT, p));
  }
  return acc;
}

async function migrateOrGet(url, map, opts = {}) {
  const { maxW = 1920, subdir = 'hosted' } = opts;
  if (map[url]) return map[url];
  const slug = slugFromUrl(url);
  const webpRel = `/images/${subdir}/${slug}.webp`;
  const webpAbs = path.join(ROOT, webpRel.slice(1));
  if (fs.existsSync(webpAbs)) {
    map[url] = webpRel;
    return webpRel;
  }
  ensureDir(path.dirname(webpAbs));
  const tmp = path.join(ROOT, 'images', '.tmp-dl');
  ensureDir(tmp);
  const ext = path.extname(url.split('?')[0]) || '.jpg';
  const tmpFile = path.join(tmp, slug + ext);
  console.log('  download', url);
  const buf = await fetchBuffer(url);
  fs.writeFileSync(tmpFile, buf);
  if (!toWebp(tmpFile, webpAbs, maxW)) throw new Error(`webp failed ${url}`);
  try {
    fs.unlinkSync(tmpFile);
  } catch {
    /* ignore */
  }
  map[url] = webpRel;
  return webpRel;
}

async function migrateBase64(key, dataUrl, map) {
  const cacheKey = `b64:${key}`;
  if (map[cacheKey]) return map[cacheKey];
  const m = dataUrl.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!m) throw new Error(`bad data url ${key}`);
  const buf = Buffer.from(m[2], 'base64');
  ensureDir(SPA_DIR);
  const tmp = path.join(SPA_DIR, `${key}.jpg`);
  const webpRel = `/images/spa/${key}.webp`;
  const webpAbs = path.join(ROOT, webpRel.slice(1));
  fs.writeFileSync(tmp, buf);
  const maxW = key === 'heroMain' || key === 'expVideo' ? 1440 : 1920;
  if (!toWebp(tmp, webpAbs, maxW)) throw new Error(`b64 webp ${key}`);
  try {
    fs.unlinkSync(tmp);
  } catch {
    /* ignore */
  }
  map[cacheKey] = webpRel;
  return webpRel;
}

function replaceAcrossRepo(map, files) {
  let total = 0;
  for (const rel of files) {
    const full = path.join(ROOT, rel);
    let text = fs.readFileSync(full, 'utf8');
    let changed = false;
    for (const [from, to] of Object.entries(map)) {
      if (from.startsWith('b64:')) continue;
      if (!text.includes(from)) continue;
      const next = text.split(from).join(to);
      if (next !== text) {
        text = next;
        changed = true;
        total += 1;
      }
    }
    if (changed) fs.writeFileSync(full, text, 'utf8');
  }
  return total;
}

function buildSpaImagesJs(entries) {
  const lines = ['/** Auto-generated by scripts/seo-image-migrate.js — SPA page image paths */', 'const IMAGES = {'];
  for (const [key, val] of Object.entries(entries)) {
    lines.push(`  ${key}: '${val}',`);
  }
  lines.push('};', '');
  lines.push('if (typeof module !== \'undefined\') module.exports = { IMAGES };');
  lines.push('');
  return lines.join('\n');
}

function replaceImagesBlock(html, newEntries) {
  const parsed = parseImagesObject(html);
  if (!parsed) return html;
  const lines = ['const IMAGES = {'];
  for (const [key, val] of Object.entries(newEntries)) {
    const comment = parsed.entries[key] && !parsed.entries[key].startsWith('data:') ? '' : '';
    lines.push(`  ${key}: '${val}',${comment}`);
  }
  lines.push('};');
  return html.slice(0, parsed.start) + lines.join('\n') + html.slice(parsed.end);
}

async function main() {
  ensureDir(HOSTED);
  ensureDir(SPA_DIR);
  ensureDir(OG_DIR);

  let map = {};
  if (fs.existsSync(MAP_PATH)) map = JSON.parse(fs.readFileSync(MAP_PATH, 'utf8'));

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const parsed = parseImagesObject(indexHtml);
  if (!parsed) throw new Error('IMAGES block not found in index.html');

  console.log(`SPA IMAGES keys: ${Object.keys(parsed.entries).length}`);
  const newSpaEntries = {};

  for (const [key, val] of Object.entries(parsed.entries)) {
    if (val.startsWith('data:image')) {
      console.log('  base64 → webp', key);
      newSpaEntries[key] = await migrateBase64(key, val, map);
    } else if (val.includes('i.ibb.co')) {
      newSpaEntries[key] = await migrateOrGet(val, map);
    } else {
      newSpaEntries[key] = val;
    }
  }

  for (const file of SPA_HTML) {
    const p = path.join(ROOT, file);
    let html = fs.readFileSync(p, 'utf8');
    html = replaceImagesBlock(html, newSpaEntries);
    fs.writeFileSync(p, html, 'utf8');
    console.log('  updated IMAGES in', file);
  }

  const allFiles = walkFiles(ROOT);
  const ibbUrls = collectIbbUrls(allFiles);
  console.log(`\nUnique i.ibb.co URLs: ${ibbUrls.length}`);

  const failures = [];
  for (const url of ibbUrls) {
    try {
      const isOg = /Ngw5GBKq\/1\.jpg/.test(url);
      await migrateOrGet(url, map, { maxW: isOg ? 1200 : 1920, subdir: isOg ? 'og' : 'hosted' });
    } catch (e) {
      failures.push({ url, err: e.message });
      console.error('FAIL', url, e.message);
    }
  }

  const ogMain = map['/images/og/Ngw5GBKq-1.jpg.webp'];
  if (ogMain) {
    map['/images/og/Ngw5GBKq-1.jpg.webp'] = ogMain;
  }

  replaceAcrossRepo(map, allFiles);

  fs.writeFileSync(MAP_PATH, JSON.stringify(map, null, 2), 'utf8');

  const spaJsPath = path.join(ROOT, 'data', 'spa-images-paths.json');
  fs.writeFileSync(spaJsPath, JSON.stringify(newSpaEntries, null, 2), 'utf8');

  if (failures.length) {
    console.error('\nDownload failures:', failures.length);
    process.exit(1);
  }
  console.log('\nDone. Map written to', MAP_PATH);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});