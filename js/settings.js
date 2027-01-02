// The settings page.
import { button, openModal } from './ui.js';
import { save, cleanEntry, cleanPacks } from './store.js';
import { cleanCase } from './challenges.js';
import { say, wake } from './voice.js';
import { line } from './lang.js';
import { install, installHelp, canInstall } from './install.js';
import { forget } from './saved.js';
import { VIEWS, shell, applyPreferences } from './shell.js';
import { escape } from './dashboard.js';
import { LANGUAGES } from './lang.js';
import { tr } from './translate.js';

const TRUST_ICONS = { '❤️':'Heart', '🤝':'Handshake', '🎩':'Hat', '🔬':'Microscope', '🔍':'Magnifier' };
const SPEEDS = { slow:'Slow', normal:'Normal', fast:'Fast', off:'Instant' };
const SIZES = { small:'Small', medium:'Medium', large:'Large' };

VIEWS.settings = data => {
  const refresh = () => { save(data); applyPreferences(data); VIEWS.settings(data); };
  const toggle = (key, label) => `<label class="row">${label}<input type="checkbox" role="switch" data-action="toggle:${key}" ${data[key] ? 'checked' : ''}></label>`;
  const select = (id, label, options) => `<label class="row">${label}<select id="${id}">${Object.entries(options)
    .map(([value, name]) => `<option value="${value}" ${data[id] === value ? 'selected' : ''}>${name}</option>`).join('')}</select></label>`;
  const card = (title, body) => `<section class="card stack tight"><h2>${title}</h2>${body}</section>`;
  const icons = Object.fromEntries(Object.entries(TRUST_ICONS).map(([icon, name]) => [icon, `${icon} ${name}`]));

  shell(data, 'settings', 'Settings', `<div class="grid settings">
    ${card('Profile', `<label class="row">Detective name<input type="text" id="name" maxlength="20" placeholder="Your name" value="${escape(data.name)}"></label>`)}
    ${card('Language and voice', `${select('lang', 'Language', LANGUAGES)}${toggle('voice', 'Read answers aloud')}${toggle('aiVoice', 'Use AI voices')}<p class="muted">AI voices need the online game and an internet connection. Otherwise your device’s voice is used.</p>${button('Test voice', 'testVoice')}<p class="muted" id="voiceNote" role="status"></p>`)}
    ${card('Look', `${toggle('dark', 'Dark mode')}${select('textSize', 'Text size', SIZES)}${toggle('contrast', 'High contrast')}${toggle('calm', 'Reduce motion')}${toggle('lefty', 'Left-handed layout')}`)}
    ${card('Sound', `${toggle('music', 'Background music')}${toggle('sound', 'Sound effects')}<label class="row">Volume<input type="range" id="volume" min="0" max="100" value="${data.volume}"></label>`)}
    ${card('Comfort', `${select('typing', 'Typing speed', SPEEDS)}${toggle('vibrate', 'Vibration')}${toggle('coach', 'Tips for new detectives')}`)}
    ${card('Gameplay', `${select('icon', 'Trust icon', icons)}${toggle('hints', 'Allow hints')}${toggle('ai', 'AI suspects (needs internet and a server)')}${toggle('highlight', 'Highlight contradictions (Easy and Medium)')}${toggle('noTimer', 'No timer in Hell (no bonus)')}${button('Replay tutorial', 'tutorial')}`)}
    ${card('Notifications', `${toggle('muted', 'Mute pop-ups')}${button('Allow system notifications', 'allow')}`)}
    ${card('App', `<p class="muted">${installHelp()}</p>${button('Install app', 'install', `class="primary" data-install ${canInstall() ? '' : 'hidden'}`)}`)}
    ${card('Data', `${button('Back up progress', 'download')}<label class="btn">Restore a backup<input type="file" id="restore" accept=".json" hidden></label>${button('Reset history', 'reset')}`)}
  </div>`, {
    toggle: key => { data[key] = !data[key]; refresh(); },
    tutorial: () => { data.toured = []; save(data); VIEWS.play('practice'); },
    install,
    testVoice: async () => {
      const note = document.getElementById('voiceNote');
      if (!data.voice) { note.textContent = 'Turn on Read answers aloud first.'; return; }
      note.textContent = 'Testing the voice…';
      wake();
      const tester = { name:'Bea', mood:'neutral', profile:{ trait:'Kind' } };
      const used = await say(line('feel'), tester, [tester], data);
      note.textContent = used === 'ai' ? 'AI voice is working.' : used === 'device' ? 'Using your device’s voice. The AI voice could not be reached.' : 'No voice is available here. Check the volume.';
    },
    allow: () => window.Notification?.requestPermission(),
    download: () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify({ name:data.name, progress:data.progress, log:data.log, best:data.best, bonus:data.bonus, packs:data.packs, myCases:data.myCases }, null, 2)]));
      link.download = 'bistado-backup.json';
      link.click();
    },
    reset: () => {
      if (!confirm(tr('Delete all history, achievements and streaks?'))) return;
      Object.assign(data, { log:[], notices:[], bonus:0, best:0, progress:{}, packs:{} });
      forget();
      refresh();
    },
  });

  const on = (id, event, handler) => { document.getElementById(id)[event] = handler; };
  for (const id of ['textSize', 'icon', 'lang', 'typing']) on(id, 'onchange', e => { data[id] = e.target.value; refresh(); });
  on('name', 'oninput', e => { data.name = e.target.value; save(data); });
  on('volume', 'oninput', e => { data.volume = Number(e.target.value); save(data); applyPreferences(data); });
  on('restore', 'onchange', async e => {
    try {
      const backup = JSON.parse(await e.target.files[0].text());
      const count = n => Math.min(5, Math.max(0, Math.round(Number(n)) || 0));
      const progress = Object.fromEntries(['easy', 'medium', 'hard', 'hell'].map(k => [k, count(backup.progress?.[k] ?? (k === 'easy' ? backup.story : 0))]));
      const log = Array.isArray(backup) ? backup : backup.log; // older downloads were a plain list
      if (!Array.isArray(log)) throw new Error('no history');
      if (!confirm(tr(`Replace your history with ${log.length} saved cases?`))) return;
      Object.assign(data, { log:log.map(cleanEntry), name:String(backup.name || data.name).slice(0, 20),
        packs:cleanPacks(backup.packs), myCases:(Array.isArray(backup.myCases) ? backup.myCases : data.myCases).map(cleanCase).filter(Boolean).slice(0, 20),
        progress, best:Number(backup.best) || 0, bonus:Math.min(Number(backup.bonus) || 0, 90) });
      refresh();
    } catch { openModal('<p>That file is not a Bistado backup.</p>'); }
  });
};
