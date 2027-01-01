// Original character art, drawn as inked SVG so it stays sharp and works offline. Add your own
// picture for a name in ART (content.js) to replace one of these.
const INK = '#1e130d';

// [skin, hair colour, hair style, shirt, glasses, features]
const LOOKS = {
  Bea:['#f1c7a5','#2b1b17','long','#c2455b',false,{ face:'heart', eyes:'wide', nose:'button', outfit:'blouse', extra:'headband' }],
  Jun:['#d9a27a','#111111','short','#2f6f8f',false,{ face:'square', eyes:'narrow', nose:'broad', outfit:'jersey', extra:'band' }],
  Kiko:['#c68a62','#3a2416','spiky','#d98a2b',false,{ face:'round', eyes:'dot', nose:'button', outfit:'hoodie', extra:'plaster', mark:'freckles' }],
  Lea:['#e8b58f','#4a2c1d','bob','#4f8a5b',false,{ face:'oval', eyes:'lashes', nose:'line', outfit:'cardigan', extra:'clip' }],
  Migs:['#b97d55','#141010','curly','#7b5ea7',false,{ face:'long', eyes:'sleepy', nose:'broad', outfit:'jacket', extra:'headphones' }],
  Nena:['#f3d0b1','#5a3320','bun','#b5562f',true,{ face:'round', eyes:'dot', nose:'hook', outfit:'apron', extra:'earrings' }],
  Ana:['#d9a27a','#1d1412','pony','#3c6fb0',false,{ face:'oval', eyes:'wide', nose:'line', outfit:'uniform', extra:'pencil', mark:'mole' }],
  Paolo:['#e8b58f','#2b1b17','side','#8f3b46',true,{ face:'long', eyes:'narrow', nose:'line', outfit:'barong', extra:'none', glassesShape:'square' }],
  Rica:['#c68a62','#15100e','wavy','#d9a32b',false,{ face:'heart', eyes:'lashes', nose:'button', outfit:'uniform', extra:'flower' }],
  Tomas:['#f1c7a5','#6b4a2f','part','#40535f',true,{ face:'square', eyes:'sleepy', nose:'hook', outfit:'cardigan', extra:'lanyard', glassesShape:'square' }],
  Joy:['#b97d55','#24150f','afro','#d9607a',false,{ face:'round', eyes:'wide', nose:'broad', outfit:'blouse', extra:'earrings' }],
  Carlo:['#d9a27a','#20130d','undercut','#2f7d74',false,{ face:'oval', eyes:'dot', nose:'line', outfit:'jacket', extra:'cap' }],
  Mika:['#f3d0b1','#1a1a2b','pigtails','#6a58c9',true,{ face:'heart', eyes:'dot', nose:'button', outfit:'hoodie', extra:'none', mark:'freckles' }],
  Ben:['#c68a62','#0f0c0b','buzz','#5d7a2f',false,{ face:'square', eyes:'narrow', nose:'broad', outfit:'uniform', extra:'pencil' }],
  Trish:['#e8b58f','#7a3b24','braid','#a8457c',false,{ face:'long', eyes:'lashes', nose:'line', outfit:'jersey', extra:'headband' }],
  Noel:['#d9a27a','#33231a','fringe','#b23a3a',false,{ face:'round', eyes:'sleepy', nose:'hook', outfit:'apron', extra:'bandana', mark:'mole' }],
};

