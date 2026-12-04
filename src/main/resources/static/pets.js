// 달 약방 친구들. 그림은 모두 이 파일의 고정 문자열로만 만들어지고 사용자 입력은 들어가지 않는다.

export const SPECIES = {
  RABBIT: { name: '달토끼', nick: '찧찧', about: '성실하지만 졸음이 많아요', final: '달 약방 주인' },
  CAT: { name: '별고양이', nick: '냠별', about: '새침하지만 꼬리에 별이 켜져요', final: '별자리 지도사' },
  DOG: { name: '구름강아지', nick: '몽글', about: '늘 신나고 칭찬을 좋아해요', final: '구름 배달부' },
};

const LOOK = {
  RABBIT: { body: '#fff8ec', inner: '#ffc4c4', shell: '#fff1cc', shellLow: '#ffd7c4', scarf: '#6cc3a5', cape: '#5568b0' },
  CAT: { body: '#cfc8f5', inner: '#f5b8d3', shell: '#e4defc', shellLow: '#b9b0ec', scarf: '#f28fa6', cape: '#6a4c93' },
  DOG: { body: '#e3f2fb', inner: '#a9cfe6', shell: '#d8eefb', shellLow: '#a9d3ee', scarf: '#ffb35c', cape: '#3f8fb5' },
};
const DARK = '#4a3b47';
const GOLD = '#ffd15c';

