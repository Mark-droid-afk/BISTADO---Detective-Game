// Content of the website pages. Keep the facts here in step with rules.js and content.js.
import { button } from './ui.js';
import { art } from './art.js';
import { portrait } from './portraits.js';
import { MODES, INCIDENTS, MURDER } from './content.js';

const eyebrow = text => `<p class="eyebrow">${text}</p>`;
// Picture cards: stacked on phones, picture beside the text on tablets, in columns on wide screens.
const link = (page, text) => `<a class="btn card-go" href="#/${page}">${text}</a>`;
const cards = list => `<div class="clips count-${list.length}">${list.map(([picture, tag, title, text, action = '']) =>
  `<article class="clip" data-reveal><figure class="shot">${picture}</figure><div class="clip-text"><p class="tag">${tag}</p><h3>${title}</h3><p>${text}</p>${action}</div></article>`).join('')}</div>`;
const steps = list => `<ol class="clips rows">${list.map(([picture, title, text], i) =>
  `<li class="clip" data-reveal><figure class="shot">${art(picture)}</figure><div class="clip-text"><p class="tag">Step ${i + 1}</p><h3>${title}</h3><p>${text}</p></div></li>`).join('')}</ol>`;
const more = (page, text) => `<p class="center"><a class="btn" href="#/${page}">${text}</a></p>`;

const ticker = () => {
  const line = Object.values(INCIDENTS).flat().map(t => `<span>${t}</span>`).join('');
  return `<div class="ticker" aria-hidden="true"><div>${line}${line}</div></div>`;
};

const SLIDES = [['board', 'A wall of notes and photos'], ['slide1', 'A school corridor with footprints'], ['slide2', 'An evidence table with a case file'],
  ['slide3', 'A rainy alley closed off with tape'], ['slide4', 'A classroom timeline on the chalkboard']];
const carousel = () => `<div class="carousel" data-reveal aria-roledescription="carousel" aria-label="Case scenes">
  <div class="slides" tabindex="0">${SLIDES.map(([file, alt]) => `<img src="assets/${file}.jpg" alt="${alt}" loading="lazy">`).join('')}</div>
  <button class="arrow prev" data-step="-1" aria-label="Previous picture">‹</button><button class="arrow next" data-step="1" aria-label="Next picture">›</button>
  <div class="dots">${SLIDES.map((_, i) => `<button data-slide="${i}" aria-label="Picture ${i + 1}" ${i ? '' : 'aria-current="true"'}></button>`).join('')}</div>
</div>`;

const invite = () => `<section class="invite">
  <div class="memo" data-reveal><p class="stamp">Open case</p><h2>The case is waiting</h2>
    <p>Somewhere in town, one person did it. Six were nearby, and each has a story ready. Read the facts, press where it cracks and name the one whose words do not hold.</p>
    <ul><li><b>6</b> suspects</li><li><b>1</b> culprit</li><li><b>5</b> difficulties</li></ul>
    ${button('Enter the office', 'enter', 'class="primary"')}<small>Free, no account, works offline.</small></div>
</section>`;

const head = (label, title, text, photo) => `<section class="page-head" style="--photo:url('assets/${photo}.jpg')">
  <div class="copy">${eyebrow(label)}<h1>${title}</h1><p>${text}</p></div></section>`;

