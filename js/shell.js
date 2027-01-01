// The frame around the menu pages: side tabs, and the bell and theme icons at the top right.
import { dateTime } from './store.js';
import { show, button, openModal } from './ui.js';
import { save } from './store.js';
import { setSound } from './sound.js';
import { setLanguage } from './lang.js';
import { translateTo } from './translate.js';

export const VIEWS = {}; // each page adds itself here

export function applyPreferences(data) {
  const root = document.documentElement;
  for (const key of ['dark', 'contrast', 'calm', 'lefty']) root.classList.toggle(key, Boolean(data[key]));
  root.style.fontSize = { small:'90%', medium:'100%', large:'118%' }[data.textSize] || '100%';
  setSound(data);
  setLanguage(data.lang);
  translateTo(data.lang);
}

// The quick language switch: English, Tagalog, Taglish, and round again.
const CODES = { en:'EN', tl:'TL', taglish:'TG' };
export const nextLanguage = code => Object.keys(CODES)[(Object.keys(CODES).indexOf(code) + 1) % 3];
export const langButton = code => button(`<span data-own-words>${CODES[code] || 'EN'}</span>`, 'lang', 'class="round lang" aria-label="Change language" title="Change language"');

const TABS = [['dashboard', '🏠', 'Home'], ['story', '📖', 'Story'], ['awards', '🏆', 'Awards'], ['settings', '⚙️', 'Settings']];

// The inbox lists what happened between cases, split into unread and read.
function inbox(data, redraw) {
  const changed = () => { save(data); redraw(); inbox(data, redraw); };
  const list = read => data.notices.map((n, i) => ({ ...n, i })).filter(n => n.read === read);
  const group = (name, items, read) => items.length ? `<h3>${name} (${items.length})</h3><ul class="inbox">${items.map(n => {
    const body = `<span>${n.text}</span>${n.at ? `<small>${dateTime(n.at, data.lang)}</small>` : n.day ? `<small>${n.day}</small>` : ''}`;
    return `<li>${read ? `<div>${body}</div>` : button(body, `read:${n.i}`, 'class="unread" title="Mark as read"')}</li>`;
  }).join('')}</ul>` : '';
  const unread = list(false), read = list(true);
  openModal(`<h2>Notifications</h2>${data.notices.length
    ? `<div class="inbox-tools">${button('Read all', 'readAll', unread.length ? '' : 'disabled')}${button('Clear all', 'clearAll')}</div>${group('Unread', unread, false)}${group('Read', read, true)}`
    : '<p>Nothing yet.</p>'}`, {
    read: i => { data.notices[i].read = true; changed(); },
    readAll: () => { data.notices.forEach(n => { n.read = true; }); changed(); },
    clearAll: () => { data.notices = []; changed(); },
  });
}

export function shell(data, active, title, body, actions = {}) {
  const redraw = () => VIEWS[active](data);
  const unread = data.notices.filter(n => !n.read).length;
  show(`<div class="shell">
    <nav class="side" aria-label="Main"><div class="brand"><img src="icon.svg" alt="" width="96" height="96"><img class="wordmark" src="wordmark.svg" alt="Bistado" width="863" height="190"></div>
      ${TABS.map(([id, icon, label]) => button(`${icon} <span>${label}</span>`, `go:${id}`, id === active ? 'aria-current="page"' : '')).join('')}
      ${button('🌐 <span>Homepage</span>', 'site', 'class="to-site"')}
    </nav>
    <div class="page">
      <div class="bar-top"><h1>${title}</h1><div class="icons">
        ${button(`🔔${unread ? `<em>${unread}</em>` : ''}`, 'inbox', `class="round" aria-label="Notifications, ${unread} unread" title="Notifications"`)}
        ${langButton(data.lang)}
        ${button(data.dark ? '☀️' : '🌙', 'theme', `class="round" aria-label="${data.dark ? 'Light' : 'Dark'} mode" title="${data.dark ? 'Light' : 'Dark'} mode"`)}
      </div></div>
      ${body}
    </div></div>`, {
    go: id => VIEWS[id](data),
    site: () => VIEWS.site(),
    theme: () => { data.dark = !data.dark; save(data); applyPreferences(data); redraw(); },
    inbox: () => inbox(data, redraw),
    lang: () => { data.lang = nextLanguage(data.lang); save(data); applyPreferences(data); redraw(); },
    ...actions,
  }, active);
}
