// Case flow only. Other pages have their own files.
import { MODES, ART, BACKDROPS } from './content.js';
import { t, line, statement, story, factOf, truthOf, lieOf, pickText, speechCode } from './lang.js';
import { SAGAS, levelOf } from './story.js';
import { createCase, ask, accuse, useHint, seeded, contradictions } from './rules.js';
import { addProfiles } from './profiles.js';
import { applyCast, takeCast, fetchCast, aiPossible } from './cast.js';
import { watchForUpdates } from './update.js';
import { showWelcome } from './welcome.js';
import { showTutorial, findItem, itemText } from './extras.js';
import { VIEWS, applyPreferences, nextLanguage } from './shell.js';
import { tr } from './translate.js';
import './dashboard.js';
import './awards.js';
import './settings.js';
import { achievements, starsFor, starText, rankOf, XP } from './progress.js';
import { confetti } from './effects.js';
import { portrait } from './portraits.js';
import { stringBoard, bindBoard } from './board.js';
import { itemArt } from './evidence.js';
import { keep, forget, restore } from './saved.js';
import { shareCard } from './share.js';
import { play as sound, speak, hush } from './sound.js';
import { openSite } from './welcome.js';
import { finishLoading } from './loader.js';
import { notify } from './notify.js';
import { load, save, dayOf, clockTime, cleanEntry } from './store.js';
import { show, button, openModal, closeModal } from './ui.js';
import { drawIcons } from './icons.js';

const face = s => !s.look && ART[s.name] ? `<img class="portrait ${s.mood}" src="${ART[s.name]}" alt="${s.name}, ${s.mood}">` : portrait(s.name, s.mood, s.look);
const backdrop = () => document.body.style.setProperty('--photo', `url('${new URL(BACKDROPS[game.incident], document.baseURI)}')`);
const LABELS = ['', 'Clear', '50-50', 'Suspect'];
const data = load();
let game = null, timer = null;

function home() {
  clearInterval(timer);
  hush();
  VIEWS.dashboard(data);
}

const MODE_NOTES = {
  easy:'Small mischief and plenty of room to learn.',
  medium:'Real trouble, with one early clue.',
  hard:'Serious cases and no early clues.',
  hell:'One chance, a running clock, a grave crime.',
  endless:'Case after case. How long is your streak?',
};

function modes() {
  const list = Object.entries(MODES).map(([key, m], i) => `<li><button data-action="start:${key}" class="mode mode-${key}">
    <span class="level"><span>0${i + 1}</span></span>
    <span class="about"><b>${m.label}</b><small>${MODE_NOTES[key]}</small></span>
    <span class="facts"><small>${m.hearts} ${m.hearts === 1 ? 'heart' : 'hearts'}</small><small>${m.questions} questions</small><small>${m.cleared} cleared</small>${m.seconds ? `<small>${m.seconds / 60} min timer</small>` : ''}</span>
    <span class="go" aria-hidden="true">→</span></button></li>`).join('');
  show(`<div class="page"><div class="bar-top"><h1>Choose a mode</h1>${button('Back', 'home')}</div><p class="muted">Work your way down. Each file is harder than the one above it.</p><ol class="modes">${list}</ol>
    <div class="card party"><div><h3>Pass and play</h3><p class="muted">2 to 4 friends, one device. Take turns asking. A wrong accusation puts you out.</p></div>${button('Set up a game', 'party', 'class="primary"')}</div></div>`, { start: key => start(key), home, party:partySetup }, 'modes');
  if (!data.seenTutorial) { showTutorial(); data.seenTutorial = true; save(data); }
}

