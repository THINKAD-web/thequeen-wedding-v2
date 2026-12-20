#!/usr/bin/env node
/** Apply title/meta/H1/JSON-LD patches to key static pages. */
const fs = require('fs');
const path = require('path');
const {
  MAIN_PAGE_GRAPH,
  MAIN_FAQ,
  HALL_GALAXY_GRAPH,
  OG_IMAGE,
  renderScript,
  renderFaqSection,
} = require('../data/seo-jsonld');

const ROOT = path.resolve(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}
function write(rel, html) {
  fs.writeFileSync(path.join(ROOT, rel), html, 'utf8');
}

function replaceTitle(html, title) {
  return html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
}
function replaceMetaDesc(html, desc) {
  return html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${desc}">`,
  );
}
function replaceH1Block(html, oldPattern, newH1Inner) {
  return html.replace(oldPattern, newH1Inner);
}

function replaceJsonLdBlock(html, fromMarker, toMarker, scripts) {
  const start = html.indexOf(fromMarker);
  const end = html.indexOf(toMarker, start);
  if (start < 0 || end < 0) return html;
  return html.slice(0, start) + scripts + html.slice(end);
}

function patchIndex() {
  let html = read('index.html');
  html = replaceTitle(
    html,
    '포항 더퀸 웨딩홀 (구 UA컨벤션) | 5층 크라운홀·6층 갤럭시홀 · 퀸즈테이블',
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    '<meta property="og:title" content="포항 더퀸 웨딩홀 (구 UA컨벤션) | 5층 크라운홀·6층 갤럭시홀">',
  );
  html = html.replace(/<meta property="og:image" content="[^"]*">/g, `<meta property="og:image" content="${OG_IMAGE}">`);
  html = html.replace(/<meta name="twitter:image" content="[^"]*">/g, `<meta name="twitter:image" content="${OG_IMAGE}">`);

  const ld = `${renderScript(MAIN_PAGE_GRAPH)}\n${renderScript(MAIN_FAQ)}\n`;
  html = replaceJsonLdBlock(html, '<!-- JSON-LD · Organization -->', '<script src="https://cdn.tailwindcss.com">', ld);

  html = html.replace(
    /<h1 class="reveal rd-2[^>]*>[\s\S]*?<\/h1>/,
    `<h1 class="reveal rd-2 font-serif text-[2.25rem] leading-[1.1] tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,.65)] sm:text-6xl sm:leading-[1.05] lg:text-7xl">
          포항 더퀸 웨딩홀<br>
          <span class="bg-gradient-to-r from-cream-50 via-gold-light to-gold bg-clip-text text-transparent">5층 크라운홀 · 6층 갤럭시홀</span>
        </h1>`,
  );
  html = html.replace(
    /<h1 class="reveal rd-1 font-serif text-5xl leading-\[1\.05\] text-white sm:text-6xl lg:text-7xl">[\s\S]*?<\/h1>/,
    `<h2 class="reveal rd-1 font-serif text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">
          포항 유일<br>
          <span class="bg-gradient-to-r from-cream-50 via-gold-light to-gold bg-clip-text text-transparent">오마카세 뷔페</span>
        </h2>`,
  );
  html = html.replace(/크라운룸 · 갤럭시룸/g, '크라운홀 · 갤럭시홀');

  if (!html.includes('id="faq"')) {
    const faq = renderFaqSection();
    html = html.replace('</footer>\n</body>', `${faq}\n</footer>\n</body>`);
    if (!html.includes('id="faq"')) {
      html = html.replace(/<footer[\s\S]*<\/footer>/, (m) => faq + '\n' + m);
    }
  }

  write('index.html', html);
  console.log('patched index.html');
}

function patchHallGalaxy() {
  let html = read('hall-galaxy.html');
  html = replaceTitle(html, '포항 더퀸 웨딩홀 예식홀 | 5층 크라운홀·6층 갤럭시홀');
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    '<meta property="og:title" content="포항 더퀸 웨딩홀 예식홀 | 5층 크라운홀·6층 갤럭시홀">',
  );
  html = html.replace(/<meta property="og:image" content="[^"]*">/g, `<meta property="og:image" content="${OG_IMAGE}">`);
  html = html.replace(/<meta name="twitter:image" content="[^"]*">/g, `<meta name="twitter:image" content="${OG_IMAGE}">`);
  html = replaceJsonLdBlock(
    html,
    '<script type="application/ld+json">',
    '<script src="https://cdn.tailwindcss.com">',
    renderScript(HALL_GALAXY_GRAPH) + '\n',
  );
  html = html.replace(
    /<h1 class="[^"]*">\s*갤럭시홀 · 크라운홀\s*<\/h1>/,
    '<h1 class="font-serif text-4xl text-royal-900 sm:text-5xl">포항 더퀸 웨딩홀 크라운홀(5층)·갤럭시홀(6층)</h1>',
  );
  write('hall-galaxy.html', html);
  console.log('patched hall-galaxy.html');
}

function patchBuffet() {
  let html = read('buffet.html');
  html = replaceTitle(html, '포항 웨딩 뷔페 퀸즈테이블 | 더퀸 웨딩홀 3층 피로연');
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    '<meta property="og:title" content="포항 웨딩 뷔페 퀸즈테이블 | 더퀸 웨딩홀 3층 피로연">',
  );
  html = html.replace(/"telephone": "\+82-54-283-1111"/, '"telephone": "+82-54-281-4000"');
  html = html.replace(
    /<h1 class="[^"]*">\s*프리미엄 웨딩 뷔페\s*<\/h1>/,
    '<h1 class="font-serif text-4xl text-royal-900 sm:text-5xl">포항 더퀸 웨딩홀 3층 퀸즈테이블 웨딩 뷔페</h1>',
  );
  write('buffet.html', html);
  console.log('patched buffet.html');
}

