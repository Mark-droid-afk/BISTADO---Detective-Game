// The waiting screen between pages and scroll animations. Off when motion is reduced.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
let watcher;

const QUOTES = ['Every story has a witness. Only one has a lie.', 'Read the facts before you read the faces.', 'A calm suspect can still be wrong.', 'Who was with you? Ask it twice.'];
let turn = 0;
// The waiting screen between pages: long enough to feel like a change of scene.
export function wipe() {
  if (still()) return;
  document.querySelector('.wipe')?.remove();
  const cover = document.createElement('div');
  cover.className = 'wipe';
  cover.setAttribute('role', 'status');
  cover.innerHTML = `<img src="icon.svg" alt="" width="96" height="96"><p>${QUOTES[turn++ % QUOTES.length]}</p><i aria-label="Loading"></i>`;
  cover.onanimationend = event => { if (event.target === cover) cover.remove(); };
  document.body.append(cover);
  setTimeout(() => cover.remove(), 2000); // in case the animation never ran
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