const ellipse = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, w = 3, color = DARK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = (x, y, r, fill = GOLD) => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI * i / 5 - Math.PI / 2;
    const d = i % 2 ? r * .5 : r;
    return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="${r * .25}" stroke-linejoin="round"/>`;
};
const cloud = (x, y, s, fill) =>
  ellipse(x - 12 * s, y, 11 * s, 8 * s, fill) + ellipse(x + 12 * s, y, 11 * s, 8 * s, fill)
  + ellipse(x, y - 5 * s, 13 * s, 11 * s, fill);
const shadow = `<ellipse cx="100" cy="204" rx="62" ry="9" fill="#000" opacity=".16"/>`;

/** 얼굴. x, y는 눈 사이의 중심. */
function face(y, mood, s = 1) {
  const ex = 22 * s;
  const eyes = {
    calm: ellipse(100 - ex, y, 5.5 * s, 7.5 * s, DARK) + ellipse(100 + ex, y, 5.5 * s, 7.5 * s, DARK)
      + ellipse(100 - ex + 2, y - 3, 1.8, 2.2, '#fff') + ellipse(100 + ex + 2, y - 3, 1.8, 2.2, '#fff'),
    joy: line(`M${100 - ex - 7} ${y + 3} q7 -10 14 0 M${100 + ex - 7} ${y + 3} q7 -10 14 0`, 4),
    sleepy: line(`M${100 - ex - 7} ${y} q7 6 14 0 M${100 + ex - 7} ${y} q7 6 14 0`, 4),
  }[mood];
  const mouth = {
    calm: line(`M${100 - 7 * s} ${y + 14} q${7 * s} 8 ${14 * s} 0`),
    joy: path(`M${100 - 9 * s} ${y + 13} h${18 * s} q-2 ${13 * s} ${-9 * s} ${13 * s} t${-9 * s} ${-13 * s}z`, '#d9667a'),
    sleepy: ellipse(100, y + 19, 4, 3, DARK),
  }[mood];
  const z = mood === 'sleepy'
    ? line('M150 56 h12 l-12 14 h12 M168 36 h9 l-9 10 h9', 3, '#fff') : '';
  return eyes + mouth + ellipse(100 - ex * 1.65, y + 12, 8 * s, 5.5 * s, '#ffb3b3')
    + ellipse(100 + ex * 1.65, y + 12, 8 * s, 5.5 * s, '#ffb3b3') + z;
}

/** 귀. top은 머리 윗선, s는 길이 비율. */
function ears(species, top, s) {
  const c = LOOK[species];
  const pair = draw => [[-1, 100], [1, 100]].map(([d, x]) => draw(d, x)).join('');
  if (species === 'RABBIT') {
    return pair((d, x) => `<g transform="rotate(${d * 9} ${x + d * 24} ${top + 14})">`
      + ellipse(x + d * 24, top + 10 - 34 * s, 14, 44 * s, c.body) + ellipse(x + d * 24, top + 12 - 34 * s, 6.5, 32 * s, c.inner) + '</g>');
  }
  if (species === 'CAT') {
    const h = 34 * s;
    return pair((d, x) => path(`M${x + d * 14} ${top + 12} Q${x + d * 34} ${top - h - 8} ${x + d * 48} ${top - h + 4} Q${x + d * 60} ${top + 4} ${x + d * 56} ${top + 38}Z`, c.body)
      + path(`M${x + d * 27} ${top + 10} Q${x + d * 38} ${top - h + 8} ${x + d * 45} ${top - h + 14} Q${x + d * 52} ${top + 6} ${x + d * 50} ${top + 26}Z`, c.inner));
  }
  return pair((d, x) => `<g transform="rotate(${d * -16} ${x + d * 48} ${top + 22})">`
    + ellipse(x + d * 54, top + 26 + 18 * s, 17, 30 * s, c.inner) + '</g>')
    + cloud(100, top + 6, 1.1 * s, c.body);
}

function egg(species, level) {
  const c = LOOK[species];
  const d = 'M100 46 C142 46 158 108 158 138 C158 178 134 202 100 202 C66 202 42 178 42 138 C42 108 58 46 100 46Z';
  const pattern = {
    RABBIT: ellipse(78, 92, 8, 8, '#ffe08a') + ellipse(118, 82, 6, 6, '#ffe08a') + ellipse(132, 118, 9, 9, '#ffe08a'),
    CAT: star(78, 94, 11) + star(124, 84, 8) + star(134, 124, 10),
    DOG: cloud(80, 98, .8, '#fff') + cloud(126, 124, .9, '#fff'),
  }[species];
  const id = 'egg-' + species;
  const base = `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>` + path(d, c.shell)
    + `<g clip-path="url(#${id})">${path('M30 150 Q65 168 100 150 T170 150 V210 H30Z', c.shellLow)}${pattern}</g>`;
  const cracks = [
    'M100 47 l-7 14 l11 9 l-8 13',
    'M96 83 l14 11 l-6 14 M60 88 l11 9 l-5 13 l10 8',
    'M104 108 l16 8 M148 94 l-13 7 l3 14 l-12 6',
  ].slice(0, Math.max(0, level - 1)).map(p => line(p, 3, '#a07f6a')).join('');
  // 깨어나기 직전(레벨 4)에는 안에서 눈이 보인다.
  const peek = level >= 4
    ? path('M62 122 l12 -9 l13 8 l13 -9 l13 9 l13 -8 l12 9 v22 q-38 15 -76 0z', '#3c3350')
      + ellipse(84, 135, 6, 7, '#fff') + ellipse(116, 135, 6, 7, '#fff') + ellipse(85, 136, 3, 4, DARK) + ellipse(115, 136, 3, 4, DARK)
    : '';
  return base + cracks + peek;
}

/** 코. 강아지는 크고 진하게. */
const nose = (species, y) => species === 'DOG' ? ellipse(100, y, 8, 6, DARK) : ellipse(100, y, 4, 3, '#f08a9b');

function baby(species, mood) {
  const c = LOOK[species];
  return ears(species, 76, .6)
    + ellipse(100, 132, 60, 60, c.body) + face(116, mood) + nose(species, 124)
    + path('M40 144 l15 14 l15 -14 l15 14 l15 -14 l15 14 l15 -14 l15 14 l15 -14 Q164 203 100 203 Q36 203 40 144Z', c.shell)
    + path('M47 176 Q73 190 100 178 T153 176 Q143 203 100 203 Q57 203 47 176Z', c.shellLow);
}

function tail(species) {
  const c = LOOK[species];
  if (species === 'CAT') return line('M134 184 Q176 186 170 142', 13, c.body) + star(170, 134, 14);
  if (species === 'DOG') return cloud(150, 172, .9, c.body);
  return ellipse(146, 182, 13, 13, c.body);
}

function body(species, mood) {
  const c = LOOK[species];
  return ears(species, 58, 1)
    + ellipse(100, 166, 44, 38, c.body) + ellipse(76, 199, 19, 9, c.body) + ellipse(124, 199, 19, 9, c.body)
    + ellipse(100, 103, 56, 50, c.body) + face(102, mood) + nose(species, 110);
}

function young(species, mood) {
  const c = LOOK[species];
  const charm = {
    RABBIT: ellipse(100, 162, 9, 9, GOLD) + ellipse(104, 159, 7, 7, c.scarf),
    CAT: star(100, 163, 10),
    DOG: cloud(100, 163, .55, '#fff'),
  }[species];
  return tail(species) + body(species, mood)
    + path('M58 140 Q100 166 142 140 L138 156 Q100 180 62 156Z', c.scarf) + charm
    + ellipse(62, 170, 11, 15, c.body) + ellipse(138, 170, 11, 15, c.body);
}

function grown(species, mood) {
  const c = LOOK[species];
  const cape = path('M60 136 Q18 178 34 203 H166 Q182 178 140 136Z', c.cape);
  const arms = ellipse(60, 168, 11, 15, c.body) + ellipse(140, 168, 11, 15, c.body);
  if (species === 'RABBIT') { // 별가루 절구
    return cape + body(species, mood)
      + path('M70 64 L64 42 L84 53 L100 36 L116 53 L136 42 L130 64 Q100 74 70 64Z', GOLD) + ellipse(100, 56, 5, 5, c.scarf)
      + line('M122 130 L112 166', 8, '#a9713f') + path('M68 162 H132 L124 202 H76Z', '#c98f5e')
      + ellipse(100, 162, 32, 9, '#e3b283') + star(92, 160, 7) + ellipse(110, 161, 5, 4, c.scarf)
      + ellipse(62, 172, 11, 14, c.body) + ellipse(138, 172, 11, 14, c.body);
  }
  if (species === 'CAT') { // 별자리 지도
    return cape + tail(species) + body(species, mood)
      + path('M64 62 Q100 76 136 62 L108 8 Q104 2 99 9Z', c.cape) + path('M54 62 Q100 88 146 62 Q146 56 136 56 Q100 72 64 56 Q54 56 54 62Z', '#8c6bb8') + star(100, 44, 9)
      + path('M58 154 Q100 162 142 154 V190 Q100 198 58 190Z', '#fff3d1')
      + line('M72 180 L88 166 L106 178 L128 166', 1.5, '#8c6bb8') + star(72, 180, 5) + star(88, 166, 4) + star(106, 178, 5) + star(128, 166, 4)
      + arms;
  }
  // 구름 배달부
  return cape + tail(species) + body(species, mood)
    + path('M60 62 Q62 34 100 34 Q138 34 140 62 Q100 74 60 62Z', '#3f8fb5') + path('M56 62 Q100 82 144 62 L146 70 Q100 92 54 70Z', '#2c6d8c') + cloud(100, 54, .55, '#fff')
    + line('M62 136 Q100 160 132 178', 6, '#2c6d8c')
    + `<rect x="70" y="162" width="60" height="38" rx="7" fill="#ffb35c"/>` + path('M70 168 L100 186 L130 168 V164 Q130 162 126 162 H74 Q70 162 70 164Z', '#ffcb8a') + star(100, 184, 7, '#fff')
    + arms;
}

/**
 * 캐릭터 그림을 만든다.
 * mood: calm(기본), joy(하루 완료), sleepy(연속이 끊김)
 */
export function petSvg(species, stage, level = 1, mood = 'calm') {
  const code = LOOK[species] ? species : 'RABBIT';
  const art = [() => egg(code, level), () => baby(code, mood), () => young(code, mood), () => grown(code, mood)][stage] ?? (() => egg(code, 1));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -12 200 230" aria-hidden="true">${shadow}${art()}</svg>`;
  return document.importNode(new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement, true);
}