export const FACES = ['oval', 'round', 'square', 'long', 'heart'];
export const EYES = ['dot', 'wide', 'narrow', 'sleepy', 'lashes'];
export const NOSES = ['line', 'button', 'broad', 'hook'];
export const OUTFITS = ['uniform', 'hoodie', 'jacket', 'jersey', 'blouse', 'apron', 'barong', 'cardigan', 'blazer', 'overalls'];
export const EXTRAS = ['none', 'earrings', 'headband', 'cap', 'headphones', 'lanyard', 'bandana', 'pencil', 'flower', 'clip', 'band', 'plaster'];
export const BEARDS = ['none', 'moustache', 'goatee', 'stubble'];
export const MARKS = ['none', 'mole', 'freckles', 'lines'];
const SKINS = ['#f3d0b1', '#e8b58f', '#d9a27a', '#c68a62', '#b97d55'];
const HAIRS = ['#15100e', '#2b1b17', '#4a2c1d', '#6b4a2f', '#1a1a2b', '#7a3b24'];
const SHIRTS = ['#c2455b', '#2f6f8f', '#d98a2b', '#4f8a5b', '#7b5ea7', '#b5562f', '#3c6fb0', '#2f7d74'];
const WALLS = ['#d9cdb2', '#c3cbbd', '#d8bfae', '#bcc6cc', '#d6c49a', '#c9bccb'];

// A face outline, and the x of its edges (for ears and shading).
const HEADS = {
  oval:['M60 23C81 23 90 39 89 59C88 80 76 93 60 93S32 80 31 59C30 39 39 23 60 23Z', 31, 89],
  round:['M60 25C83 25 93 40 92 60C91 81 78 91 60 91S29 81 28 60C27 40 37 25 60 25Z', 28, 92],
  square:['M60 24C82 24 89 36 89 54L87 75Q84 86 70 92H50Q36 86 33 75L31 54C31 36 38 24 60 24Z', 31, 89],
  long:['M60 21C78 21 86 37 85 59C84 84 74 97 60 97S36 84 35 59C34 37 42 21 60 21Z', 35, 85],
  heart:['M60 24C83 24 92 37 90 54C88 74 72 94 60 94S32 74 30 54C28 37 37 24 60 24Z', 30, 90],
};

