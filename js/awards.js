// Achievements, rank and the full case history.
import { VIEWS, shell } from './shell.js';
import { achievements, rankOf } from './progress.js';
import { entry } from './dashboard.js';
import { MODES } from './content.js';

VIEWS.awards = data => {
  const list = achievements(data), rank = rankOf(data);
  const records = Object.entries(MODES).map(([key, m]) => {
    const wins = data.log.filter(g => g.modeKey === key && g.won);
    return `<li><b>${m.label}</b><span class="muted">${wins.length ? `${wins.length} solved · fastest ${Math.min(...wins.map(g => g.seconds))}s` : 'No wins yet'}</span></li>`;
  }).join('');
  shell(data, 'awards', 'Achievements', `
    <p class="muted">${list.filter(a => a.done).length} of ${list.length} unlocked · Rank: ${rank.name} · ${rank.xp} XP</p>
    <div class="grid awards">${list.map(a => `<div class="card award ${a.done ? 'done' : ''}">🏆<div><h3>${a.title}</h3><p class="muted">${a.text}</p>
      <div class="meter"><i style="width:${a.have / a.goal * 100}%"></i></div><small>${a.done ? 'Unlocked' : `${a.have} of ${a.goal}`}</small></div></div>`).join('')}</div>
    <div class="card stack tight"><h2>Personal records</h2><ul class="list">${records}</ul></div>
    <div class="card stack tight"><h2>Case history</h2>${data.log.length ? `<ul class="list">${data.log.slice(-30).reverse().map(entry).join('')}</ul>` : '<p class="muted">Your solved, lost and quit cases appear here.</p>'}</div>`);
};
