// Overview: rank, quick starts, charts and recent activity.
import { button } from './ui.js';
import { MODES, OFFENSES } from './content.js';
import { VIEWS, shell } from './shell.js';
import { bars, rows, donut, line, stacked } from './charts.js';
import { restore } from './saved.js';
import { rankOf, dayStreak, starText } from './progress.js';
import { dayOf, dateTime } from './store.js';
import { install, canInstall } from './install.js';
import { story } from './lang.js';
import { SCENES } from './content.js';

export const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const RESULTS = { won:'Won', lost:'Lost', quit:'Quit' };
// When a case was played; older entries only kept the day.
const played = g => g.at ? dateTime(g.at, document.documentElement.lang === 'fil' ? 'taglish' : 'en') : g.date;
export const entry = g => `<li><div><b>${g.mode} case${g.daily ? ' · daily' : ''}${g.story ? ' · story' : ''}</b><br><span class="muted">${played(g)} · ${g.seconds}s${g.stars ? ` · ${starText(g.stars)}` : ''}</span></div><span class="tag ${g.result}">${RESULTS[g.result]}</span></li>`;

const row = g => `<tr class="${g.result}"><td><b>${kind(g)}</b>${titleOf(g) ? `<small>${titleOf(g)}</small>` : ''}</td><td><time>${played(g)}</time></td><td>${g.seconds}s</td><td>${g.stars ? starText(g.stars) : '–'}</td><td><span class="tag ${g.result}">${RESULTS[g.result]}</span></td></tr>`;