// Hair behind the head, then hair over the forehead.
const BACK = {
  long:'<path d="M25 54Q20 14 60 14t36 38q-4 22 8 52l-22-4H38l-22 4q13-28 9-50z"/>',
  wavy:'<path d="M26 48Q20 14 60 14t35 36q8 10 1 20 10 10 1 20 6 10-6 16H30q-13-5-6-16-9-10 1-20-7-11 1-22z"/>',
  bob:'<path d="M25 50Q25 15 60 15t35 35q0 22 6 34-12 6-20-2H40q-8 8-21 2 6-14 6-34z"/>',
  bun:'<circle cx="60" cy="14" r="13"/>', pony:'<path d="M84 28q28 8 20 56-8-6-8-18-6-16-18-20z"/>',
  braid:'<g><ellipse cx="91" cy="66" rx="8" ry="9"/><ellipse cx="94" cy="81" rx="8" ry="9"/><ellipse cx="92" cy="96" rx="7" ry="9"/><path d="M87 104l5 12 6-11z"/></g>',
  pigtails:'<g><path d="M30 38Q6 40 12 86q10-6 12-16 4-14 14-20zM90 38q24 2 18 48-10-6-12-16-4-14-14-20z"/></g>',
  curly:'<g><circle cx="33" cy="38" r="14"/><circle cx="48" cy="23" r="15"/><circle cx="70" cy="22" r="15"/><circle cx="87" cy="38" r="14"/><circle cx="29" cy="56" r="11"/><circle cx="91" cy="56" r="11"/></g>',
  afro:'<path d="M22 70Q6 60 16 45Q10 28 27 24Q30 7 47 11Q60 0 74 11Q92 8 94 25Q111 31 103 46Q114 61 98 70Z"/>',
};
const FRONT = {
  long:'<path d="M30 48Q32 20 62 20q26 2 29 32-22-4-35-22-8 14-26 18z"/>',
  wavy:'<path d="M29 50Q30 19 60 19t32 31q-9 2-13-10-6 8-16 1-8 8-17 0-6 10-17 9z"/>',
  bob:'<path d="M29 49Q31 19 60 19t31 30q-6-3-7-10H36q-1 8-7 10z"/>',
  bun:'<path d="M30 47Q33 20 60 20t30 27Q72 29 60 29T30 47z"/>',
  pony:'<path d="M30 49Q32 19 60 19t30 29q-19-3-29-17-11 15-31 18z"/>',
  braid:'<path d="M30 50Q29 20 60 20t30 30Q72 44 60 24Q50 44 30 50z"/>',
  pigtails:'<path d="M30 47Q33 19 60 19t30 28l-9-8-7 8-7-11-7 11-8-11-7 11-6-8z"/>',
  curly:'<g><circle cx="42" cy="31" r="9"/><circle cx="55" cy="27" r="10"/><circle cx="70" cy="28" r="10"/><circle cx="80" cy="35" r="8"/></g>',
  afro:'<g><circle cx="40" cy="31" r="10"/><circle cx="54" cy="25" r="11"/><circle cx="69" cy="25" r="11"/><circle cx="82" cy="33" r="9"/></g>',
  short:'<path d="M30 50Q28 19 60 19t30 30q-6-13-15-15-22 6-37 0-5 6-8 16z"/>',
  side:'<path d="M30 52Q26 18 63 18q31 2 28 34-5-18-17-21-15 15-44 21z"/>',
  part:'<path d="M30 52Q26 20 56 20l3 8 3-8q32 0 28 32-6-20-28-23-24 3-32 23z"/>',
  undercut:'<path d="M34 40Q34 12 66 14q26 2 24 20-10-6-20-3-16 5-36 9z"/><path d="M30 52q0-9 4-14l3 8zM90 52q0-9-4-14l-3 8z"/>',
  spiky:'<path d="M30 49l-3-22 12 7 2-19 12 13 9-17 7 17 14-10-3 17 13-3-3 21q-10-17-30-18t-30 14z"/>',
  fringe:'<path d="M29 54Q27 18 60 18t31 36q-4-9-9-11l-2-9-6 10-6-10-6 10-7-11-7 11-6-9-4 10q-5 2-9 9z"/>',
  buzz:'<path d="M31 46Q35 22 60 22t29 23Q77 32 60 32T31 46z" opacity=".75"/>',
};
export const STYLES = Object.keys(FRONT);

// [eyebrows, mouth, extra] for each mood.
const MOODS = {
  neutral:['M42 51q5-3 12-1M66 50q7-2 12 1', 'M50 77q10 4 20-1'],
  nervous:['M42 53l12-6M78 53l-12-6', 'M50 79q5-4 10 0t10 0', '<path d="M92 42q7 10 0 13t0-13z" fill="#7cc4f2" stroke-width="1.5"/>'],
  annoyed:['M42 51h12M66 46l12-1', 'M50 79h20'],
  angry:['M42 46l13 7M78 46l-13 7', 'M49 82q11-9 22 0'],
  caught:['M42 53l12-7M78 53l-12-7', 'M51 84q9-14 18 0q-9 4-18 0z', '<path d="M45 66v14M75 66v14" stroke="#7cc4f2" stroke-width="3"/>'],
  relieved:['M42 50q6-4 12 0M66 50q6-4 12 0', 'M48 75q12 13 24 0'],
  defensive:['M42 47l12 5M78 47l-12 5', 'M51 80h18'],
  stalling:['M42 51h12M66 45l12-3', 'M53 79q8-2 15 1'],
  blaming:['M42 48h12M66 48h12', 'M50 80q10-4 20-2'],
  refusing:['M42 50h12M66 50h12', 'M49 78h22M54 75v6M60 75v6M66 75v6'],
};

