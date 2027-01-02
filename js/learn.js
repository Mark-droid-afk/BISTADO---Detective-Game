// Help for new detectives: tips during a case, the guide to lies, and the review afterwards.
import { button } from './ui.js';
import { contradictions } from './rules.js';
import { t, statement, factOf, truthOf, lieOf, pickText } from './lang.js';

// One short next step, worked out from what the player has done. It never names a suspect.
export function coachTip(game, inRoom) {
  const n = game.notes.length;
  if (!n) return inRoom ? 'Ask both questions. Each one costs a question from your count.' : 'Start by tapping Interrogate on any suspect.';
  if (n < 4) return inRoom ? 'Now ask another suspect. Use the faces at the top to switch.' : 'Question a few more suspects so you can compare their stories.';
  if (!contradictions(game).size) return 'Check each “What did you notice?” answer against the Facts. Then check who says they were with whom.';
  if (!game.pins?.length) return 'Something you heard does not add up. Pin the statements you doubt, then compare them.';
  return 'When two stories clash, accuse, choose the statement and say why.';
}
export const coach = (game, inRoom) => game.coach
  ? `<aside class="coach"><b>Detective tip</b><p>${coachTip(game, inRoom)}</p>${button('Turn off tips', 'quiet', 'class="ghost"')}</aside>` : '';

const LIES = [
  ['False alibi', 'They say they were with someone who says they were alone.'],
  ['False detail', 'They say they noticed something that the Facts show is not true: a wrong object, a wrong time or a wrong sight.'],
  ['Honest mistake (Medium and up)', 'Someone innocent gets a detail wrong. Their partner still says they were together.'],
  ['A secret (Hard)', 'Someone innocent lies about their company, but what they noticed is true.'],
  ['A cover story (Hell)', 'Two people back each other up. A third person in the same place says they were alone.'],
  ['Not a lie: nerves', 'Looking nervous, annoyed or angry proves nothing. Honest people get upset too.'],
  ['Not a lie: dodging', 'When trust is low, anyone may avoid a question. It is not evidence.'],
  ['Not proof: a found lace', 'An ID lace with an initial only shows that someone passed by.'],
];
export const glossary = () => `<h2>Guide to lies</h2><p class="muted">One person did it. On higher levels, others are not straight with you either.</p>
  <dl class="glossary">${LIES.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>`;

// What an innocent suspect was really doing, picked the same way every time for one case.
const SECRETS = [
  ['copying someone’s homework', 'nangongopya ng assignment', 'nangongopya ng assignment'],
  ['finishing snacks meant for everyone', 'inuubos ang meryendang para sa lahat', 'inuubos ang snacks na para sa lahat'],
  ['taking a nap I should not have taken', 'umiidlip kahit bawal', 'nag-nap kahit bawal'],
  ['messaging someone I will not name', 'may ka-chat na ayokong pangalanan', 'may ka-chat na ayoko i-name'],
];
const upper = text => text[0].toUpperCase() + text.slice(1);

// Which kind of innocent this is.
function partOf(game, s) {
  if (s.part === 'muddled') return 'Muddled';
  if (s.part === 'secret') return 'Secret';
  if (s.part === 'accomplice') return 'Cover';
  if (s.mate) return 'Backed';
  return s === game.loner || game.suspects.some(other => other.mate === s) ? 'Witness' : 'Alone';
}
const about = (game, s) => ({ name:s.name, mate:(s.mate || game.suspects.find(o => o.mate === s))?.name, place:s.place.name,
  secret:pickText(SECRETS[(s.id + game.incident.length) % SECRETS.length]) });

// Why this innocent person did not do it.
export const innocence = (game, s) => t(`why${partOf(game, s)}`, about(game, s));
// What they say when accused.
export function defence(game, s) {
  const part = partOf(game, s);
  const values = about(game, s);
  const text = t(`say${part === 'Witness' ? 'Alone' : part}`, values);
  return part === 'Secret' ? text.replace(`“${values.secret}`, `“${upper(values.secret)}`) : text;
}
const FAIL = { none:'failNone', weak:'failWeak', reason:'failReason', company:'failCompany', both:'failBoth' };
export const failure = (game, s, failed) => failed === 'innocent' ? innocence(game, s) : t(FAIL[failed], { name:s.name });

// One line for the review of a wrong accusation.
const why = (game, m) => failure(game, game.suspects[m.suspect], m.failed);
export const mistakeList = game => game.mistakes?.length
  ? `<ul class="review">${game.mistakes.map(m => `<li><p><b>${game.suspects[m.suspect].name}</b></p><p>${why(game, m)}</p></li>`).join('')}</ul>` : '';

export function review(game) {
  const { culprit, loner } = game;
  const key = (s, type) => `${s.id}-${type}`;
  const line = (s, type, note) => {
    const heard = game.notes.some(n => n.key === key(s, type));
    return `<li><p class="quote"><b>${s.name}:</b> ${statement(game, { key:key(s, type), suspect:s.id, type })}</p><p>${note}</p><small class="${heard ? 'got' : ''}">${t(heard ? 'youHeard' : 'youMissed')}</small></li>`;
  };
  const others = game.suspects.filter(s => s.part);
  return `<h2>Case review</h2>
    <h3>What gave it away</h3><ul class="review">
    ${line(culprit, 'see', t('falseSight', { truth:truthOf(culprit.place.name, game.clue) }))}
    ${line(loner, 'who', t('lonerTruth', { name:culprit.name }))}</ul>
    ${others.length ? `<h3>${t('howOthers')}</h3><ul class="review">${others.map(s => `<li><p>${innocence(game, s)}</p></li>`).join('')}</ul>` : ''}
    ${game.mistakes?.length ? `<h3>${t('howMistakes')}</h3>${mistakeList(game)}` : ''}
    <h3>${t('facts')}</h3><ul class="review">${game.places.map(p => `<li><p>${factOf(p.name, game.clue)}</p></li>`).join('')}</ul>`;
}
