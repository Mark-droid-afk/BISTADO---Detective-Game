// Things that make a case easier to follow: typed answers, vibration, verdict stamps and pause.
import { button } from './ui.js';
import { drawIcons } from './icons.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');

// Answers type themselves out. Milliseconds per letter; 'off' shows them at once.
const SPEEDS = { slow:45, normal:22, fast:9 };
let finishTyping = null;
export const skipTyping = () => { finishTyping?.(); };
export const typing = () => Boolean(finishTyping);

export function typeIn(el, speed, box) {
  skipTyping();
  const ms = SPEEDS[speed] ?? (speed === 'off' ? 0 : SPEEDS.normal);
  if (!el || !ms || still()) return;
  const text = el.textContent;
  // The unseen half holds the space, so the conversation does not jump while typing.
  el.dataset.ownWords = '';
  const shown = document.createElement('span');
  const rest = Object.assign(document.createElement('span'), { className:'untyped', textContent:text });
  el.replaceChildren(shown, rest);
  box?.classList.add('typing');
  let n = 0;
  const done = () => {
    clearInterval(timer);
    finishTyping = null;
    el.textContent = text;
    box?.classList.remove('typing');
  };
  const timer = setInterval(() => {
    if (!el.isConnected || ++n >= text.length) return done();
    shown.textContent = text.slice(0, n);
    rest.textContent = text.slice(n);
  }, ms);
  finishTyping = done;
}

export function buzz(data, pattern) {
  if (data.vibrate !== false) navigator.vibrate?.(pattern);
}

const HEART = 'M50 88C-14 46 12 2 50 28C88 2 114 46 50 88Z';
const brokenHeart = `<svg class="broken" viewBox="-8 0 116 96" aria-hidden="true">
  <path class="left" d="${HEART}"/><path class="right" d="${HEART}"/></svg>`;

// A rubber stamp slams over the screen for a moment. It never blocks a tap.
export function verdict(text, good) {
  document.querySelector('.verdict')?.remove();
  const el = document.createElement('div');
  el.className = `verdict ${good ? 'good' : 'bad'}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `${good ? '' : brokenHeart}<b>${text}</b>`;
  document.body.append(el);
  if (el.showPopover) { el.popover = 'manual'; el.showPopover(); } // sits above an open pop-up
  setTimeout(() => el.remove(), 1600);
}

// A full-screen cover, so the statements cannot be studied while the clock is stopped.
export function pauseScreen(onResume) {
  if (document.getElementById('pause')) return;
  const box = document.createElement('dialog');
  box.id = 'pause';
  box.innerHTML = drawIcons(`<div><p class="stamp">Paused</p><h2>Case paused</h2><p>The clock is stopped.</p>${button('Resume', 'resume', 'class="primary"')}</div>`);
  box.querySelector('button').onclick = () => box.close();
  box.addEventListener('close', () => { box.remove(); onResume(); });
  document.body.append(box);
  box.showModal();
}
