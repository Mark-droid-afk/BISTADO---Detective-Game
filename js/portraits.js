// Original character art, drawn as SVG so it stays sharp and works offline. Add your own picture
// for a name in ART (content.js) to replace one of these.
const LOOKS = {
  // [skin, hair colour, hair style, shirt, glasses]
  Bea:['#f1c7a5','#2b1b17','long','#c2455b'], Jun:['#d9a27a','#111111','short','#2f6f8f'], Kiko:['#c68a62','#3a2416','spiky','#d98a2b'],
  Lea:['#e8b58f','#4a2c1d','bob','#4f8a5b'], Migs:['#b97d55','#141010','curly','#7b5ea7'], Nena:['#f3d0b1','#5a3320','bun','#b5562f', true],
  Ana:['#d9a27a','#1d1412','pony','#3c6fb0'], Paolo:['#e8b58f','#2b1b17','side','#8f3b46', true], Rica:['#c68a62','#15100e','long','#d9a32b'],
  Tomas:['#f1c7a5','#6b4a2f','short','#40535f', true], Joy:['#b97d55','#24150f','curly','#d9607a'], Carlo:['#d9a27a','#20130d','side','#2f7d74'],
  Mika:['#f3d0b1','#1a1a2b','bob','#6a58c9', true], Ben:['#c68a62','#0f0c0b','buzz','#5d7a2f'], Trish:['#e8b58f','#7a3b24','pony','#a8457c'],
  Noel:['#d9a27a','#33231a','spiky','#b23a3a'],
};

// Hair behind the head, then hair over the forehead.
const BACK = {
  long:'<path d="M24 52Q22 14 60 14t36 38l4 52H20z"/>', bob:'<path d="M26 50Q26 16 60 16t34 34l2 34H24z"/>',
  bun:'<circle cx="60" cy="14" r="13"/>', pony:'<path d="M86 30q24 10 16 48-6-14-16-18z"/>',
  curly:'<g><circle cx="33" cy="38" r="14"/><circle cx="48" cy="23" r="15"/><circle cx="70" cy="22" r="15"/><circle cx="87" cy="38" r="14"/><circle cx="31" cy="56" r="11"/><circle cx="89" cy="56" r="11"/></g>',
};
const FRONT = {
  long:'<path d="M31 46Q36 20 62 21q24 2 28 28-22-3-34-18-8 13-25 15z"/>', bob:'<path d="M30 48Q32 20 60 20t30 28q-30 2-60 0z"/>',
  bun:'<path d="M31 46Q34 21 60 21t29 25Q70 30 60 30t-29 16z"/>', pony:'<path d="M31 47Q34 20 60 20t29 27q-18-2-28-16-10 14-30 16z"/>',
  curly:'<g><circle cx="42" cy="31" r="9"/><circle cx="55" cy="27" r="10"/><circle cx="70" cy="28" r="10"/><circle cx="80" cy="35" r="8"/></g>',
  short:'<path d="M31 48Q30 20 60 20t29 28q-6-13-14-15-22 6-37 0-5 5-7 15z"/>', side:'<path d="M31 50Q28 20 62 19q30 2 27 31-5-17-16-20-14 14-42 20z"/>',
  spiky:'<path d="M31 47l-3-20 12 7 2-18 12 13 9-17 7 17 14-10-3 17 12-3-4 18q-10-16-29-17t-29 13z"/>', buzz:'<path d="M32 44Q36 23 60 23t28 21Q76 33 60 33t-28 11z"/>',
};

// [eyebrows, mouth, extra] for each mood.
const MOODS = {
  neutral:['M42 50h11M67 50h11', 'M50 76q10 5 20 0'],
  nervous:['M42 52l11-5M78 52l-11-5', 'M50 78q5-4 10 0t10 0', '<path d="M90 44q6 9 0 12t0-12z" fill="#8fd0ff"/>'],
  annoyed:['M42 50h11M67 46h11', 'M50 78h20'],
  angry:['M42 45l12 7M78 45l-12 7', 'M50 81q10-8 20 0'],
  caught:['M42 52l11-6M78 52l-11-6', 'M50 83q10-12 20 0', '<path d="M46 64v14M74 64v14" stroke="#8fd0ff" stroke-width="3"/>'],
  relieved:['M42 49q5-4 11 0M67 49q6-4 11 0', 'M48 74q12 13 24 0'],
  defensive:['M42 46l11 5M78 46l-11 5', 'M51 79h18'],
  stalling:['M42 50h11M67 44l11-2', 'M54 78h14'],
  blaming:['M42 47h11M67 47h11', 'M50 79q10-4 20-1'],
  refusing:['M42 49h11M67 49h11', 'M50 77h20M54 74v6M62 74v6'],
};

export function portrait(name, mood = 'neutral', look) {
  const [skin, hair, style, shirt, glasses] = look || LOOKS[name] || LOOKS.Jun;
  const [brows, mouth, extra = ''] = MOODS[mood] || MOODS.neutral;
  return `<svg class="portrait ${mood}" viewBox="0 0 120 120" role="img" aria-label="${name}, ${mood}">
    <rect width="120" height="120" fill="#2b3350"/><g fill="${hair}">${BACK[style] || ''}</g>
    <path d="M20 120q4-28 40-28t40 28z" fill="${shirt}"/><path d="M50 80h20v16q-10 9-20 0z" fill="${skin}"/>
    <ellipse cx="31" cy="60" rx="5" ry="8" fill="${skin}"/><ellipse cx="89" cy="60" rx="5" ry="8" fill="${skin}"/>
    <ellipse cx="60" cy="58" rx="29" ry="33" fill="${skin}"/><g fill="${hair}">${FRONT[style]}</g>
    <g fill="#1c1410"><circle cx="48" cy="60" r="3.4"/><circle cx="72" cy="60" r="3.4"/></g>
    <g fill="none" stroke="#1c1410" stroke-width="2.6" stroke-linecap="round"><path d="${brows}"/><path d="${mouth}"/>
    ${glasses ? '<path d="M39 60a9 8 0 1 0 18 0a9 8 0 1 0-18 0M63 60a9 8 0 1 0 18 0a9 8 0 1 0-18 0M57 59h6"/>' : ''}</g>${extra}</svg>`;
}