const dots = (r = 3.4) => `<g fill="${INK}" stroke="none"><circle cx="48" cy="61" r="${r}"/><circle cx="72" cy="61" r="${r}"/></g><g fill="#fff" stroke="none"><circle cx="49.3" cy="59.700" r="1.100"/><circle cx="73.300" cy="59.700" r="1.100"/></g><path d="M42 57q6-3 12 0M66 57q6-3 12 0" stroke-width="1.2" opacity=".7"/>`;
const EYE = {
  dot:dots(),
  wide:`<g fill="#fff"><ellipse cx="48" cy="61" rx="6.5" ry="5.5"/><ellipse cx="72" cy="61" rx="6.5" ry="5.5"/></g>${dots(2.8)}`,
  narrow:'<path d="M42 61q6-4 12 0q-6 3-12 0zM66 61q6-4 12 0q-6 3-12 0z" fill="#1e130d" stroke-width="1"/>',
  sleepy:`${dots(3)}<path d="M41 59h14M65 59h14" stroke-width="3"/>`,
  lashes:`${dots(3.4)}<path d="M41 59q7-7 14 0M65 59q7-7 14 0M41 59l-3-3M79 59l3-3" stroke-width="2.2"/>`,
};
const NOSE = { line:'M61 59q3 9 4 11q-3 2-6 1', button:'M55 70q5 5 10 0', broad:'M54 66q-5 7 2 6q4 4 8 0q7 1 2-6', hook:'M59 57q11 13-1 15' };
const MARK = {
  none:'', mole:`<circle cx="75" cy="76" r="1.8" fill="${INK}" stroke="none"/>`,
  freckles:'<g fill="#8a4a2a" stroke="none"><circle cx="40" cy="69" r="1.2"/><circle cx="45" cy="72" r="1.2"/><circle cx="40" cy="74" r="1.2"/><circle cx="80" cy="69" r="1.2"/><circle cx="75" cy="72" r="1.2"/><circle cx="80" cy="74" r="1.2"/></g>',
  lines:'<path d="M46 40q14-3 28 0M39 68l5 3M81 68l-5 3M46 73q-3 5 0 10M74 73q3 5 0 10" stroke-width="1.2" opacity=".6"/>',
};
const beard = (kind, hair) => ({
  none:'', moustache:`<path d="M47 75q6-6 13-2q7-4 13 2q-7 1-13-1q-6 2-13 1z" fill="${hair}" stroke-width="1.5"/>`,
  goatee:`<path d="M52 85q8-3 16 0q-2 9-8 9t-8-9z" fill="${hair}" stroke-width="1.5"/>`,
  stubble:`<g fill="${INK}" stroke="none" opacity=".45">${[[42, 78], [46, 83], [51, 87], [57, 89], [63, 89], [69, 87], [74, 83], [78, 78], [46, 77], [74, 77], [55, 85], [65, 85]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g>`,
}[kind] || '');

const body = 'M14 122q3-27 30-31q16 9 32 0q27 4 30 31z';
const outfit = (kind, shirt) => {
  const base = `<path d="${body}" fill="${shirt}"/>`;
  const more = {
    uniform:'<path d="M44 91l16 12 16-12 4 9-13 11-7-8-7 8-13-11z" fill="#f4efe2"/><path d="M60 103v19"/>',
    hoodie:`<path d="M36 93q24 30 48 0q-6 24-24 24t-24-24z" fill="${shirt}"/><path d="M52 109v13M68 109v13" stroke="#f4efe2"/>`,
    jacket:'<path d="M46 92q14 10 28 0l-6 30H52z" fill="#f4efe2"/><path d="M46 92l-6 16 12 2zM74 92l6 16-12 2" fill="#0003"/>',
    jersey:'<path d="M45 92q15 22 30 0" fill="none" stroke="#f4efe2" stroke-width="4"/><text x="60" y="118" font-family="monospace" font-size="15" font-weight="700" text-anchor="middle" fill="#f4efe2" stroke="none">7</text>',
    blouse:'<path d="M45 91q-6 14 13 14l2-6 2 6q19 0 13-14q-15 10-30 0z" fill="#f4efe2"/>',
    apron:'<path d="M42 122v-18h36v18z" fill="#f4efe2"/><path d="M44 104L40 93M76 104l4-11"/><path d="M52 112h16v10H52z" fill="none"/>',
    barong:'<path d="M50 94l10 10 10-10M60 104v18M48 106v16M72 106v16" fill="none" stroke="#f4efe2" stroke-width="1.6" stroke-dasharray="3 2"/>',
    blazer:'<path d="M46 92l14 24 14-24q-14 9-28 0z" fill="#f4efe2"/><path d="M57 102h6l3 18-6 4-6-4z" fill="#c63d35"/><path d="M46 92l-3 18 17 12 17-12-3-18" fill="none"/><circle cx="40" cy="110" r="4.5" fill="#f2c14e"/>',
    overalls:'<path d="M43 122v-20h34v20z" fill="#3d5f8a"/><path d="M46 102l-5-10M74 102l5-10" stroke="#3d5f8a" stroke-width="6"/><circle cx="49" cy="107" r="2.4" fill="#f2c14e"/><circle cx="71" cy="107" r="2.4" fill="#f2c14e"/>',
    cardigan:'<path d="M46 92l14 26 14-26q-14 10-28 0z" fill="#f4efe2"/><circle cx="66" cy="112" r="1.8"/><circle cx="69" cy="106" r="1.8"/>',
  };
  return base + (more[kind] || '');
};