const home = () => `<section class="hero">
    <div class="copy">${eyebrow('Case file · open')}<h1>Detective <em>agency</em></h1><p>Six suspects. One culprit. Question them, find the proof and close the case.</p>
      <div class="actions">${button('Start investigating', 'enter', 'class="primary"')}<a class="btn ghost" href="#/how">How to play</a></div></div>
  </section>
  ${ticker()}
  <section><div data-reveal>${eyebrow('The method')}<h2>Three moves to close a case</h2></div>
    ${cards([[art('interrogate'), 'File 01', 'Interrogate', 'Ask who suspects were with and what they noticed.', link('how', 'How to ask')],
      [art('compare'), 'File 02', 'Compare', 'Check each story against the facts and against the other stories.', link('preview', 'Try a sample')],
      [art('accuse'), 'File 03', 'Accuse', 'Pick your proof. A wrong accusation costs trust.', link('modes', 'Compare the modes')]])}
    ${more('how', 'Read the full guide')}</section>
  <section class="alt"><div class="split">
    ${carousel()}
    <div data-reveal>${eyebrow('Sample case')}<h2>Can you spot the lie?</h2><p>Each case gives you a few facts and six stories. One of them does not hold up.</p>${more('preview', 'Try the sample case')}</div>
  </div></section>
  <section><div data-reveal>${eyebrow('Difficulty')}<h2>Five ways to be tested</h2><p>From a hidden class bell to a murder at the pier.</p></div>${more('modes', 'Compare the modes')}</section>
  <section class="alt"><div data-reveal>${eyebrow('New in the office')}<h2>More ways to play</h2></div>
    ${cards([[art('story'), 'Story', 'Story mode', 'Four stories and twenty cases, a different one for every difficulty.', button('Enter the office', 'enter', 'class="card-go"')],
      [art('daily'), 'Daily', 'Daily case', 'One new case every day, the same for everyone who opens it that day.', button('Enter the office', 'enter', 'class="card-go"')],
      [art('endless'), 'Streak', 'Endless run', 'Keep solving until your trust runs out.', button('Play Endless', 'play:endless', 'class="card-go"')],
      [art('achievements'), 'Rank', 'Achievements', 'Earn stars and experience, climb from Rookie to Mastermind and unlock 22 awards.', button('Enter the office', 'enter', 'class="card-go"')]])}</section>
  ${invite()}`;

const how = () => `${head('Field guide', 'How to play', 'Everything you need before your first case, in the order you will use it.', 'window')}
  <section>${steps([
    ['open', 'Open a case', 'Choose a mode. You will read when and where it happened, then meet six suspects. In Easy and Medium, a torn note clears some of them right away.'],
    ['facts', 'Read the facts', 'The case lists one true fact for each of three places: a detail, a time or an item. Keep these in mind, because every honest statement agrees with them.'],
    ['question', 'Question the suspects', 'Ask “Who was with you?” or “What did you notice?”. Each uses one question from your limit. The other talk buttons are free but prove nothing.'],
    ['label', 'Label and react', 'Mark a suspect Clear, 50-50 or Suspect, and tell them if you like. It changes their mood, not their story.'],
    ['accuse', 'Accuse with proof', 'Choose who did it, the statement that proves it, and why. A wrong accusation, weak proof or no proof at all costs one trust. Lose it all and the culprit gets away.']])}</section>
  ${shots()}
  <section class="alt"><div data-reveal>${eyebrow('The logic')}<h2>How the lies work</h2></div>
    ${cards([[art('pairs'), 'Easy', 'Only the culprit lies', 'The culprit claims company that never existed and gets a detail wrong. One good proof is enough.'],
      [art('alone'), 'Medium', 'Honest people slip', 'Someone innocent gets a detail wrong too. Only a broken alibi convicts.'],
      [art('proof'), 'Hard', 'Secrets', 'Someone innocent also lies about their company, to hide something harmless. Bring two proofs: alibi and detail.'],
      [art('compare'), 'Hell', 'A cover story', 'A friend backs the culprit up. A third person in the same place breaks it. Two proofs, one chance.']])}</section>
  <section><div data-reveal>${eyebrow('Good to know')}<h2>Tips and extras</h2></div>
    ${cards([[art('moods'), 'Tip', 'Moods are not proof', 'A suspect can look nervous and still be honest. Trust statements, not faces.'],
      [art('items'), 'Extra', 'Found items', 'Outside Hell mode you can find up to three items. A receipt clears an innocent, a photo confirms a fact, and you can show items to suspects. On Hard they only give hints.'],
      [art('board'), 'Extra', 'Evidence board and hints', 'Compare every story side by side and keep notes. Outside Hell, one hint per case clears an innocent for one question.'],
      [art('settings'), 'Extra', 'Make it yours', 'Settings has text size, high contrast, reduced motion, sounds and a choice of trust icon.']])}</section>
  ${invite()}`;