// What the charts and activity log show. Kept while the app is open.
const filter = { period:'all', mode:'all', result:'all' };
const search = { text:'', limit:10 };
const titleOf = g => SCENES[g.title] ? story(g.title).title : '';
const kind = g => `${g.mode}${g.daily ? ' · daily' : ''}${g.story ? ' · story' : ''}${g.weekly ? ' · weekly' : ''}${g.noNotes ? ' · no notes' : ''}`;
// Every word typed must appear somewhere in the row, including the case's title.
function matches(log) {
  const words = search.text.toLowerCase().split(/\s+/).filter(Boolean);
  return log.filter(g => { const text = `${kind(g)} ${g.result} ${RESULTS[g.result]} ${played(g)} ${g.title} ${titleOf(g)}`.toLowerCase(); return words.every(w => text.includes(w)); });
}
function logTable(view, total) {
  const found = matches(view);
  if (!found.length) return `<p class="muted">${!total ? 'No cases yet. Open one.' : search.text ? 'No cases match your search.' : 'No cases match this filter.'}</p>`;
  return `<div class="table"><table><thead><tr><th>Case</th><th>Played</th><th>Took</th><th>Stars</th><th>Result</th></tr></thead><tbody>${found.slice(-search.limit).reverse().map(row).join('')}</tbody></table></div>
    ${found.length > search.limit ? '<button type="button" data-more>Show more</button>' : ''}`;
}
const FILTERS = [
  ['period', 'Period', [['all', 'All time'], ['1', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days']]],
  ['mode', 'Mode', [['all', 'All modes'], ...Object.entries(MODES).map(([key, m]) => [key, m.label])]],
  ['result', 'Result', [['all', 'All results'], ...Object.entries(RESULTS)]],
];
function filtered(log) {
  const from = new Date();
  from.setDate(from.getDate() - (Number(filter.period) - 1));
  return log.filter(g => (filter.period === 'all' || g.day >= dayOf(from))
    && (filter.mode === 'all' || g.modeKey === filter.mode) && (filter.result === 'all' || g.result === filter.result));
}
const filterBar = shown => `<div class="card filters">${FILTERS.map(([key, name, options]) => `<label>${name}<select data-filter="${key}">${options.map(([value, text]) =>
  `<option value="${value}" ${filter[key] === value ? 'selected' : ''}>${text}</option>`).join('')}</select></label>`).join('')}
  <p class="muted" role="status">${shown} ${shown === 1 ? 'case' : 'cases'} shown</p></div>`;

VIEWS.dashboard = data => {
  const log = data.log, total = log.length, count = test => log.filter(test).length;
  const view = filtered(log), inView = test => view.filter(test).length;
  const wins = count(g => g.won), rank = rankOf(data), today = dayOf();
  const minutes = list => Math.round(list.reduce((sum, g) => sum + g.seconds, 0) / 60);
  const modes = Object.entries(MODES).map(([key, m], i) => {
    const games = view.filter(g => g.modeKey === key);
    return { label:m.label, color:`var(--s${i + 1})`, games, value:games.length };
  });
  const days = Array.from({ length:14 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 13 + i);
    return { label:date.toLocaleDateString(data.lang === 'tl' ? 'fil-PH' : 'en-US', { month:'short', day:'numeric' }), value:inView(g => g.day === dayOf(date)) };
  });
  const results = [['Won', 'won', '--good'], ['Lost', 'lost', '--bad'], ['Quit', 'quit', '--quit']]
    .map(([label, key, color]) => ({ label, value:inView(g => g.result === key), color:`var(${color})` }));
  const types = Object.entries(OFFENSES).map(([key, label]) => ({ label, value:inView(g => g.offense === key), color:'var(--s1)' }));
  const solvedToday = log.some(g => g.daily && g.won && g.day === today);
  const stat = (name, value) => `<div class="card"><span class="muted">${name}</span><b>${value}</b></div>`;

  shell(data, 'dashboard', data.name ? `Welcome, ${escape(data.name)}` : 'Dashboard', `
    <section class="banner"><h2>A new case is on your desk</h2><p>Six suspects, one culprit. Find the proof.</p>
      <div class="actions">${restore() ? button('Resume case', 'resume', 'class="primary"') : ''}${button('Open a case', 'modes', restore() ? '' : 'class="primary"')}${button(solvedToday ? 'Daily case ✅' : 'Daily case', 'daily')}${button('Endless run', 'endless')}${button('Story', 'story')}${button('Install app', 'install', `data-install ${canInstall() ? '' : 'hidden'}`)}</div></section>
    <div class="card rank"><div><span class="muted">Rank</span><h2>${rank.name}</h2></div>
      <div><div class="meter"><i style="width:${rank.percent}%"></i></div><span class="muted">${rank.next ? `${rank.xp} of ${rank.need} XP to ${rank.next}` : `${rank.xp} XP, top rank`}</span></div></div>
    <div class="stats">${stat('Cases', total)}${stat('Solved', wins)}${stat('Win rate', `${total ? Math.round(wins / total * 100) : 0}%`)}${stat('Quit', count(g => g.result === 'quit'))}${stat('Endless best', data.best)}${stat('Stars', log.reduce((sum, g) => sum + g.stars, 0))}${stat('Day streak', dayStreak(data, dayOf))}${stat('Minutes', minutes(log))}</div>
    <h2>Overview</h2>
    ${filterBar(view.length)}
    <div class="charts">
      ${bars('Times played per mode', modes)}
      ${donut('Share of each mode', modes, false)}
      ${donut('Results', results)}
      ${stacked('Results by mode', modes.map(m => ({ label:m.label, parts:['won', 'lost', 'quit'].map(r => m.games.filter(g => g.result === r).length) })), results)}
      ${line('Cases played, last 14 days', days)}
      ${rows('Case types played', types)}
      ${bars('Win rate by mode', modes.map(m => ({ ...m, value: m.games.length ? Math.round(m.games.filter(g => g.won).length / m.games.length * 100) : 0 })), '%', 100)}
      ${bars('Minutes per mode', modes.map(m => ({ ...m, value:minutes(m.games) })))}
      <div class="card stack tight activity"><h3>Activity log</h3><input type="search" id="search" placeholder="Search cases" aria-label="Search cases" value="${escape(search.text)}"><div id="logBody">${logTable(view, total)}</div></div>
    </div>`, {
    modes: () => VIEWS.modes(),
    resume: () => VIEWS.resume(),
    story: () => VIEWS.story(data),
    daily: () => VIEWS.play('daily'),
    endless: () => VIEWS.play('endless'),
    install,
  });
  const body = document.getElementById('logBody');
  const redrawLog = () => { body.innerHTML = logTable(view, total); };
  body.onclick = event => { if (event.target.closest('[data-more]')) { search.limit += 20; redrawLog(); } };
  document.getElementById('search').oninput = event => { search.text = event.target.value; search.limit = 10; redrawLog(); };
  document.querySelectorAll('[data-filter]').forEach(el => {
    el.onchange = () => {
      filter[el.dataset.filter] = el.value;
      VIEWS.dashboard(data);
      document.querySelector(`[data-filter="${el.dataset.filter}"]`).focus({ preventScroll:true });
    };
  });
};
