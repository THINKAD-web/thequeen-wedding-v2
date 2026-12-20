/**
 * Shared JSON-LD fragments (absolute image URLs, unified business facts).
 */
const SITE = 'https://thequeenwedding.kr';
const OG_IMAGE = `${SITE}/images/og/thequeen-og.webp`;
const LOGO_IMAGE = `${SITE}/images/og/thequeen-logo.webp`;

const CONSULT_HOURS =
  '평일 09:00~18:00(주말 상담 예약 가능)';
const PARKING = '1,500대 무료 주차 가능';
const CAPACITY = 500;

const MAIN_PAGE_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['EventVenue', 'LocalBusiness'],
      '@id': `${SITE}/#venue`,
      name: '포항 더퀸 웨딩홀',
      alternateName: ['THE QUEEN Wedding Hall', '더퀸 웨딩홀', '포항 더퀸', '구 포항 UA컨벤션'],
      url: `${SITE}/`,
      telephone: '+82-54-283-1111',
      description:
        '포항 더퀸 웨딩홀(구 포항 UA컨벤션)은 경상북도 포항시 남구 대이로 18에 있는 웨딩홀입니다. 5층 크라운홀과 6층 갤럭시홀을 단독 운영하며, 같은 건물 3층에 프리미엄 뷔페 퀸즈테이블이 있습니다.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '대이로 18',
        addressLocality: '포항시 남구',
        addressRegion: '경상북도',
        postalCode: '37667',
        addressCountry: 'KR',
      },
      geo: { '@type': 'GeoCoordinates', latitude: 36.0628, longitude: 129.3819 },
      image: [OG_IMAGE],
      logo: LOGO_IMAGE,
      sameAs: [
        'https://www.instagram.com/thequeen_pohang/',
        'https://blog.naver.com/thequeen78',
        'https://www.youtube.com/@더퀸웨딩',
        'https://map.naver.com/p/entry/place/13526230',
      ],
      areaServed: { '@type': 'City', name: '포항' },
      maximumAttendeeCapacity: CAPACITY,
      amenityFeature: [
        { '@type': 'LocationFeatureSpecification', name: '주차', value: PARKING },
      ],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '09:00',
          closes: '18:00',
        },
      ],
      containsPlace: [
        {
          '@type': 'EventVenue',
          '@id': `${SITE}/hall-galaxy#crown`,
          name: '크라운홀 (Crown Hall)',
          description: '포항 더퀸 웨딩홀 5층 예식홀',
        },
        {
          '@type': 'EventVenue',
          '@id': `${SITE}/hall-galaxy#galaxy`,
          name: '갤럭시홀 (Galaxy Hall)',
          description: '포항 더퀸 웨딩홀 6층 예식홀',
        },
      ],
      department: { '@id': `${SITE}/queens-table#restaurant` },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: '예식 상담',
        telephone: '+82-54-283-1111',
        areaServed: 'KR',
        availableLanguage: 'Korean',
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          opens: '09:00',
          closes: '18:00',
        },
      },
    },
    {
      '@type': 'Restaurant',
      '@id': `${SITE}/queens-table#restaurant`,
      name: '퀸즈테이블',
      alternateName: ["Queen's Table", '포항 퀸즈테이블'],
      url: `${SITE}/queens-table`,
      telephone: '+82-54-281-4000',
      description:
        '포항 더퀸 웨딩홀 3층 프리미엄 뷔페. 예식 하객 피로연과 일반 다이닝을 운영합니다.',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '대이로 18 3층',
        addressLocality: '포항시 남구',
        addressRegion: '경상북도',
        postalCode: '37667',
        addressCountry: 'KR',
      },
      containedInPlace: { '@id': `${SITE}/#venue` },
      sameAs: [
        'https://www.instagram.com/queens_table.official/',
        'https://map.naver.com/p/entry/place/2015597853',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      name: '포항 더퀸 웨딩홀',
      alternateName: 'THE QUEEN Wedding Hall',
      url: `${SITE}/`,
      inLanguage: 'ko-KR',
      publisher: { '@id': `${SITE}/#venue` },
    },
  ],
};

