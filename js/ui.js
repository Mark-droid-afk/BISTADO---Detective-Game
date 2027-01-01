// Small DOM helpers shared by the screens.
import { drawIcons } from './icons.js';
import { wipe, skeleton } from './effects.js';
import { setScene } from './sound.js';
import { guardBack } from './nav.js';

const app = document.getElementById('app');
const modal = document.getElementById('modal');

export const button = (text, action, extra = '') => `<button data-action="${action}" ${extra}>${text}</button>`;

function bind(root, actions) {
  root.querySelectorAll('[data-action]').forEach(el => {
    el.onclick = () => { const [name, arg] = el.dataset.action.split(':'); actions[name](arg); };
  });
}
// `screen` picks the background in styles.css. Scrolls up only when the screen changes.
export function show(html, actions, screen = '', key = screen) {
  const tipBox = document.getElementById('tip');
  if (tipBox) tipBox.hidden = true;
  const changed = app.dataset.key !== key;
  app.dataset.key = key;
  document.body.dataset.screen = screen;
  app.innerHTML = drawIcons(html);
  bind(app, actions);
  // Moving between dashboard tabs is instant; other screen changes get a quick transition.
  const menu = ['dashboard', 'awards', 'settings', 'story'];
  const tabSwitch = menu.includes(screen) && menu.includes(app.dataset.screen);
  app.dataset.screen = screen;
  app.classList.toggle('entering', changed && !tabSwitch); // no replay when a screen only updates
  setScene(screen);
  guardBack();
  if (screen !== 'case' && screen !== 'result') document.body.style.removeProperty('--photo'); // drop the last case's backdrop
  if (!changed) return;
  window.scrollTo({ top:0, behavior:'instant' });
  if (!tabSwitch && screen !== 'case') wipe();
  if (key !== 'calling') skeleton(screen, key); // the waiting screen is itself a loading screen
}
export function openModal(html, actions = {}) {
  modal.innerHTML = drawIcons(html) + button('Close', 'close', 'class="ghost"');
  bind(modal, { close: () => modal.close(), ...actions });
  if (!modal.open) modal.showModal();
}
export const closeModal = () => modal.close();

// A way back up on long pages.
const up = Object.assign(document.createElement('button'), { id:'up', type:'button', hidden:true, textContent:'↑', title:'Back to top' });
up.setAttribute('aria-label', 'Back to top');
up.onclick = () => window.scrollTo({ top:0, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
document.body.append(up);
addEventListener('scroll', () => { up.hidden = scrollY < 700; }, { passive:true });

// One tooltip for anything with data-tip (the chart marks).
const tipBox = Object.assign(document.createElement('div'), { id:'tip', hidden:true });
document.body.append(tipBox);
for (const type of ['pointerover', 'focusin']) document.addEventListener(type, event => {
  const mark = event.target.closest?.('[data-tip]');
  tipBox.hidden = !mark;
  if (!mark) return;
  const box = mark.getBoundingClientRect();
  tipBox.textContent = mark.dataset.tip;
  tipBox.style.left = `${Math.min(Math.max(box.left + box.width / 2, 80), innerWidth - 80)}px`;
  tipBox.style.top = `${Math.max(box.top, 48)}px`;
});
addEventListener('scroll', () => { tipBox.hidden = true; }, { passive:true });
