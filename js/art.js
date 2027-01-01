// Small original illustrations for the picture cards, drawn in code so they stay sharp and work offline.
const INK = '#141b29', PAPER = '#f4ead2', RED = '#c4341f', AMBER = '#ffb23f', TEAL = '#1d8a6c', BLUE = '#3d5a80', WOOD = '#6b4226';

const rect = (x, y, w, h, fill, rx = 4, turn = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${turn ? ` transform="rotate(${turn} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (d, stroke = INK, width = 4) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const word = (x, y, text, size = 34, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="'Special Elite',monospace" fill="${fill}">${text}</text>`;
const lines = (x, y, w, n = 4, gap = 10) => Array.from({ length:n }, (_, i) => rect(x, y + i * gap, i === n - 1 ? w * .6 : w, 4, '#141b2955', 2)).join('');
const sheet = (x, y, w, h, turn = 0, inner = '') => `<g transform="rotate(${turn} ${x + w / 2} ${y + h / 2})">${rect(x, y, w, h, PAPER)}${inner}</g>`;
const person = (x, y, s, coat, skin = '#d9a27a') => `<g transform="translate(${x} ${y}) scale(${s})">${dot(0, 0, 18, skin)}<path d="M-19 -4a19 19 0 0 1 38 0q-19 -10 -38 0z" fill="#1d1412"/><path d="M-30 62q0-40 30-40t30 40z" fill="${coat}"/></g>`;
const bubble = (x, y, w, h, fill, tail) => rect(x, y, w, h, fill, 14) + `<path d="M${tail} ${y + h - 2}l6 18 14-18z" fill="${fill}"/>`;
const glass = (x, y, r) => `${dot(x, y, r, '#bfe3f055')}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="9"/>${line(`M${x + r * .72} ${y + r * .72}l${r * .8} ${r * .8}`, INK, 14)}`;
const lamp = `<path d="M46 0v34" stroke="#000" stroke-width="3"/><path d="M28 52q2-20 18-20t18 20z" fill="#0b0f18"/><path d="M28 52h36l46 148H-18z" fill="${AMBER}" opacity=".16"/>`;
const pin = (x, y) => dot(x, y, 7, RED) + dot(x - 2, y - 2, 2, '#ffb0a0');
const medal = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22-52h16L4-12h-16zM22-52H6L-4-12h16z" fill="${RED}"/>${dot(0, 12, 30, AMBER)}${dot(0, 12, 21, '#d98a10')}<path d="M0-3l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1z" fill="${PAPER}"/></g>`;

const SCENES = {
  interrogate: [BLUE, lamp + person(100, 96, 1.5, TEAL) + bubble(170, 34, 112, 66, PAPER, 182) + word(226, 80, '?', 46, RED) + rect(0, 172, 320, 28, WOOD, 0)],
  compare: ['#2c6e66', sheet(34, 34, 110, 138, -6, lines(48, 58, 82, 8, 13)) + sheet(176, 30, 110, 138, 5, lines(190, 54, 82, 8, 13) + rect(188, 92, 88, 14, '#c4341f66', 3)) + glass(160, 108, 36)],
  accuse: ['#7a1f1f', person(92, 82, 1.7, '#222c40') + sheet(168, 44, 118, 112, 4, lines(182, 62, 90, 4, 14)) + `<g transform="rotate(-12 228 138)"><rect x="180" y="118" width="100" height="40" rx="6" fill="none" stroke="${RED}" stroke-width="5"/>${word(230, 147, 'GUILTY', 26, RED)}</g>`],
  story: [WOOD, rect(52, 30, 216, 148, '#d8bd86', 8) + rect(52, 20, 90, 24, '#d8bd86', 8) + sheet(70, 46, 180, 118, -2, lines(88, 68, 144, 5, 16) + word(160, 156, 'CH. 1 — 5', 22, RED)) + pin(160, 46)],
  daily: [BLUE, rect(80, 34, 160, 144, PAPER, 10) + rect(80, 34, 160, 40, RED, 10) + rect(80, 62, 160, 12, RED, 0) + word(160, 62, 'TODAY', 24, PAPER) + word(160, 142, '31', 62) + rect(108, 22, 10, 26, INK) + rect(202, 22, 10, 26, INK) + glass(248, 150, 24)],
  endless: ['#4a3796', line('M160 100c-30-44-100-44-100 0s70 44 100 0 100-44 100 0-70 44-100 0z', AMBER, 14) + pin(60, 100) + pin(260, 100) + pin(160, 100) + word(160, 184, 'ONE MORE', 22, PAPER)],
  achievements: ['#22304a', medal(88, 96, 1) + medal(160, 82, 1.4) + medal(232, 96, 1) + rect(40, 164, 240, 12, WOOD)],
  pairs: ['#2c6e66', person(70, 92, 1.3, TEAL) + person(146, 92, 1.3, BLUE, '#c68a62') + person(240, 92, 1.3, RED, '#f3d0b1') + line('M78 48q30-30 62 0', AMBER, 6) + line('M62 46q46-48 92 0', AMBER, 3)],
  alone: [INK, `<path d="M126 0h68l64 200H62z" fill="${AMBER}" opacity=".18"/>` + person(160, 92, 1.7, BLUE) + word(58, 70, '?', 40, '#5a6a88') + word(266, 130, '?', 54, '#5a6a88')],
  proof: ['#7a1f1f', sheet(30, 48, 116, 96, -7, word(88, 106, '“A”', 40)) + sheet(174, 58, 116, 96, 6, word(232, 116, '“B”', 40)) + line('M92 52L160 160L232 62', RED, 4) + pin(92, 52) + pin(232, 62) + pin(160, 160)],
  moods: ['#8a5a12', [[78, 'M-10 8q10 8 20 0'], [160, 'M-10 10h20'], [242, 'M-10 14q10-10 20 0']].map(([x, mouth]) => `<g transform="translate(${x} 100)">${dot(0, 0, 36, '#d9a27a')}<path d="M-38-6a38 38 0 0 1 76 0q-38-22-76 0z" fill="#1d1412"/>${dot(-12, -2, 4, INK)}${dot(12, -2, 4, INK)}${line(mouth, INK, 4)}</g>`).join('')],
  items: [WOOD, sheet(34, 36, 82, 136, -8, lines(46, 56, 58, 8, 13)) + rect(140, 52, 96, 108, '#fff', 3, 6) + rect(150, 62, 76, 68, BLUE, 2, 6) + glass(256, 82, 28)],
  board: ['#8b6440', sheet(30, 28, 84, 70, -5, lines(42, 46, 60, 3)) + sheet(208, 30, 84, 70, 6, lines(220, 48, 60, 3)) + sheet(116, 110, 88, 68, 2, word(160, 156, '?', 38, RED)) + line('M72 36L160 116L250 36', RED, 3) + line('M72 36L250 36', RED, 3) + pin(72, 36) + pin(250, 36) + pin(160, 116)],
  settings: [BLUE, [[52, 96], [100, 218], [148, 134]].map(([y, x]) => rect(48, y - 4, 224, 8, INK) + dot(x, y, 18, PAPER) + dot(x, y, 7, AMBER)).join('')],
  open: [WOOD, rect(56, 40, 208, 136, '#c9a86a', 8) + rect(56, 28, 96, 24, '#c9a86a', 8) + sheet(78, 52, 164, 108, 3, lines(96, 72, 128, 4, 15)) + rect(118, 128, 84, 34, RED, 6, -8) + word(160, 153, 'OPEN', 24, PAPER)],
  facts: ['#2c6e66', sheet(70, 22, 180, 158, 0, [62, 100, 138].map(y => dot(94, y, 9, TEAL) + line(`M90 ${y}l3 4 6-8`, PAPER, 3) + lines(114, y - 6, 112, 2, 10)).join('')) + pin(160, 28)],
  question: [BLUE, bubble(32, 30, 180, 62, PAPER, 56) + word(122, 70, 'Who?', 30) + bubble(108, 114, 180, 56, AMBER, 252) + word(198, 151, 'Me?', 28)],
  label: ['#8a5a12', [[62, TEAL, 'CLEAR', -8], [160, AMBER, '50-50', 3], [258, RED, 'SUS', 9]].map(([x, fill, text, turn]) => `<g transform="rotate(${turn} ${x} 100)">${rect(x - 40, 44, 80, 112, fill, 10)}${dot(x, 62, 7, PAPER)}${word(x, 116, text, 21, fill === AMBER ? INK : PAPER)}</g>`).join('')],
};

export const art = name => {
  const [ground, body] = SCENES[name] || SCENES.open;
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${rect(0, 0, 320, 200, ground, 0)}${body}</svg>`;
};