const extraOf = (kind, left, right) => ({
  none:'',
  strawhat:'<ellipse cx="60" cy="33" rx="45" ry="9" fill="#e3b95a"/><path d="M36 32Q36 8 60 8t24 24q-24 7-48 0z" fill="#e3b95a"/><path d="M37 27q23 7 46 0" fill="none" stroke="#c63d35" stroke-width="4"/>',
  earrings:`<g fill="#f2c14e" stroke-width="1.4"><circle cx="${left - 1}" cy="73" r="3.4"/><circle cx="${right + 1}" cy="73" r="3.4"/></g>`,
  headband:'<path d="M31 42Q60 14 89 42" fill="none" stroke="#c63d35" stroke-width="5"/>',
  cap:'<path d="M30 40Q30 12 60 12t30 28q-30-8-60 0z" fill="#2c4a6e"/><path d="M86 36q20-2 24 8q-14 2-26-1z" fill="#2c4a6e"/>',
  headphones:'<path d="M28 58Q24 12 60 12t32 46" fill="none" stroke="#2b2b33" stroke-width="5"/><rect x="21" y="52" width="12" height="20" rx="5" fill="#c63d35"/><rect x="87" y="52" width="12" height="20" rx="5" fill="#c63d35"/>',
  lanyard:'<path d="M46 94l11 18M74 94l-11 18" fill="none" stroke="#c63d35" stroke-width="3"/><rect x="52" y="110" width="16" height="12" rx="2" fill="#f4efe2"/>',
  bandana:'<path d="M31 43Q33 18 60 18t29 25q-29-11-58 0z" fill="#c63d35"/><path d="M87 39l14 3-9 9z" fill="#c63d35"/>',
  pencil:`<g transform="rotate(-28 ${right} 52)"><rect x="${right - 3}" y="34" width="6" height="28" fill="#f2c14e" stroke-width="1.4"/><path d="M${right - 3} 62l3 7 3-7z" fill="#f4efe2" stroke-width="1.4"/></g>`,
  flower:'<g fill="#fff" stroke-width="1.2"><circle cx="34" cy="34" r="5"/><circle cx="41" cy="30" r="5"/><circle cx="43" cy="38" r="5"/><circle cx="37" cy="42" r="5"/><circle cx="39" cy="36" r="3.5" fill="#f2c14e"/></g>',
  clip:'<path d="M72 32l14 8M70 38l14 8" stroke="#f2c14e" stroke-width="3.5"/>',
  band:'<path d="M31 43q29-9 58 0" fill="none" stroke="#f4efe2" stroke-width="6"/>',
  plaster:'<g transform="rotate(-18 42 74)"><rect x="33" y="71" width="17" height="6" rx="3" fill="#f4dcb8" stroke-width="1.2"/><path d="M39 71v6M44 71v6" stroke-width="1"/></g>',
}[kind] || '');

