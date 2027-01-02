// Story mode: four stories, one per difficulty, each unlocked chapter by chapter.
import { pickText } from './lang.js';
import { VIEWS, shell } from './shell.js';
import { button } from './ui.js';
import { MODES, SCENES } from './content.js';
import { save } from './store.js';
import { SAGAS } from './sagas.js';

export { SAGAS };
const LEVELS = Object.keys(SAGAS);
export const levelOf = data => LEVELS.includes(data.storyMode) ? data.storyMode : 'easy';
export const solvedIn = (data, level) => Math.min(Number(data.progress?.[level]) || 0, SAGAS[level].chapters.length);

VIEWS.story = data => {
  const level = levelOf(data), m = MODES[level], saga = SAGAS[level], solved = solvedIn(data, level);
  const actions = {
    level:key => { data.storyMode = key; save(data); VIEWS.story(data); },
    chapter:i => VIEWS.chapter(Number(i)),
  };
  const files = LEVELS.map(k => button(`<small>${MODES[k].label}</small><b>${pickText(SAGAS[k].name)}</b><span>${solvedIn(data, k)} / 5</span>`,
    `level:${k}`, `class="saga lv-${k}" aria-pressed="${k === level}"`)).join('');
  const rules = [`${m.hearts} ${m.hearts === 1 ? 'heart' : 'hearts'}`, `${m.questions} questions`, `${m.cleared} cleared`, ...(m.seconds ? ['4 min timer'] : [])];
  const list = saga.chapters.map((c, i) => {
    const done = i < solved, open = i <= solved, scene = SCENES[c.incident];
    const state = done ? 'Solved' : open ? 'Open' : 'Locked';
    return `<li class="card chapter ${state.toLowerCase()} lv-${level}">
      <span class="day"><small>Day</small><b>${i + 1}</b></span>
      <div class="info"><h3>${pickText(c.title)}</h3>
        <p class="when-line"><time>${scene.time}</time><span>${scene.place}</span></p>
        <p>${open ? pickText(c.intro) : 'Solve the chapter above to unlock.'}</p>
        ${done ? `<p class="after">${pickText(c.outro)}</p>` : ''}</div>
      <div class="side-end"><span class="mark-state">${state}</span>
      ${button(done ? 'Replay' : open ? 'Start' : 'Locked', `chapter:${i}`, `class="${open && !done ? 'primary' : ''}" ${open ? '' : 'disabled'}`)}</div></li>`;
  }).join('');
  shell(data, 'story', 'Story mode', `<div class="sagas" role="group" aria-label="Story difficulty">${files}</div>
    <div class="card saga-head lv-${level}"><h2>${pickText(saga.name)}</h2><p>${pickText(saga.pitch)}</p>
      <ul class="rules">${rules.map(r => `<li>${r}</li>`).join('')}</ul>
      <div class="meter"><i style="width:${solved / 5 * 100}%"></i></div></div>
    <ol class="chapters">${list}</ol>`, actions);
};