function partySetup() {
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="5" fill="currentColor"/><path d="M3 22c0-6 4-8 9-8s9 2 9 8z" fill="currentColor"/></svg>';
  openModal(`<h2>Pass and play</h2><p class="muted">Type at least two names. Leave a box empty to skip that player.</p>
    <div class="players">${[1, 2, 3, 4].map(n => `<label class="player p${n}"><span class="avatar">${icon}<em>${n}</em></span><input id="player${n}" maxlength="14" placeholder="Player ${n}" aria-label="Player ${n}" value="${n < 3 ? `Player ${n}` : ''}"></label>`).join('')}</div>
    <div class="starts">${['easy', 'medium', 'hard'].map(k => button(`Start: ${MODES[k].label}`, `go:${k}`, 'class="primary"')).join('')}</div>`, { go: key => {
    // Names are shown inside HTML, so markup characters are dropped.
    const names = [1, 2, 3, 4].map(n => document.getElementById(`player${n}`).value.replace(/[<>&"'`]/g, '').trim()).filter(Boolean);
    if (names.length < 2) return;
    closeModal();
    start(key, undefined, undefined, names);
  } });
}

// Moves to the next player still in the game and asks for the device to be handed over.
function handOff(before = '') {
  const p = game.party;
  do p.turn = (p.turn + 1) % p.names.length; while (p.out.includes(p.turn));
  lineup();
  const name = p.names[p.turn];
  openModal(`${before ? `<p>${before}</p>` : ''}<h2>${t('passTo', { name })}</h2>${button(t('ready', { name }), 'ok', 'class="primary"')}`, { ok:closeModal });
}

// A case that was left unfinished counts as quit once another one is started.
function dropSaved() {
  const old = restore();
  forget();
  if (!old || old.party) return;
  if (old.modeKey === 'hell' && old.timed) data.bonus = 0;
  game = old;
  record('quit');
}

function resume() {
  const saved = restore();
  if (!saved) return home();
  hush();
  clearInterval(timer);
  game = saved;
  backdrop();
  if (game.timed) tick();
  lineup();
}
VIEWS.resume = resume;

function tick() {
  timer = setInterval(() => {
    game.left -= 1;
    const clock = document.getElementById('clock');
    if (clock) clock.textContent = `${game.left}s`;
    if (game.left <= 10 && game.left > 0) sound('tick');
    keep(game);
    if (game.left <= 0) finish(false);
  }, 1000);
}

// Waits for AI suspects when they are on and reachable. The daily case is the same for everyone,
// so it always uses the built-in ones.
let request = 0;
function start(choice, run, chapter, players) {
  const mine = ++request;
  const go = cast => {
    if (mine !== request) return; // skipped, backed out, or another case was chosen
    request += 1;
    begin(choice, run, chapter, players, cast);
    if (cast) fetchCast(choice); // get the next set ready
  };
  if (choice === 'daily' || !data.ai) return go(null);
  const cast = takeCast(choice);
  if (cast || !aiPossible()) return go(cast);
  hush();
  clearInterval(timer);
  show(`<div class="page narrow calling"><h1>Calling in the suspects…</h1><p class="muted">New faces are being written for this case.</p><div class="calling-dots" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="actions">${button('← Back', 'back')}${button('Use built-in suspects', 'skip', 'class="primary"')}</div></div>`,
    { back:() => { request += 1; home(); }, skip:() => go(null) }, 'case', 'calling');
  fetchCast(choice).then(found => { if (mine === request) takeCast(choice); go(found); });
}

// `choice` is a mode key or 'daily'. `run` carries an Endless streak into the next case.
function begin(choice, run, chapter, players, cast) {
  hush();
  clearInterval(timer);
  dropSaved();
  const daily = choice === 'daily';
  const modeKey = daily ? 'medium' : choice;
  const random = daily ? seeded(dayOf()) : Math.random;
  const part = chapter === undefined ? null : SAGAS[modeKey].chapters[chapter];
  game = createCase(modeKey, random, part?.incident);
  addProfiles(game.suspects, random, game.offense);
  if (cast) applyCast(game.suspects, cast);
  game.chapter = chapter;
  game.daily = daily;
  if (modeKey === 'endless') {
    game.run = run || { solved:0, hearts:game.hearts };
    game.hearts = game.run.hearts;
  }
  if (players) {
    game.party = { names:players, turn:0, out:[] };
    game.hearts = players.length; // one wrong accusation each
  }
  game.startHearts = game.hearts;
  game.startedAt = Date.now();
  game.timed = Boolean(game.mode.seconds) && !data.noTimer && !players;
  if (game.timed) {
    game.left = game.mode.seconds + data.bonus;
    tick();
  }
  game.suspects.forEach(suspect => Object.assign(suspect, { chat:[], pressure:0, trust:70 }));
  backdrop();
  const names = game.suspects.filter(s => game.cleared.includes(s.id)).map(s => s.name).join(` ${t('and')} `);
  const label = players ? `Pass and play · ${game.mode.label}` : daily ? 'Daily case' : game.run ? `Endless · case ${game.run.solved + 1}` : part ? pickText(part.title) : game.mode.label;
  const today = new Date().toLocaleDateString(data.lang === 'tl' ? 'fil-PH' : 'en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  const { title, text } = story(game.incident);
  const row = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
  // Going back before any question is asked does not count as quitting.
  const back = () => {
    clearInterval(timer);
    hush();
    forget();
    game.over = true;
    if (part) return VIEWS.story(data);
    home();
    if (players) modes();
  };
  sound('start');
  show(`<div class="page briefing">
    <div class="brief-top">${button('← Back', 'back')}<time>Case opened ${clockTime(game.startedAt, data.lang)}</time></div>
    <article class="dossier-file" data-file="${players ? 'Pass and play' : daily ? 'Daily case' : game.mode.label}">
      <header><p class="eyebrow">${label} · ${t('briefing')}</p><h1>${title}</h1></header>
      <p class="stamp">Open case</p>
      <dl class="when">${row(t('date'), today)}${row(t('time'), game.scene.time)}${row(t('place'), game.scene.place)}</dl>
      <figure class="scene"><img src="${BACKDROPS[game.incident]}" alt=""></figure>
      <div class="report-text">${part ? `<p class="lead">${pickText(part.intro)}</p>` : ''}<p>${text}</p><p>${t('six')}</p>
        <p class="torn">${names ? t('clears', { names }) : t('noClues')}</p></div>
    </article>
    <div class="actions">${button(t('see'), 'lineup', 'class="primary"')}</div></div>`, { lineup, back }, 'case', 'intro');
  keep(game);
}

VIEWS.chapter = i => start(levelOf(data), undefined, i);

// New players get the tutorial first. Hell goes through the mode page so the clock does not run behind it.
VIEWS.play = choice => {
  if (data.seenTutorial) return start(choice);
  if (choice === 'hell') return modes();
  start(choice);
  showTutorial();
  data.seenTutorial = true;
  save(data);
};
VIEWS.modes = modes;

const status = () => `<div class="card hud">${game.party ? `<span><b>${t('turn', { name:game.party.names[game.party.turn] })}</b></span>` : `<span class="hearts" aria-label="${game.hearts} hearts left">${data.icon.repeat(game.hearts)}</span>`}<span>Questions: <b>${game.questions}</b></span>${game.run ? `<span>Streak: <b>${game.run.solved}</b></span>` : ''}${game.timed ? `<span>Time: <b id="clock">${game.left}s</b></span>` : ''}</div>`;

// AI profiles carry text in three languages and two extra lines; built-in ones are plain English.
const PROFILE = [['Role', 'role'], ['Appearance', 'appearance'], ['Personality', 'personality'], ['History', 'history'], ['Nervous habit', 'habit'], ['Friend', 'friend'], ['Rival', 'rival'], ['Possible motive', 'motive']];
const profileRows = s => PROFILE.map(([name, key]) => {
  const value = s.profile[key] ?? (key === 'personality' ? s.profile.trait : undefined);
  return value === undefined ? '' : `<div><dt>${name}</dt><dd>${Array.isArray(value) ? pickText(value) : value}</dd></div>`;
}).join('');
const chip = s => game.cleared.includes(s.id) ? `✅ ${t('cleared')}` : s.label ? t(s.label) : t('unlabelled');
const about = id => {
  const s = game.suspects[id];
  openModal(`<div class="dossier"><header><div class="face">${face(s)}</div><div><p class="eyebrow">${t('profile')}</p><h2>${s.name}</h2><span class="chip">${chip(s)}</span></div></header>
    <dl>${profileRows(s)}</dl>
    <aside><b>📌 ${t('noteTitle')}</b><p>${t('noteBody')}</p></aside></div>`);
};
const aboutButton = id => button('📝', `about:${id}`, 'class="round" aria-label="Background" title="Background"');
// Which of the two statements you have already heard from a suspect.
const heardTags = s => `<div class="heard">${[['who', 'who'], ['see', 'notice']].map(([type, key]) => {
  const got = game.notes.some(n => n.key === `${s.id}-${type}`);
  return `<span class="${got ? 'got' : ''}">${got ? '✅' : '○'} ${t(key)}</span>`;
}).join('')}</div>`;
const progress = () => {
  const total = game.suspects.length * 2, n = game.notes.length;
  return `<div class="progress"><span>${t('heard', { n, total })}</span><div class="meter"><i style="width:${n / total * 100}%"></i></div></div>`;
};
// Jump straight to another suspect without going back to the line-up.
const switcher = id => game.suspects.map(s => {
  const n = game.notes.filter(note => note.suspect === s.id).length;
  return button(`<span class="face">${face(s)}</span><b>${s.name}</b><small>${n}/2</small>`, `room:${s.id}`, s.id === id ? 'aria-current="true"' : '');
}).join('');
const itemList = () => game.items.length ? `<div class="found"><h3>${t('items')}</h3><ul class="list items">${game.items.map(item => `<li>${itemArt(item.kind)} <span>${itemText(game, item)}</span></li>`).join('')}</ul></div>` : '';
const itemCard = item => `<div class="unlock"><p class="ribbon">${t('newItem')}</p><div class="spot">${itemArt(item.kind)}</div>
  <p class="eyebrow">${t('exhibit', { letter:'ABC'[game.items.indexOf(item)] })}</p><p>${itemText(game, item)}</p></div>`;

// Every suspect side by side, the items found and the player's own notes.
function notebook() {
  const marking = !game.party && data.highlight && ['easy', 'medium'].includes(game.modeKey);
  if (marking) game.hinted = true; // highlights are help, so they cost the third star like a hint
  const marks = marking ? contradictions(game) : new Set();
  const cell = (s, type) => {
    const note = game.notes.find(n => n.key === `${s.id}-${type}`);
    return `<td class="${note && marks.has(note.key) ? 'clash' : ''}">${note ? statement(game, note) : '—'}</td>`;
  };
  openModal(`<h2>📓 ${t('board')}</h2>${stringBoard(game, marks)}<div class="table"><table><thead><tr><th>${t('suspects')}</th><th>${t('place')}</th><th>${t('who')}</th><th>${t('notice')}</th><th>${t('myMark')}</th></tr></thead><tbody>
    ${game.suspects.map(s => `<tr><th>${s.name}${game.cleared.includes(s.id) ? ' ✅' : ''}</th><td>${s.place.name}</td>${cell(s, 'who')}${cell(s, 'see')}<td><button type="button" class="mark" data-mark="${s.id}">${t(s.label || 'none')}</button></td></tr>`).join('')}</tbody></table></div>
    ${marks.size ? `<p class="clash-note">${t('clash')}</p>` : ''}${itemList()}
    <div class="suspect-notes">${game.suspects.map(s => `<input data-note="${s.id}" maxlength="80" placeholder="${t('noteOn', { name:s.name })}" aria-label="${t('noteOn', { name:s.name })}">`).join('')}</div>
    <label for="memo">${t('yourNotes')}</label><textarea id="memo" rows="4" placeholder="${t('whoLies')}"></textarea>`);
  bindBoard(game, marks, () => keep(game));
  document.querySelectorAll('[data-mark]').forEach(el => {
    el.onclick = () => {
      const s = game.suspects[el.dataset.mark];
      s.label = LABELS[(LABELS.indexOf(s.label) + 1) % LABELS.length];
      el.textContent = t(s.label || 'none');
      keep(game);
    };
  });
  document.querySelectorAll('[data-note]').forEach(el => {
    el.value = game.suspects[el.dataset.note].memo || '';
    el.oninput = () => { game.suspects[el.dataset.note].memo = el.value; keep(game); };
  });
  const memo = document.getElementById('memo');
  memo.value = game.memo;
  memo.oninput = () => { game.memo = memo.value; keep(game); };
  // Marks made on the board show on the screen behind it once it closes.
  modal().addEventListener('close', () => {
    if (game.over) return;
    if (document.querySelector('.suspects')) lineup(); else refreshRoom();
  }, { once:true });
}

function hint() {
  const innocent = useHint(game);
  if (!innocent) return;
  lineup();
  openModal(`<h2>💡 ${t('hint')}</h2><p>${t('hintText', { name:innocent.name })}</p>`);
}

function quit() {
  openModal(`<p>${t('quitAsk')}</p>` + button(t('quit'), 'yes', 'class="primary"'), { yes: () => {
    if (game.over) return;
    game.over = true;
    forget();
    clearInterval(timer);
    hush();
    if (game.party) { closeModal(); return home(); }
    if (game.modeKey === 'hell' && game.timed) data.bonus = 0;
    record('quit');
    closeModal();
    home();
  } });
}

function lineup() {
  const cards = game.suspects.map(s => `<article class="card suspect"><header><div class="face">${face(s)}</div>
    <div><h3>${s.name}</h3><span class="muted">${chip(s)}</span></div>${aboutButton(s.id)}</header>
    <p class="quote">${t('says', { place:s.place.name })}</p>${heardTags(s)}
    <div class="actions">${button(t('interrogate'), `room:${s.id}`, 'class="primary"')}${button(t('accuse'), `confirm:${s.id}`)}</div></article>`).join('');
  const canHint = !game.party && data.hints && game.modeKey !== 'hell' && !game.hinted && game.questions > 0;
  show(`<div class="page"><div class="bar-top">${status()}<div class="actions">${button(`📓 ${t('board')}`, 'notebook')}${canHint ? button(`💡 ${t('hint')}`, 'hint', 'title="Costs one question"') : ''}${game.party && !game.questions ? button(t('passTurn'), 'pass') : ''}${button(t('quit'), 'quit')}</div></div>
    <div><h2>${story(game.incident).title}</h2><p class="muted">${game.scene.place} · ${game.scene.time}</p>${progress()}</div><div class="grid suspects">${cards}</div>
    <div class="card stack tight"><h2>${t('facts')}</h2><p class="muted">${t('factsNote', { time:game.scene.time })}</p>
    <div class="fact-grid">${game.places.map(p => `<div class="quote"><b>${p.name}</b><p>${factOf(p.name, game.clue)}</p></div>`).join('')}</div>
    ${itemList()}</div></div>`,
  { room, confirm, about, notebook, hint, quit, pass:() => handOff() }, 'case', 'lineup');
  keep(game);
}

const modal = () => document.getElementById('modal');
const pick = list => list[Math.floor(Math.random() * list.length)];
const raise = (s, amount) => { s.pressure = Math.max(0, Math.min(100, s.pressure + amount)); };

const trustBy = (s, amount) => { s.trust = Math.max(0, Math.min(100, (s.trust ?? 70) + amount)); };
const trustState = s => (s.trust ?? 70) >= 40 ? 'open' : s.trust >= 20 ? 'guarded' : 'closed';
const FRIENDLY = ['where', 'friend', 'feel'];

// Free talk adds color only. Replies depend on pressure and trust, never on who the culprit is.
function reply(s, kind) {
  const asked = t(kind === 'press' ? 'hiding' : kind);
  if (FRIENDLY.includes(kind)) { trustBy(s, 10); raise(s, -10); }
  else trustBy(s, kind === 'press' ? -25 : -10);
  if (!FRIENDLY.includes(kind)) {
    if (game.wary && s.mood !== 'angry' && Math.random() < .5) { s.mood = 'defensive'; return [asked, line('wary')]; }
    if (s.pressure >= 90) { s.mood = 'refusing'; return [asked, line('refuse')]; }
  }
  if (kind === 'press') {
    raise(s, 30);
    const [mood, words] = s.pressure >= 60
      ? pick([['stalling', line('stall')], ['blaming', line('blame', { name:s.profile.rival })]])
      : [pick(['nervous', 'annoyed', 'defensive']), line('press')];
    s.mood = mood;
    return [asked, words];
  }
  if (FRIENDLY.includes(kind) && ['angry', 'defensive', 'refusing'].includes(s.mood)) s.mood = 'neutral';
  if (kind === 'where') return [asked, line('where', { place:s.place.name })];
  if (kind === 'friend') return [asked, line('friend', { name:s.profile.friend })];
  return [asked, line(kind)];
}

const gauges = s => {
  const bar = (name, value, kind) => `<div class="gauge" role="meter" aria-label="${name}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100"><span>${name} <b>${value}%</b></span><div class="meter ${kind}"><i style="width:${value}%"></i></div></div>`;
  const state = trustState(s);
  return `${bar(t('trust'), s.trust ?? 70, `trust-${state}`)}<p class="trust-note ${state}">${t(state)}</p>${bar(t('pressure'), s.pressure, 'loss')}`;
};
const bubbles = (s, list) => list.map(([q, a, at]) => {
  const stamp = at ? `<time>${clockTime(at, data.lang)}</time>` : '';
  return `<p class="msg me">${q}${stamp}</p><p class="msg them"><b>${s.name}</b>${a}${stamp}</p>`;
}).join('');

let refreshRoom = () => {};
function room(id) {
  const s = game.suspects[id];
  const asked = type => game.notes.some(n => n.key === `${id}-${type}`);
  const say = pair => { s.chat.push([...pair, Date.now()]); sound('ask'); speak(pair[1], speechCode()); };
  const find = selector => document.querySelector(`#app ${selector}`);
  let shown = s.chat.length;
  // Updates the parts that changed, so the conversation never blinks or reloads.
  const refresh = () => {
    if (!find(`.profile[data-id="${id}"]`)) return;
    find('.hud').outerHTML = drawIcons(status());
    game.suspects.forEach(other => {
      const chipButton = find(`.switcher [data-action="room:${other.id}"]`);
      chipButton.querySelector('.face').innerHTML = face(other);
      chipButton.querySelector('small').textContent = `${game.notes.filter(n => n.suspect === other.id).length}/2`;
    });
    find('.who .face').innerHTML = face(s);
    find('.who > .muted').innerHTML = drawIcons(chip(s));
    find('.gauges').innerHTML = gauges(s);
    for (const type of ['who', 'see']) {
      find(`[data-action="${type}"]`).disabled = asked(type) || !game.questions;
      find(`[data-action="${type}"] small`).textContent = t(asked(type) ? 'asked' : 'one');
    }
    find('[data-action="label"]').textContent = t('label', { label:t(s.label || 'none') });
    find('[data-action="tell"]').disabled = !s.label;
    find('[data-action="item"]').disabled = !game.items.length;
    const box = find('#chat');
    if (s.chat.length > shown) {
      box.querySelector(':scope > .muted')?.remove();
      box.insertAdjacentHTML('beforeend', bubbles(s, s.chat.slice(shown)));
      shown = s.chat.length;
      box.scrollTop = box.scrollHeight;
    }
    keep(game);
  };
  refreshRoom = refresh;

  const question = (type, text) => {
    if (asked(type) || !game.questions) return;
    const state = trustState(s);
    if (state !== 'open') { // a dodged question costs nothing and is not evidence
      s.mood = state === 'guarded' ? 'stalling' : 'refusing';
      say([text, line(state === 'guarded' ? 'evade' : 'shut')]);
      return refresh();
    }
    ask(game, s, type);
    s.pressure = Math.max(0, s.pressure - 20); // a fair question calms them
    say([text, statement(game, game.notes.at(-1), true)]);
    const item = findItem(game);
    refresh();
    if (item) notify(data, t('found'), false);
    if (game.party) {
      // The next player takes over once this one has read the answer.
      openModal(`<p><b>${s.name}:</b> ${s.chat.at(-1)[1]}</p>${item ? itemCard(item) : ''}${button(t('passTurn'), 'ok', 'class="primary"')}`, { ok:closeModal });
      modal().addEventListener('close', () => handOff(), { once:true });
    } else if (item) openModal(`${itemCard(item)}${button(t('take'), 'ok', 'class="primary"')}`, { ok:closeModal });
  };
  const showItems = () => {
    openModal(`<h2>${t('showItem')}</h2>${game.items.map((item, i) => button(`${itemArt(item.kind)}<span>${itemText(game, item)}</span>`, `give:${i}`, 'class="give"')).join('')}`, { give: i => {
      const item = game.items[i];
      const mine = item.suspect === id;
      const answer = item.kind === 'receipt' && mine ? t('seeTold') : item.kind === 'stub' && mine ? t('mightBe') : item.kind === 'lace' && mine ? t('notMine') : t('soWhat');
      closeModal();
      say([`${t('showed')} ${itemText(game, item)}`, answer]);
      refresh();
    } });
  };
  const talk = kind => { say(reply(s, kind)); refresh(); };
  const proofButton = (type, text) => button(`${text}<small>${t(asked(type) ? 'asked' : 'one')}</small>`, type, `class="primary" ${asked(type) || !game.questions ? 'disabled' : ''}`);

  show(`<div class="page"><div class="bar-top">${status()}<div class="actions">${button(`📓 ${t('board')}`, 'notebook')}${button(t('release'), 'lineup')}</div></div>
    <nav class="switcher" aria-label="${t('switch')}">${switcher(id)}</nav>
    <div class="card profile" data-id="${id}">
      <div class="who"><div class="face">${face(s)}</div><h2>${s.name}</h2><span class="muted">${chip(s)}</span><div class="gauges">${gauges(s)}</div><p class="muted trust-tip">${t('trustTip')}</p></div>
      <dl class="details">${profileRows(s)}</dl>
    </div>
    <div class="interview">
      <div class="card stack tight"><h3>${t('statements')}</h3><div class="chat" id="chat" aria-live="polite">${bubbles(s, s.chat) || `<p class="muted">${t('start')}</p>`}</div></div>
      <div class="card stack tight"><h3>${t('ask')}</h3>
        <div class="keys two">${proofButton('who', t('who'))}${proofButton('see', t('notice'))}</div>
        <h3>${t('talk')}</h3>
        <div class="keys">${button(t('where'), 'talk:where')}${button(t('deny'), 'talk:deny')}${button(t('friend'), 'talk:friend')}${button(t('feel'), 'talk:feel')}${button(t('press'), 'talk:press')}${button(t('showFacts'), 'facts')}</div>
        <h3>${t('decide')}</h3>
        <div class="keys">${button(t('label', { label:t(s.label || 'none') }), 'label')}${button(t('tell'), 'tell', s.label ? '' : 'disabled')}${button(t('showItem'), 'item', game.items.length ? '' : 'disabled')}${button(t('accuse'), `confirm:${id}`, 'class="danger wide-key"')}</div>
      </div>
    </div></div>`, {
    who: () => question('who', t('who')),
    see: () => question('see', t('notice')),
    talk,
    item: showItems,
    facts: () => openModal(`<h2>${t('facts')}</h2><p class="muted">${t('factsNote', { time:game.scene.time })}</p><ul class="list">${game.places.map(p => `<li>${factOf(p.name, game.clue)}</li>`).join('')}</ul>`),
    label: () => { s.label = LABELS[(LABELS.indexOf(s.label) + 1) % LABELS.length]; refresh(); },
    tell: () => {
      s.mood = { Clear:'relieved', '50-50':'nervous', Suspect:'defensive' }[s.label];
      if (s.label === 'Clear') s.pressure = 0; else if (s.label === 'Suspect') raise(s, 30);
      trustBy(s, { Clear:25, '50-50':-10, Suspect:-25 }[s.label]);
      say([t('marking', { label:t(s.label) }), t({ Clear:'thanks', '50-50':'askMore', Suspect:'wrongMe' }[s.label])]);
      refresh();
    },
    notebook, confirm, lineup, room,
  }, 'case', `room${id}`);
  const box = document.getElementById('chat');
  box.scrollTop = box.scrollHeight;
  keep(game);
}

// Accusing takes a suspect, then a proof, then the reason.
function confirm(id) {
  const s = game.suspects[id];
  const judge = (key, reason) => {
    closeModal();
    sound('accuse');
    const who = game.party?.names[game.party.turn];
    if (accuse(game, s, key, reason)) return finish(true);
    if (game.hearts <= 0) return finish(false);
    // A wrong accusation closes the accused suspect up and makes the others careful.
    game.suspects.forEach(other => trustBy(other, -15));
    s.trust = 10;
    if (game.party) {
      game.party.out.push(game.party.turn);
      return handOff(t('outNow', { name:who }));
    }
    lineup();
    openModal(`<p>${t(key ? 'wrongProof' : 'noProofUsed')} ${t('lostLife', { name:s.name })}</p>`);
  };
  const why = key => openModal(`<h2>${t('whyThem', { name:s.name })}</h2><p class="quote">${proofText(game.notes.find(n => n.key === key))}</p>
    ${button(t('whyCompany'), 'reason:company')}${button(t('whyDetail'), 'reason:detail')}${button(t('whyNervous'), 'reason:nervous')}`, { reason: r => judge(key, r) });
  const proofText = n => `${game.suspects[n.suspect].name}: ${statement(game, n)}`;
  openModal(`<h2>${t('accuseWho', { name:s.name })}</h2><p>${t(game.notes.length ? 'chooseProof' : 'noProof')}</p>
    ${game.notes.map(n => button(proofText(n), `prove:${n.key}`)).join('')}
    ${button(t('bluff'), 'bluff', 'class="danger"')}`, { prove: why, bluff: () => judge(null) });
}

// Saves the case and announces any newly unlocked achievement.
function record(result) {
  const before = achievements(data).filter(a => a.done).map(a => a.title);
  if (game.run && result === 'won') data.best = Math.max(data.best, game.run.solved);
  if (result === 'won' && game.chapter === (data.progress[game.modeKey] || 0)) data.progress[game.modeKey] = game.chapter + 1;
  data.log.push(cleanEntry({ modeKey:game.modeKey, result, day:dayOf(), at:Date.now(), offense:game.offense, daily:game.daily, story:game.chapter !== undefined, hint:game.hinted,
    flawless: result === 'won' && game.hearts === game.startHearts, seconds:Math.round((Date.now() - game.startedAt) / 1000),
    stars: result === 'won' ? starsFor(game.hearts < game.startHearts, game.hinted) : 0 }));
  save(data);
  achievements(data).filter(a => a.done && !before.includes(a.title)).forEach(a => notify(data, `Achievement unlocked: ${a.title}`));
}

function finish(won) {
  if (game.over) return;
  game.over = true;
  forget();
  clearInterval(timer);
  hush();
  closeModal();
  if (game.party) return partyResult(won);
  if (game.modeKey === 'hell' && game.timed) data.bonus = won ? Math.min(data.bonus + 30, 90) : 0;
  const run = game.run;
  if (run && won) {
    run.solved += 1;
    run.hearts = Math.min(game.hearts + (run.solved % 3 === 0 ? 1 : 0), game.mode.hearts);
  }
  notify(data, `${game.daily ? 'Daily' : game.mode.label} case ${won ? 'solved' : 'lost'}.`);
  record(won ? 'won' : 'lost');
  sound(won ? 'win' : 'lose');
  const next = run && won;
  const last = data.log.at(-1);
  const summary = `Bistado ${game.daily ? `${tr('Daily')} ${dayOf()}` : game.mode.label}: ${won ? `${tr('Solved')} ${starText(last.stars)}` : tr('COLD CASE')} · ${last.seconds}s`;
  const { culprit, loner } = game;
  const earned = won ? XP[game.modeKey] + (game.daily ? 15 : 0) : 0;
  const rank = rankOf(data);
  const stat = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
  const again = next ? button('Next case', 'next', 'class="primary"')
    : game.chapter !== undefined ? button(won && game.chapter < SAGAS[game.modeKey].chapters.length - 1 ? 'Next chapter' : 'Story', 'chapters', 'class="primary"')
    : game.daily ? '' : button(run ? 'New run' : 'Play again', 'again', 'class="primary"');
  show(`<div class="page report-page"><article class="card report ${won ? 'won' : 'lost'}">
    <header><div class="folder" data-file="#${String(data.log.length).padStart(3, '0')}">
      <figure class="snap"><img src="${BACKDROPS[game.incident]}" alt=""></figure>
      <p class="stamp">${won ? 'Case closed' : 'Cold case · unsolved'}</p>
      <h1>${t(won ? 'solved' : 'escaped')}</h1>
      ${won ? `<p class="stars" aria-label="${last.stars} of 3 stars">${starText(last.stars)}</p>` : ''}
      <p class="muted">${story(game.incident).title} ${game.scene.place}, ${game.scene.time}.</p>
    </div></header>
    <section>
      ${won && game.chapter !== undefined ? `<p class="after">${pickText(SAGAS[game.modeKey].chapters[game.chapter].outro)}</p>` : ''}
      <h2>${t('did', { name:culprit.name })}</h2>
      <div class="fact-grid">
        <div class="quote"><b>${t('alibi')}</b><p>${t('alibiText', { culprit:culprit.name, loner:loner.name })}</p></div>
        <div class="quote"><b>${t('detail')}</b><p>${t('detailText', { culprit:culprit.name, place:culprit.place.name, lie:lieOf(culprit.place.name, game.clue), truth:truthOf(culprit.place.name, game.clue) })}</p></div>
      </div>
      <dl class="tally">${stat('Time', `${last.seconds}s`)}${stat('Questions used', game.mode.questions - game.questions)}${stat('Lives left', Math.max(0, game.hearts))}${stat('XP earned', `+${earned}`)}${run ? stat(won ? 'Streak' : 'Final streak', run.solved) + stat('Best streak', data.best) : ''}</dl>
      <div><div class="meter"><i style="width:${rank.percent}%"></i></div><span class="muted">${rank.name} · ${rank.next ? `${rank.need - rank.xp} XP to ${rank.next}` : 'top rank'}</span></div>
    </section>
    <footer class="actions">${again}${button(next ? 'End run' : 'Dashboard', 'home', again ? '' : 'class="primary"')}${button('Share card', 'share', 'title="Makes a picture without spoilers"')}${button('Copy result', 'copy')}</footer>
  </article></div>`, {
    home,
    next: () => start('endless', run),
    again: () => start(game.modeKey),
    chapters: () => VIEWS.story(data),
    share: () => shareCard({ won, mode:game.daily ? tr('Daily') : game.mode.label, stars:last.stars, seconds:last.seconds, questions:game.mode.questions - game.questions, title:story(game.incident).title })
      .then(result => result === 'saved' && notify(data, 'Result card saved to your downloads.', false)),
    copy: () => navigator.clipboard?.writeText(summary).then(() => notify(data, 'Result copied.', false)),
  }, 'result');
  if (won) confetti();
}

// Pass and play keeps its own score, so it stays out of the solo records.
function partyResult(won) {
  const { culprit, loner, party } = game;
  sound(won ? 'win' : 'lose');
  show(`<div class="page report-page"><article class="card report ${won ? 'won' : 'lost'}">
    <header><div class="folder" data-file="#PARTY"><figure class="snap"><img src="${BACKDROPS[game.incident]}" alt=""></figure>
      <p class="stamp">${won ? 'Case closed' : 'Cold case · unsolved'}</p><h1>${won ? t('winner', { name:party.names[party.turn] }) : t('escaped')}</h1></div></header>
    <section><h2>${t('did', { name:culprit.name })}</h2>
      <div class="fact-grid"><div class="quote"><b>${t('alibi')}</b><p>${t('alibiText', { culprit:culprit.name, loner:loner.name })}</p></div>
      <div class="quote"><b>${t('detail')}</b><p>${t('detailText', { culprit:culprit.name, place:culprit.place.name, lie:lieOf(culprit.place.name, game.clue), truth:truthOf(culprit.place.name, game.clue) })}</p></div></div></section>
    <footer class="actions">${button('Play again', 'again', 'class="primary"')}${button('Dashboard', 'home')}</footer>
  </article></div>`, { home, again:() => start(game.modeKey, undefined, undefined, party.names) }, 'result');
  if (won) confetti();
}

applyPreferences(data);
VIEWS.site = () => { clearInterval(timer); openSite(); };
showWelcome(home, VIEWS.play, {
  dark: () => data.dark,
  lang: () => data.lang,
  nextLang: () => { data.lang = nextLanguage(data.lang); save(data); applyPreferences(data); },
  toggle: () => { data.dark = !data.dark; save(data); applyPreferences(data); },
});
finishLoading();
watchForUpdates();
// Closing the tab in the middle of a case keeps the latest state.
addEventListener('pagehide', () => { if (document.body.dataset.screen === 'case') keep(game); });
