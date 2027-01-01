// The Challenges screen.
import { show, button, openModal, closeModal } from './ui.js';
import { save } from './store.js';
import { MODES } from './content.js';
import { PACKS, readCode, weekOf, cleanCase, toText, fromText, isCaseText, allLevels } from './challenges.js';
import { starText } from './progress.js';

// `start` opens a case from a setup object; `back` returns to the mode list.
export function challenges(data, start, back) {
  const redraw = () => challenges(data, start, back);
  const week = weekOf();
  const doneWeek = data.log.some(e => e.weekly === week && e.won);
  const packs = PACKS.map(pack => {
    const solved = pack.cases.filter(c => data.packs[c.pack]).length;
    return `<article class="card pack"><header><h3>${pack.name}</h3><span class="muted" data-own-words>${solved} / ${pack.cases.length}</span></header>
      <p class="muted">${pack.about}</p><ol>${pack.cases.map((c, i) => `<li>${button(`<b data-own-words>${i + 1}</b><small>${MODES[c.mode].label}</small><em data-own-words>${data.packs[c.pack] ? starText(data.packs[c.pack]) : '–'}</em>`, `pack:${c.pack.replace(':', '.')}`)}</li>`).join('')}</ol></article>`;
  }).join('');
  const mine = data.myCases.map((c, i) => `<li class="card mine"><div><b data-own-words>${c.title}</b><span class="muted">${MODES[c.level].label}</span></div>
    <div class="actions">${button('Play', `play:${i}`, 'class="primary"')}${button('Share', `share:${i}`)}${button('Delete', `remove:${i}`)}</div></li>`).join('');

  show(`<div class="page picker hub"><div class="bar-top"><h1>Challenges</h1>${button('← Back', 'back', 'data-back')}</div>
    <div class="grid two-up">
      <div class="card stack tight"><h2>Weekly case</h2><p class="muted">One Hard case a week, the same for everyone. A solve earns extra XP.</p>${button(doneWeek ? 'Weekly case ✅' : 'Play this week', 'weekly', 'class="primary"')}</div>
      <div class="card stack tight"><h2>No-notes challenge</h2><p class="muted">A Medium case with no evidence board, pins or notes. Keep it in your head.</p>${button('Start no-notes', 'nonotes', 'class="primary"')}</div>
    </div>
    <div class="card stack tight"><h2>Play a code</h2><p class="muted">Paste a challenge code from a friend, or the code of a case they wrote.</p>
      <div class="code-row"><input id="code" placeholder="M-7K3QF" aria-label="Case code" autocomplete="off" spellcheck="false">${button('Open', 'open', 'class="primary"')}</div><p class="muted" id="codeNote" role="status"></p></div>
    <h2>Case packs</h2><div class="grid packs">${packs}</div>
    <div class="bar-top"><h2>My cases</h2>${button('Write a case', 'write', 'class="primary"')}</div>
    ${mine ? `<ul class="mine-list">${mine}</ul>` : '<p class="muted">Nothing written yet. Your own story, your own suspects.</p>'}
  </div>`, {
    back,
    weekly: () => start({ mode:'hard', seed:`week:${week}`, weekly:week }),
    nonotes: () => start({ mode:'medium', noNotes:true }),
    pack: key => { const found = PACKS.flatMap(p => p.cases).find(c => c.pack === key.replace('.', ':')); start({ ...found }); },
    open: () => {
      const text = document.getElementById('code').value;
      const note = document.getElementById('codeNote');
      if (isCaseText(text)) {
        const found = fromText(text);
        if (!found) { note.textContent = 'That code does not work. Check that you copied all of it.'; return; }
        if (!data.myCases.some(c => toText(c) === toText(found))) data.myCases = [found, ...data.myCases].slice(0, 20);
        save(data);
        return redraw();
      }
      const code = readCode(text);
      if (!code) { note.textContent = 'That code does not work. Check that you copied all of it.'; return; }
      start(code);
    },
    write: () => writeCase(data, redraw),
    play: i => start({ mode:data.myCases[i].level, custom:data.myCases[i] }),
    share: i => {
      const text = toText(data.myCases[i]);
      openModal(`<h2>Share this case</h2><p>Send this code to a friend. They paste it under Play a code.</p><textarea id="shareText" rows="5" readonly data-own-words>${text}</textarea>${button('Copy', 'copy', 'class="primary"')}`, {
        copy: () => {
          document.getElementById('shareText').select();
          navigator.clipboard?.writeText(text).then(closeModal, () => {});
        },
      });
    },
    remove: i => {
      openModal(`<p>Delete this case?</p>${button('Delete', 'yes', 'class="primary"')}`, { yes: () => { data.myCases.splice(Number(i), 1); save(data); closeModal(); redraw(); } });
    },
  }, 'modes', 'hub');
}

function writeCase(data, done) {
  const field = (id, label, max, placeholder) => `<label for="${id}">${label}</label><input id="${id}" maxlength="${max}" placeholder="${placeholder}">`;
  openModal(`<h2>Write a case</h2><p class="muted">You write the story. The game picks who lies and hides the clue.</p>
    ${field('cTitle', 'What happened', 60, 'Someone took the last cupcake.')}
    <label for="cStory">The story</label><textarea id="cStory" rows="3" maxlength="300" placeholder="Where it was, and when it went missing."></textarea>
    ${field('cPlace', 'Place', 40, 'Room 101')}${field('cTime', 'Time', 24, '4:00 – 4:30 PM')}
    <label for="cLevel">Difficulty</label><select id="cLevel">${allLevels().map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select>
    <p class="muted">Suspect names are optional. Blank boxes get a random name.</p>
    <div class="name-grid">${[1, 2, 3, 4, 5, 6].map(n => `<input id="cName${n}" maxlength="12" placeholder="Suspect ${n}" aria-label="Suspect ${n}">`).join('')}</div>
    <p class="muted" id="cNote" role="status"></p>${button('Save case', 'save', 'class="primary"')}`, {
    save: () => {
      const value = id => document.getElementById(id).value;
      const made = cleanCase({ title:value('cTitle'), story:value('cStory'), place:value('cPlace'), time:value('cTime'), level:value('cLevel'),
        names:[1, 2, 3, 4, 5, 6].map(n => value(`cName${n}`)) });
      if (!made) { document.getElementById('cNote').textContent = 'Fill in what happened, the story, the place and the time.'; return; }
      data.myCases = [made, ...data.myCases].slice(0, 20);
      save(data);
      closeModal();
      done();
    },
  });
}
