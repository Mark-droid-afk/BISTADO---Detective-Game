// The first-time guide. It points at the real screen, one thing at a time, and each stage
// appears once: the briefing, the line-up, then the interrogation room.
const STAGES = {
  intro:[
    ['.dossier-file header', 'Your first case', 'Read what happened, and when and where.'],
    ['.case-rules', 'How people may lie', 'Every level lies in its own way. Check this before you trust anyone.'],
    ['.briefing .actions .primary', 'Meet the suspects', 'When you have read it, open the line-up here.'],
  ],
  lineup:[
    ['.grid.suspects .suspect', 'Six suspects', 'Each card shows where that person says they were. Interrogate to hear more, or accuse when you are sure.'],
    ['.fact-grid', 'The facts', 'These are certainly true. A statement that disagrees with them is wrong.'],
    ['[data-action="notebook"]', 'Your evidence board', 'Everything you hear is collected here, side by side.'],
  ],
  room:[
    ['.keys.two', 'Two questions', 'Each answer costs one question from your count. Ask who was with them, or what they noticed.'],
    ['#chat', 'Their answers', 'Answers appear here. Pin the ones you doubt, or tap the speaker to hear them.'],
    ['[data-action^="confirm"]', 'Accuse', 'Name the culprit and show your proof. A wrong accusation costs trust, and you will be told why it failed.'],
  ],
};

let close = () => {};
export const endTour = () => close();

// `done` is called when a stage is finished; `skip` when the player wants no more guidance.
export function tour(stage, done, skip) {
  close();
  const steps = STAGES[stage];
  const layer = document.createElement('div');
  layer.className = 'tour';
  layer.innerHTML = `<div class="spot"></div><div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title">
    <small data-own-words></small><h2 id="tour-title"></h2><p></p>
    <div class="actions"><button type="button" class="ghost" data-tour="skip">Skip the guide</button><button type="button" class="primary" data-tour="next"></button></div></div>`;
  const spot = layer.querySelector('.spot'), card = layer.querySelector('.tour-card');
  const next = layer.querySelector('[data-tour="next"]');
  let at = 0, target = null;

  // The card goes on whichever side of the target has more room.
  const place = () => {
    if (!target?.isConnected) return finish();
    const box = target.getBoundingClientRect();
    const top = Math.max(8, box.top - 8), bottom = Math.min(innerHeight - 8, box.bottom + 8);
    Object.assign(spot.style, { top:`${top}px`, left:`${box.left - 8}px`, width:`${box.width + 16}px`, height:`${Math.max(0, bottom - top)}px` });
    const height = card.offsetHeight + 12, width = card.offsetWidth + 20;
    let y = innerHeight - height, x = box.left;
    if (innerHeight - bottom >= height) y = bottom + 12;
    else if (top >= height) y = top - height;
    else if (innerWidth - box.right >= width) { x = box.right + 20; y = top; } // beside a tall target
    else if (box.left >= width) { x = box.left - width; y = top; }
    card.style.top = `${Math.max(12, Math.min(y, innerHeight - height))}px`;
    card.style.left = `${Math.min(innerWidth - card.offsetWidth - 12, Math.max(12, x))}px`;
  };
  const draw = () => {
    const [selector, title, text] = steps[at];
    target = document.querySelector(`#app ${selector}`);
    if (!target) return step();
    layer.querySelector('small').textContent = `${at + 1} / ${steps.length}`;
    layer.querySelector('h2').textContent = title;
    layer.querySelector('p').textContent = text;
    next.textContent = at === steps.length - 1 ? 'Got it' : 'Next';
    target.scrollIntoView({ block:target.offsetHeight > innerHeight * .5 ? 'start' : 'center', behavior:'instant' });
    requestAnimationFrame(() => { place(); next.focus({ preventScroll:true }); });
    setTimeout(() => layer.isConnected && place(), 350); // again once the page has settled
  };
  const step = () => { at += 1; if (at < steps.length) return draw(); finish(); done(); };
  const key = event => {
    event.stopPropagation(); // game shortcuts wait until the guide is closed
    if (event.key === 'Escape') { finish(); skip(); }
  };
  function finish() {
    layer.remove();
    removeEventListener('resize', place);
    removeEventListener('scroll', place);
    removeEventListener('keydown', key, true);
    close = () => {};
  }
  close = finish;
  next.onclick = step;
  layer.querySelector('[data-tour="skip"]').onclick = () => { finish(); skip(); };
  addEventListener('resize', place);
  addEventListener('scroll', place, { passive:true });
  addEventListener('keydown', key, true);
  document.body.append(layer);
  draw();
}
