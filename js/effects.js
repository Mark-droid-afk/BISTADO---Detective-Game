// Page transition and scroll animations. Off when motion is reduced.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
let watcher;

export function wipe() {
  if (still()) return;
  document.querySelector('.wipe')?.remove();
  const cover = document.createElement('div');
  cover.className = 'wipe';
  cover.innerHTML = '<img src="icon.svg" alt="">';
  cover.onanimationend = event => { if (event.target === cover) cover.remove(); };
  document.body.append(cover);
}

// Elements marked data-reveal slide in when they scroll into view.
export function reveal() {
  watcher?.disconnect();
  if (still() || !window.IntersectionObserver) return;
  watcher = new IntersectionObserver(entries => entries.filter(e => e.isIntersecting).forEach(e => {
    e.target.classList.remove('waiting');
    watcher.unobserve(e.target);
  }), { threshold:.1 });
  document.querySelectorAll('[data-reveal]').forEach(el => { el.classList.add('waiting'); watcher.observe(el); });
}

export function confetti() {
  if (still()) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('i');
    piece.style.cssText = `left:${Math.random() * 100}%;background:var(--s${i % 5 + 1});animation-delay:${Math.random() * .6}s;animation-duration:${2 + Math.random() * 1.5}s`;
    box.append(piece);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 4500);
}

// Placeholder shapes shown the first time each page is opened, while its pictures load.
const loaded = new Set();
export function skeleton(screen, key) {
  document.querySelector('.skeleton')?.remove();
  const page = screen === 'case' ? key.replace(/\d+$/, '') : key;
  if (loaded.has(page)) return;
  loaded.add(page);
  const kind = screen === 'welcome' ? 'site' : ['dashboard', 'awards', 'settings', 'story'].includes(screen) ? 'menu' : 'game';
  const box = document.createElement('div');
  box.className = `skeleton ${kind}`;
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `${kind === 'menu' ? '<aside><i></i><i></i><i></i><i></i></aside>' : ''}<div><i class="title"></i><i class="wide"></i><div><i></i><i></i><i></i></div><i class="wide"></i></div>`;
  document.body.append(box);
  setTimeout(() => box.remove(), 450);
}
