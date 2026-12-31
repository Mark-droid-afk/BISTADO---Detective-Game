// Original artwork for the items found during a case.
const art = {
  receipt:'<path d="M34 14h52v92l-9-6-8 6-9-6-9 6-8-6-9 6z" fill="#fdf8ea"/><path d="M42 30h36M42 42h36M42 54h24M42 66h36" stroke="#8a7f68" stroke-width="4"/><circle cx="72" cy="80" r="13" fill="none" stroke="#b3261e" stroke-width="4"/><path d="M65 80l5 5 9-10" fill="none" stroke="#b3261e" stroke-width="4"/>',
  photo:'<g transform="rotate(-7 60 60)"><rect x="22" y="20" width="76" height="84" fill="#fff"/><rect x="29" y="27" width="62" height="54" fill="#31476b"/><circle cx="76" cy="40" r="7" fill="#ffd86b"/><path d="M29 81l20-30 14 20 10-12 18 22z" fill="#18233a"/><path d="M40 92h40" stroke="#8a7f68" stroke-width="4"/></g>',
  lace:'<path d="M32 6q4 44 28 52 24-8 28-52" fill="none" stroke="#b3261e" stroke-width="9"/><rect x="52" y="52" width="16" height="14" fill="#c9ccd6"/><rect x="34" y="64" width="52" height="48" rx="6" fill="#fdf8ea"/><circle cx="50" cy="82" r="8" fill="#31476b"/><path d="M40 102q10-16 20 0z" fill="#31476b"/><path d="M66 80h14M66 90h14M66 100h9" stroke="#8a7f68" stroke-width="3"/>',
};
art.stub = '<path d="M34 14h52v48l-8 8-7-9-9 11-8-10-9 9-11-7z" fill="#fdf8ea"/><path d="M42 30h36M42 42h20M68 42h10M42 52h14" stroke="#8a7f68" stroke-width="4"/><text x="60" y="102" text-anchor="middle" font-size="30" font-family="monospace" font-weight="bold" fill="#ffd86b">?</text>';
art.blurry = `<g opacity=".75" style="filter:blur(1.5px)">${art.photo}</g>`;

export const itemArt = kind => `<svg class="item-art" viewBox="0 0 120 120" aria-hidden="true">${art[kind]}</svg>`;