const shots = () => `<section class="alt"><div data-reveal>${eyebrow('See it in action')}<h2>Inside a case</h2><p>These are real screens from the game.</p></div>
  <div class="shots">${[['lineup', 'Meet six suspects', 'Read where each one says they were.'], ['room', 'Question them', 'Ask, talk and watch their trust and pressure.'], ['board', 'Connect the strings', 'Move pins, tie your own strings and take notes.']]
    .map(([file, title, text]) => `<figure data-reveal><a href="assets/shots/${file}.jpg" target="_blank" rel="noopener"><img src="assets/shots/${file}.jpg" alt="Game screen: ${title}" width="1280" height="800"></a><figcaption><b>${title}</b><span>${text}</span></figcaption></figure>`).join('')}</div></section>`;

const statements = [
  ['Bea', 'I was with Jun.', 'At the library, the aircon was broken.'],
  ['Jun', 'I was with Bea.', 'At the library, the aircon was broken.'],
  ['Ana', 'I was with Migs.', 'At the gym, volleyball practice was on.'],
  ['Migs', 'I was with Ana.', 'At the gym, volleyball practice was on.'],
  ['Lea', 'I was alone.', 'At the canteen, only turon was left.'],
  ['Kiko', 'I was with Lea.', 'At the canteen, siomai was being served.']];

const preview = () => `${head('Sample case', 'Someone ate the leche flan', 'Read the facts, compare six stories and decide who is lying.', 'board')}
  <section><div data-reveal>${eyebrow('Step 1')}<h2>The facts</h2><p class="muted">Home Economics room, 3:30 – 4:00 PM. A tray of leche flan was emptied. These were true at that time:</p>
    <ul class="list"><li>At the library, the aircon was broken.</li><li>At the gym, volleyball practice was on.</li><li>At the canteen, only turon was left.</li></ul></div></section>
  <section class="alt"><div data-reveal>${eyebrow('Step 2')}<h2>The statements</h2></div>
    ${cards(statements.map(([name, who, saw]) => [portrait(name), name, `“${who}”`, `“${saw}”`]))}</section>
  <section><div data-reveal>${eyebrow('Step 3')}<h2>Your verdict</h2><p class="muted">Decide first, then open the answer.</p>
    <details class="card"><summary>Reveal the culprit</summary><p><b>Kiko did it.</b> He claims he was with Lea, but Lea says she was alone. His canteen detail is also false: only turon was left, so no siomai was being served.</p></details></div></section>
  ${shots()}
  ${invite()}`;

const NOTES = {
  easy: 'Only the culprit lies. Plenty of questions, and two suspects already cleared.',
  medium: 'An honest witness gets a detail wrong, so you have to break the alibi.',
  hard: 'An innocent suspect hides a secret. You need two proofs.',
  endless: 'Case after case with the same trust. Every third solve gives one heart back. How long is your streak?',
  hell: 'A murder, and a friend covering for the killer. Two proofs, one chance and a four-minute clock. Each win adds 30 bonus seconds, up to 90. A loss resets the bonus.',
};

// Each level is a case folder: the cover lifts on hover, focus or tap.
const modes = () => `${head('Difficulty', 'Choose your case', 'Higher modes add new kinds of lies and give you less room for mistakes. Point at a folder, or tap it, to open the file.', 'silhouette')}
  <section><div class="folders">${Object.entries(MODES).map(([key, m], i) => `<article class="case-folder lv-${key}" tabindex="0" aria-label="${m.label} case file">
    <span class="tab">Level ${i + 1}</span>
    <div class="paper"><h3>${m.label}</h3><p class="muted">${NOTES[key]}</p>
      <dl><dt>Trust</dt><dd>${m.hearts}</dd><dt>Questions</dt><dd>${m.questions}</dd><dt>Cleared at start</dt><dd>${m.cleared}</dd><dt>Timer</dt><dd>${m.seconds ? '4 min' : 'None'}</dd></dl>
      <p class="muted">Sample incident: ${key === 'hell' ? [...MURDER][0] : m.offense ? INCIDENTS[m.offense][0] : 'Anything can happen.'}</p>${button(`Play ${m.label}`, `play:${key}`, 'class="primary"')}</div>
    <div class="cover" aria-hidden="true"><small>Case file 0${i + 1}</small><b>${m.label}</b><span class="stamp">Confidential</span><small>Open the folder</small></div>
  </article>`).join('')}</div>
    <p class="center muted">You can turn off the Hell timer in Settings, but you will earn no bonus.</p></section>
  ${invite()}`;

export const PAGES = { '': home, how, preview, modes };
