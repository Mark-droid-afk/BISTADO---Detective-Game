// The string board. The player can move pins and tie strings of their own; what suspects said
// (red and gold strings) is read-only, so the board can never change the facts of a case.
import { t } from './lang.js';
import { button } from './ui.js';

const home = game => ({
  ...Object.fromEntries(game.suspects.map((s, i) => [`s${i}`, [17 + (i % 3) * 33, i < 3 ? 13 : 87]])),
  ...Object.fromEntries(game.places.map((p, i) => [`p${i}`, [17 + i * 33, 50]])),
});

const state = game => (game.board ||= { pos:home(game), ties:[] });

function strings(game, marks) {
  const { pos, ties } = state(game);
  const line = (a, b, kind) => {
    const [x1, y1] = pos[a], [x2, y2] = pos[b];
    return `<path class="string ${kind}" d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 6} ${x2} ${y2}"/>`;
  };
  return game.suspects.map(s => {
    const heard = game.notes.some(n => n.key === `${s.id}-who`);
    return line(`s${s.id}`, `p${game.places.indexOf(s.place)}`, marks.has(`${s.id}-see`) ? 'clash' : '')
      + (heard && s.mate ? line(`s${s.id}`, `s${s.mate.id}`, `mate ${marks.has(`${s.id}-who`) ? 'clash' : ''}`) : '');
  }).join('') + ties.map(([a, b]) => line(a, b, 'own')).join('');
}

export function stringBoard(game, marks) {
  const { pos } = state(game);
  const pin = (key, text, kind) => `<button type="button" class="pin ${kind}" data-pin="${key}" style="left:${pos[key][0]}%;top:${pos[key][1]}%">${text}</button>`;
  return `<div class="board-tools">${button(t('move'), 'none', 'data-tool="move" aria-pressed="true"')}${button(t('tie'), 'none', 'data-tool="tie" aria-pressed="false"')}
    ${button(t('undo'), 'none', 'data-tool="undo"')}${button(t('reset'), 'none', 'data-tool="reset"')}</div>
    <div class="cork" data-tool-mode="move"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${strings(game, marks)}</svg>
    ${game.suspects.map(s => pin(`s${s.id}`, s.name, game.cleared.includes(s.id) ? 'ok' : '')).join('')}
    ${game.places.map((p, i) => pin(`p${i}`, p.name, 'place')).join('')}</div>
    <p class="muted">${t('strings')}</p>`;
}

export function bindBoard(game, marks, changed) {
  const cork = document.querySelector('.cork');
  const svg = cork.querySelector('svg');
  let picked = null, dragging = null;
  const redraw = () => { svg.innerHTML = strings(game, marks); changed(); };
  const place = (pin, [x, y]) => { pin.style.left = `${x}%`; pin.style.top = `${y}%`; };
  const unpick = () => { picked?.classList.remove('picked'); picked = null; };

  document.querySelectorAll('[data-tool]').forEach(el => {
    el.onclick = () => {
      const tool = el.dataset.tool;
      unpick();
      if (tool === 'undo') state(game).ties.pop();
      else if (tool === 'reset') {
        game.board = { pos:home(game), ties:[] };
        cork.querySelectorAll('.pin').forEach(p => place(p, game.board.pos[p.dataset.pin]));
      } else {
        cork.dataset.toolMode = tool;
        document.querySelectorAll('[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', b === el));
      }
      redraw();
    };
  });

  cork.querySelectorAll('.pin').forEach(pin => {
    const key = pin.dataset.pin;
    const moveTo = (x, y) => {
      state(game).pos[key] = [Math.min(92, Math.max(8, x)), Math.min(93, Math.max(7, y))];
      place(pin, state(game).pos[key]);
      redraw();
    };
    pin.onclick = () => {
      if (cork.dataset.toolMode !== 'tie') return;
      if (!picked) { picked = pin; pin.classList.add('picked'); return; }
      const a = picked.dataset.pin, ties = state(game).ties;
      if (a !== key) {
        const same = ties.findIndex(([x, y]) => (x === a && y === key) || (x === key && y === a));
        if (same < 0) ties.push([a, key]); else ties.splice(same, 1); // tying twice removes the string
      }
      unpick();
      redraw();
    };
    pin.onpointerdown = e => {
      if (cork.dataset.toolMode !== 'move') return;
      dragging = pin;
      pin.setPointerCapture(e.pointerId);
    };
    pin.onpointermove = e => {
      if (dragging !== pin) return;
      const box = cork.getBoundingClientRect();
      moveTo((e.clientX - box.left) / box.width * 100, (e.clientY - box.top) / box.height * 100);
    };
    pin.onpointerup = pin.onpointercancel = () => { dragging = null; };
    // Arrow keys move a pin for keyboard players.
    pin.onkeydown = e => {
      const step = { ArrowLeft:[-3, 0], ArrowRight:[3, 0], ArrowUp:[0, -3], ArrowDown:[0, 3] }[e.key];
      if (!step || cork.dataset.toolMode !== 'move') return;
      e.preventDefault();
      moveTo(state(game).pos[key][0] + step[0], state(game).pos[key][1] + step[1]);
    };
  });
}