const MAIN_FAQ = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${SITE}/#faq`,
  mainEntity: [
    {
      '@type': 'Question',
      name: '포항 더퀸 웨딩홀은 어디에 있나요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '포항 더퀸 웨딩홀(구 포항 UA컨벤션)은 경상북도 포항시 남구 대이로 18(지번: 대잠동 971-1)에 있습니다.',
      },
    },
    {
      '@type': 'Question',
      name: '포항 더퀸 웨딩홀에는 어떤 예식홀이 있나요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '5층 크라운홀(Crown Hall)과 6층 갤럭시홀(Galaxy Hall) 두 개의 예식홀을 각각 단독으로 운영합니다.',
      },
    },
    {
      '@type': 'Question',
      name: '예식 하객 식사는 어디에서 하나요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: "같은 건물 3층에 있는 프리미엄 뷔페 퀸즈테이블(Queen's Table)에서 합니다.",
      },
    },
    {
      '@type': 'Question',
      name: '포항 더퀸 웨딩홀 예식 상담은 어떻게 예약하나요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '예식 상담 대표번호 054-283-1111로 전화하시거나, 공식 홈페이지 https://thequeenwedding.kr 의 상담 예약으로 신청하실 수 있습니다.',
      },
    },
    {
      '@type': 'Question',
      name: '웨딩 상담 가능 시간은 언제인가요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: CONSULT_HOURS,
      },
    },
    {
      '@type': 'Question',
      name: '포항 더퀸 웨딩홀 주차는 가능한가요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: PARKING,
      },
    },
    {
      '@type': 'Question',
      name: '예식장 수용 인원은 얼마나 되나요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: `크라운홀·갤럭시홀 각각 최대 ${CAPACITY}명 규모의 예식을 수용할 수 있습니다. 계약 시 안내드리는 보증인원(예: 200명)은 최소 보증 인원으로, 홀 수용 인원과 별도 개념입니다.`,
      },
    },
    {
      '@type': 'Question',
      name: '퀸즈테이블 뷔페 예약·문의 전화번호는 무엇인가요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '퀸즈테이블 전화번호는 054-281-4000입니다. 예식 상담은 대표번호 054-283-1111로 문의해 주세요.',
      },
    },
    {
      '@type': 'Question',
      name: '포항 더퀸 웨딩홀의 이전 이름은 무엇인가요?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: '포항 더퀸 웨딩홀은 이전 포항 UA컨벤션 자리를 2025년 리모델링해 새로 문을 연 웨딩홀입니다.',
      },
    },
  ],
};

const HALL_GALAXY_GRAPH = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EventVenue',
      '@id': `${SITE}/hall-galaxy#crown`,
      name: '포항 더퀸 웨딩홀 5층 크라운홀',
      alternateName: 'Crown Hall',
      url: `${SITE}/hall-galaxy`,
      telephone: '+82-54-283-1111',
      maximumAttendeeCapacity: CAPACITY,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '대이로 18 5층',
        addressLocality: '포항시 남구',
        addressRegion: '경상북도',
        addressCountry: 'KR',
      },
      containedInPlace: { '@id': `${SITE}/#venue` },
    },
    {
      '@type': 'EventVenue',
      '@id': `${SITE}/hall-galaxy#galaxy`,
      name: '포항 더퀸 웨딩홀 6층 갤럭시홀',
      alternateName: 'Galaxy Hall',
      url: `${SITE}/hall-galaxy`,
      telephone: '+82-54-283-1111',
      maximumAttendeeCapacity: CAPACITY,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '대이로 18 6층',
        addressLocality: '포항시 남구',
        addressRegion: '경상북도',
        addressCountry: 'KR',
      },
      containedInPlace: { '@id': `${SITE}/#venue` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '포항 더퀸 웨딩홀', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: '크라운홀·갤럭시홀', item: `${SITE}/hall-galaxy` },
      ],
    },
  ],
};

function renderScript(obj) {
  return `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
}

function renderFaqSection() {
  const items = MAIN_FAQ.mainEntity.map((q) => {
    const a = q.acceptedAnswer.text;
    return `    <h3 class="font-serif text-lg text-royal-900">${q.name}</h3>\n    <p class="mt-2 text-sm leading-relaxed text-slate-600">${a}</p>`;
  });
  return `<section id="faq" class="border-t border-gold/15 bg-cream-50 py-16" aria-labelledby="faq-title">
  <div class="mx-auto max-w-3xl px-6">
    <h2 id="faq-title" class="font-serif text-3xl text-royal-900">포항 더퀸 웨딩홀 자주 묻는 질문</h2>
    <div class="mt-8 space-y-6">
${items.join('\n')}
    </div>
  </div>
</section>`;
}

module.exports = {
  SITE,
  OG_IMAGE,
  CONSULT_HOURS,
  PARKING,
  CAPACITY,
  MAIN_PAGE_GRAPH,
  MAIN_FAQ,
  HALL_GALAXY_GRAPH,
  renderScript,
  renderFaqSection,
};