function patchDirections() {
  let html = read('directions.html');
  html = replaceTitle(html, '포항 더퀸 웨딩홀 오시는 길·주차 안내 | 남구 대이로 18');
  html = replaceMetaDesc(
    html,
    '포항 더퀸 웨딩홀(구 UA컨벤션) 오시는 길. 경북 포항시 남구 대이로 18. 1,500대 무료 주차, 대중교통·자가용 안내. 예식 상담 054-283-1111.',
  );
  html = html.replace(
    /<h1[^>]*>[\s\S]*?오시는 길[\s\S]*?<\/h1>/,
    '<h1 class="font-serif text-4xl text-royal-900 sm:text-5xl">포항 더퀸 웨딩홀 오시는 길</h1>',
  );
  if (!html.includes('1,500대')) {
    html = html.replace(
      /<main[\s\S]*?<\/main>/,
      (main) =>
        main.replace(
          '</section>',
          `</section>\n<section class="mx-auto max-w-3xl px-6 pb-12 text-sm leading-relaxed text-slate-600">\n<p>건물 지하 및 주변에는 <strong>1,500대 무료 주차</strong>가 가능합니다. 예식 당일 하객 동선에 맞춰 안내해 드립니다.</p>\n<p class="mt-4">웨딩 상담 시간: 평일 09:00~18:00 (주말 상담 예약 가능) · 대표전화 054-283-1111</p>\n</section>`,
        ),
    );
  }
  write('directions.html', html);
  console.log('patched directions.html');
}

function patchReviews() {
  let html = read('reviews.html');
  html = html.replace(
    /<h1[^>]*>[\s\S]*?신랑신부 후기[\s\S]*?<\/h1>/,
    '<h1 class="font-serif text-4xl text-royal-900 sm:text-5xl">포항 더퀸 웨딩홀 신랑신부 후기</h1>',
  );
  if (html.length < 25000) {
    html = html.replace(
      /<main/,
      '<main class="flex-1"><section class="mx-auto max-w-3xl px-6 py-8 text-sm leading-relaxed text-slate-600"><p>포항 더퀸 웨딩홀(구 UA컨벤션)에서 예식을 진행하신 신랑·신부님의 생생한 후기입니다. 5층 크라운홀·6층 갤럭시홀과 3층 퀸즈테이블 피로연 경험을 확인해 보세요. 홀 투어 상담 054-283-1111.</p></section><main',
    ).replace('<main class="flex-1"><section', '<section').replace(/<main class="flex-1"><main/, '<main');
  }
  write('reviews.html', html);
  console.log('patched reviews.html');
}

function patchQueensTable() {
  let html = read('queens-table.html');
  html = replaceTitle(
    html,
    '포항 퀸즈테이블 | 더퀸 웨딩홀 3층 프리미엄 뷔페 · Queen\'s Table',
  );
  html = html.replace(
    /<h1 class="reveal rd-2[^>]*>[\s\S]*?<\/h1>/,
    `<h1 class="reveal rd-2 font-serif text-[2.25rem] leading-[1.1] tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,.65)] sm:text-6xl sm:leading-[1.05] lg:text-7xl">
          포항 퀸즈테이블<br>
          <span class="bg-gradient-to-r from-cream-50 via-gold-light to-gold bg-clip-text text-transparent">더퀸 웨딩홀 3층 프리미엄 뷔페</span>
        </h1>`,
  );
  html = html.replace(
    /<h1 class="reveal rd-1 font-serif text-5xl leading-\[1\.05\] text-white sm:text-6xl lg:text-7xl">[\s\S]*?<\/h1>/,
    '<h2 class="reveal rd-1 font-serif text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">Queen\'s Table Dining</h2>',
  );
  write('queens-table.html', html);
  console.log('patched queens-table.html');
}

function patchGuideComplete() {
  const rel = 'guide/thequeen-complete-guide.html';
  if (!fs.existsSync(path.join(ROOT, rel))) return;
  let html = read(rel);
  html = replaceTitle(
    html,
    '포항 웨딩홀 추천 전 체크리스트 | 더퀸 웨딩홀 홀 구성·보증인원·주차·상담',
  );
  write(rel, html);
  console.log('patched', rel);
}

function patchDressShow() {
  let html = read('dress-show.html');
  html = html.replace(/maximumAttendeeCapacity":\s*100/, 'maximumAttendeeCapacity": 500');
  html = html.replace(/1000대|1,000대/g, '1,500대');
  html = html.replace(
    /<h1 class="reveal rd-2 font-serif text-\[2\.25rem\] leading-\[1\.15\] tracking-tight text-royal-900[\s\S]*?Wedding Show\s*<\/h1>/,
    (m) => m.replace('<h1', '<h2').replace('</h1>', '</h2>'),
  );
  write('dress-show.html', html);
  console.log('patched dress-show.html schema');
}

function main() {
  patchIndex();
  patchHallGalaxy();
  patchBuffet();
  patchDirections();
  patchReviews();
  patchQueensTable();
  patchGuideComplete();
  patchDressShow();
}

main();