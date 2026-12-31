// Story mode: five linked cases during Foundation Week, unlocked one after another.
import { pickText } from './lang.js';
import { VIEWS, shell } from './shell.js';
import { button } from './ui.js';
import { MODES } from './content.js';
import { save } from './store.js';

import { CHAPTERS } from './chapters.js';
export { CHAPTERS };

const LEVELS = ['easy', 'medium', 'hard', 'hell'];

VIEWS.story = data => {
  const level = LEVELS.includes(data.storyMode) ? data.storyMode : 'easy';
  const m = MODES[level];
  const actions = { level:key => { data.storyMode = key; save(data); VIEWS.story(data); } };
  const picker = `<div class="card levels"><h2>Difficulty</h2><div role="group" aria-label="Story difficulty">${LEVELS.map(k => button(MODES[k].label, `level:${k}`, `class="lv-${k}" aria-pressed="${k === level}"`)).join('')}</div>
    <p class="muted">${m.hearts} ${m.hearts === 1 ? 'heart' : 'hearts'} · ${m.questions} questions · ${m.cleared} cleared at the start${m.seconds ? ' · 3 minute clock' : ''}</p></div>`;
  const list = CHAPTERS.map((c, i) => {
    const done = i < data.story, open = i <= data.story;
    return `<li class="card chapter lv-${level} ${done ? 'done' : ''}"><span class="level"><span>0${i + 1}</span></span><div><h3>${pickText(c.title)}</h3><p class="muted">${open ? pickText(c.intro) : 'Solve the chapter above to unlock.'}</p></div>
      ${button(done ? 'Replay' : open ? 'Start' : 'Locked', `chapter:${i}`, `class="${open && !done ? 'primary' : ''}" ${open ? '' : 'disabled'}`)}</li>`;
  }).join('');
  actions.chapter = i => VIEWS.chapter(Number(i));
  shell(data, 'story', 'Story mode', `<p class="muted">Foundation Week · ${Math.min(data.story, CHAPTERS.length)} of ${CHAPTERS.length} chapters solved</p>${picker}<ol class="chapters">${list}</ol>`, actions);
};
