// The website: a summary home page plus one detailed page for each header tab.
import { show, button } from './ui.js';
import { PAGES } from './pages.js';
import { reveal } from './effects.js';
import { MODES } from './content.js';
import { langButton } from './shell.js';

const TABS = [['', 'Home'], ['how', 'How to play'], ['preview', 'Preview'], ['modes', 'Modes']];
const brand = `<a class="brand" href="#/"><img src="icon.svg" alt="" width="52" height="52"><b>Bistado</b></a>`;
let actions, theme, shown;

const footer = tabs => `<footer>
  <div class="foot-grid">
    <section class="foot-about"><img src="logo.svg" alt="Bistado – Detective Game" width="880" height="700">
      <p>“Every story has a witness. Only one has a lie.”</p></section>
    <section><h2>Explore</h2><nav aria-label="Footer">${tabs}</nav></section>
    <section><h2>Difficulty</h2><ul>${Object.values(MODES).map(m => `<li><a href="#/modes">${m.label}</a></li>`).join('')}</ul></section>
    <section class="foot-play"><h2>Open a case</h2><p>Six suspects are waiting. No account needed, and your progress stays on this device.</p>${button('Enter the office', 'enter', 'class="primary"')}</section>
  </div>
  <div class="foot-base"><p>© 2026 Mark Jade D. Gurrobat · Bistado, a detective puzzle</p>${button('Back to top ↑', 'top', 'class="to-top"')}</div>
</footer>`;

const current = () => location.hash.replace(/^#\/?/, '');

let timer;
function carousel() {
  clearInterval(timer);
  const root = document.querySelector('.carousel');
  if (!root) return;
  const track = root.querySelector('.slides');
  const dots = [...root.querySelectorAll('[data-slide]')];
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = i => track.scrollTo({ left:((i + dots.length) % dots.length) * track.clientWidth, behavior:'smooth' });
  root.querySelectorAll('[data-step]').forEach(b => { b.onclick = () => go(index() + Number(b.dataset.step)); });
  dots.forEach((dot, i) => { dot.onclick = () => go(i); });
  track.onscroll = () => dots.forEach((dot, i) => dot.toggleAttribute('aria-current', i === index()));
  // It advances by itself unless someone is using it or prefers less motion.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
  if (!still) timer = setInterval(() => { if (root.isConnected && !root.matches(':hover, :focus-within')) go(index() + 1); }, 4500);
}

function render() {
  const page = Object.hasOwn(PAGES, current()) ? current() : '';
  const tabs = TABS.map(([id, label]) => `<a href="#/${id}" ${id === page ? 'aria-current="page"' : ''}>${label}</a>`).join('');
  show(`<div class="site">
    <header>${brand}<nav aria-label="Pages">${tabs}</nav><div class="head-actions">${langButton(theme.lang())}${button(theme.dark() ? '☀️' : '🌙', 'theme', `class="round" aria-label="${theme.dark() ? 'Light' : 'Dark'} mode"`)}${button('Play', 'enter', 'class="primary"')}</div></header>
    <div class="content">${PAGES[page]()}</div>
    ${footer(tabs)}
  </div>`, actions, 'welcome', `site-${page}`);
  carousel();
  if (shown !== page) reveal(); // a theme change redraws without replaying the animations
  shown = page;
}

export function openSite() {
  history.replaceState(null, '', '#/');
  shown = undefined;
  render();
}

export function showWelcome(onEnter, onPlay, themeSwitch) {
  theme = themeSwitch;
  // Leaving the website clears the tab from the address bar.
  const leave = then => arg => { history.replaceState(null, '', location.pathname); shown = undefined; then(arg); };
  actions = { enter: leave(onEnter), play: leave(onPlay), theme: () => { theme.toggle(); render(); }, lang: () => { theme.nextLang(); render(); },
    top: () => window.scrollTo({ top:0, behavior:'smooth' }) };
  window.addEventListener('hashchange', () => {
    if (document.body.dataset.screen === 'welcome') render();
  });
  render();
}