// What a suspect does decides the clothes and adds a small sign of the job, so the picture and
// the profile agree. Matched on words, so AI-written roles are covered too.
const ROLE_LOOKS = [
  [/treasur|cashier|account/i, { outfit:'uniform', extra:'pencil', prop:'coins' }],
  [/librar|book/i, { outfit:'cardigan', extra:'clip', prop:'book', glasses:true }],
  [/volleyball|basketball|athlet|player|coach/i, { outfit:'jersey', extra:'band', prop:'ball' }],
  [/canteen|cook|chef|vendor|food/i, { outfit:'apron', extra:'bandana', prop:'ladle' }],
  [/president|leader|officer|council/i, { outfit:'blazer', extra:'none', prop:'badge' }],
  [/garden|plant/i, { outfit:'overalls', extra:'strawhat', prop:'leaf' }],
  [/guard|security/i, { outfit:'uniform', extra:'cap', prop:'badge' }],
  [/teacher|adviser|professor/i, { outfit:'barong', extra:'none', prop:'book', glasses:true }],
  [/photo/i, { outfit:'jacket', extra:'lanyard', prop:'camera' }],
];
const PROPS = {
  coins:'<g fill="#f2c14e"><ellipse cx="99" cy="106" rx="9" ry="4"/><ellipse cx="99" cy="101" rx="9" ry="4"/><ellipse cx="99" cy="96" rx="9" ry="4"/></g>',
  book:'<path d="M88 91q6-3 11 1q5-4 11-1v17q-6-3-11 1q-5-4-11-1z" fill="#c63d35"/><path d="M99 92v17" fill="none"/>',
  ball:'<circle cx="99" cy="99" r="11" fill="#fff"/><path d="M88 99q11-3 16-10M93 109q1-11 16-13M99 88q7 9 4 21" fill="none" stroke-width="1.4"/>',
  ladle:'<path d="M107 86l-9 16" fill="none" stroke-width="3.4"/><path d="M87 101q1 11 10 10t8-10z" fill="#b9c2cc"/>',
  badge:'<path d="M99 87l3.6 7.6 8.4 1-6.2 5.8 1.7 8.4-7.5-4.200-7.500 4.200 1.700-8.400-6.200-5.800 8.400-1z" fill="#f2c14e"/>',
  leaf:'<path d="M89 110q-2-22 22-23q1 23-22 23z" fill="#5a9a4a"/><path d="M89 110l15-15" fill="none" stroke-width="1.400"/>',
  camera:'<rect x="87" y="93" width="25" height="17" rx="3" fill="#3b3f4a"/><path d="M93 93l2-4h8l2 4z" fill="#3b3f4a"/><circle cx="99.500" cy="101.500" r="5" fill="#8fd0ff"/>',
};
// Where each job is usually found, drawn behind the person.
const SCENE = {
  // cash ledger and coin jar
  coins:'<path d="M4 30h34v44H4z" fill="#f4efe2"/><path d="M8 40h26M8 48h26M8 56h26M8 64h18M16 34v38" fill="none" stroke-width=".8"/><path d="M92 40h22v28H92zM96 34h14v6H96z" fill="#cfe3ea"/><ellipse cx="103" cy="60" rx="7" ry="3" fill="#f2c14e"/><ellipse cx="103" cy="54" rx="7" ry="3" fill="#f2c14e"/>',
  // bookshelves
  book:`<path d="M0 44h120M0 80h120" stroke-width="3"/>${[[3, 20, '#8f3b46'], [10, 16, '#2f6f8f'], [17, 23, '#d98a2b'], [93, 18, '#4f8a5b'], [101, 22, '#6a58c9'], [109, 15, '#8f3b46']].map(([x, y, c]) => `<path d="M${x} ${y}h6v${44 - y}h-6zM${x} ${y + 40}h6v${40 - y}h-6z" fill="${c}"/>`).join('')}`,
  // volleyball net
  ball:'<path d="M0 22h120M0 30h120M0 38h120M0 46h120M0 54h120" fill="none" stroke-width=".8"/><path d="M8 22v32M20 22v32M32 22v32M44 22v32M56 22v32M68 22v32M80 22v32M92 22v32M104 22v32M116 22v32" stroke-width=".8"/><path d="M0 20h120" stroke="#fff" stroke-width="4"/>',
  // canteen awning and menu board
  ladle:'<path d="M0 0h120v13q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0q-10 9-20 0z" fill="#c63d35"/><path d="M20 0v13M60 0v13M100 0v13" stroke="#f4efe2" stroke-width="12"/><path d="M92 38h25v30H92z" fill="#33423a"/><path d="M96 46h17M96 53h12M96 60h15" stroke="#f4efe2" stroke-width="1.4"/>',
  // hall banner and flags
  badge:'<path d="M0 10q60 20 120 0" fill="none"/><path d="M8 13l7 14 7-11zM34 18l7 14 6-12zM74 20l6 13 7-14zM98 16l7 12 7-15z" fill="#f2c14e"/><path d="M4 40h18v42L13 74l-9 8z" fill="#8f3b46"/><path d="M98 40h18v42l-9-8-9 8z" fill="#8f3b46"/>',
  // plants
  leaf:'<path d="M0 88q4-34 16-44q-2 22 0 44zM12 90q8-26 24-28q-8 14-14 30zM120 86q-4-36-18-46q4 24 0 46zM108 90q-8-24-22-26q6 14 12 28z" fill="#5a9a4a"/><circle cx="16" cy="40" r="5" fill="#f2c14e"/><circle cx="104" cy="36" r="5" fill="#d9607a"/>',
  camera:'<path d="M6 22h28v24H6zM88 28h26v22H88z" fill="#f4efe2"/><path d="M9 25h22v15H9zM91 31h20v13H91z" fill="#8fa9bd"/><path d="M0 16q60 16 120 0" fill="none"/>',
};
const roleLook = role => ROLE_LOOKS.find(([pattern]) => pattern.test(role))?.[1];
const sceneOf = prop => prop ? `<g stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" opacity=".75">${SCENE[prop]}</g>` : '';
// The item of the job, held up in one hand.
const signOf = (prop, skin, shirt) => prop ? `<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M120 122L104 108l-12 9 6 8z" fill="${shirt}"/>
  <g transform="translate(99 96) scale(1.2) translate(-99 -99)">${PROPS[prop]}</g>
  <path d="M90 108q4-5 10-3l8 4q4 4 0 9q-5 5-12 2l-6-5q-3-4 0-7zM93 108l8 4M92 113l8 4" fill="${skin}"/></g>` : '';

// The same name always gets the same face, even for names the game has never seen.
function hash(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}
function lookFor(name, given) {
  const pick = (list, part) => {
    let h = hash(`${part}:${name}`);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    return list[((h ^ (h >>> 13)) >>> 0) % list.length];
  };
  const made = [pick(SKINS, 'skin'), pick(HAIRS, 'hair'), pick(STYLES, 'style'), pick(SHIRTS, 'shirt'), pick([false, false, true], 'glasses'),
    { face:pick(FACES, 'face'), eyes:pick(EYES, 'eyes'), nose:pick(NOSES, 'nose'), outfit:pick(OUTFITS, 'outfit'), extra:pick(EXTRAS, 'extra') }];
  const look = given || LOOKS[name] || made;
  return [...look.slice(0, 5), { ...made[5], ...look[5] }];
}

let drawn = 0; // gives every drawing its own shading mask

export function portrait(name, mood = 'neutral', look, role = '') {
  const [skin, hair, style, shirt, ownGlasses, own] = lookFor(name, look);
  const job = roleLook(role);
  // A hat or hairnet from the job replaces the person's own accessory; small jewellery can stay.
  const f = job ? { ...own, outfit:job.outfit, extra: job.extra === 'none' && ['earrings', 'flower'].includes(own.extra) ? own.extra : job.extra } : own;
  const glasses = ownGlasses || Boolean(job?.glasses);
  const [brows, mouth, extra = ''] = MOODS[mood] || MOODS.neutral;
  const [head, left, right] = HEADS[f.face] || HEADS.oval;
  const id = `face${drawn += 1}`;
  const wall = WALLS[hash(`${name}wall`) % WALLS.length];
  // Engraving strokes: fine lines on the wall, closer ones down the shaded side of the face.
  const hatch = (from, to, gap, tilt) => Array.from({ length:Math.ceil((to - from) / gap) }, (_, i) => `M${from + i * gap} 0l${tilt} 120`).join('');
  const frames = f.glassesShape === 'square'
    ? '<path d="M38 55h20v13H38zM62 55h20v13H62zM58 60h4"/>'
    : '<path d="M38 61a10 9 0 1 0 20 0a10 9 0 1 0-20 0M62 61a10 9 0 1 0 20 0a10 9 0 1 0-20 0M58 60h4"/>';
  return `<svg class="portrait ${mood}" viewBox="0 0 120 120" role="img" aria-label="${name}, ${mood}">
    <defs><clipPath id="${id}"><path d="${head}"/></clipPath></defs>
    <rect width="120" height="120" fill="${wall}"/><path d="${hatch(-60, 130, 7, 40)}" stroke="${INK}" stroke-width=".7" opacity=".16"/>
    ${job ? sceneOf(job.prop) : `<path d="M0 24h13M0 48h8M0 72h13M0 96h8M107 24h13M112 48h8M107 72h13M112 96h8" stroke="${INK}" stroke-width="1.4" opacity=".4"/>`}
    <g fill="${hair}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">${BACK[style] || ''}</g>
    <g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round">${outfit(f.outfit, shirt)}</g>
    <path d="M28 104q-5 7-6 18M34 112l-2 10M92 104q5 7 6 18M86 112l2 10" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>
    <path d="M50 80h20v16q-10 9-20 0z" fill="${skin}" stroke="${INK}" stroke-width="2.2"/><path d="M50 88q10 8 20 0v-6H50z" fill="${INK}" opacity=".22"/>
    <g fill="${skin}" stroke="${INK}" stroke-width="2.2"><ellipse cx="${left}" cy="62" rx="5" ry="8"/><ellipse cx="${right}" cy="62" rx="5" ry="8"/><path d="${head}"/></g>
    <g clip-path="url(#${id})"><path d="${hatch(70, 125, 3.4, -22)}" stroke="${INK}" stroke-width=".9" opacity=".28"/></g>
    <g fill="#d9604a" opacity=".22"><ellipse cx="42" cy="72" rx="6" ry="4"/><ellipse cx="78" cy="72" rx="6" ry="4"/></g>
    <g fill="${hair}" stroke="${INK}" stroke-width="2" stroke-linejoin="round">${FRONT[style] || FRONT.short}</g>
    <path d="M42 30q8-6 19-6M45 34q6-4 12-4M74 27q6 2 9 7" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>
    <g fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      ${MARK[f.mark] || ''}${EYE[f.eyes] || EYE.dot}<path d="${NOSE[f.nose] || NOSE.line}" stroke-width="1.8"/>
      ${beard(f.beard, hair)}<path d="${brows}" stroke-width="3.2"/><path d="${mouth}" stroke-width="2.6"/>
      ${glasses ? frames : ''}${extraOf(f.extra, left, right)}${extra}</g>${signOf(job?.prop, skin, shirt)}</svg>`;
}
