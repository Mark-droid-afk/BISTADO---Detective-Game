// Help for new detectives: tips during a case, the guide to lies, and the review afterwards.
import { button } from './ui.js';
import { contradictions } from './rules.js';
import { t, statement, factOf, truthOf, lieOf } from './lang.js';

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
  ['Not a lie: nerves', 'Looking nervous, annoyed or angry proves nothing. Honest people get upset too.'],
  ['Not a lie: dodging', 'When trust is low, anyone may avoid a question. It is not evidence.'],
  ['Not proof: a found lace', 'An ID lace with an initial only shows that someone passed by.'],
];
export const glossary = () => `<h2>Guide to lies</h2><p class="muted">Only one person lies. This is how it shows.</p>
  <dl class="glossary">${LIES.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>`;

// Why a wrong accusation was wrong.
function why(game, m) {
  const name = game.suspects[m.suspect].name;
  if (m.suspect !== game.culprit.id) return t('wasHonest', { name });
  if (!m.key) return t('neededProof', { name });
  const proofs = [`${game.culprit.id}-see`, `${game.loner.id}-who`, `${game.culprit.id}-who`];
  return t(proofs.includes(m.key) ? 'wrongReason' : 'weakProof', { name });
}

export function review(game) {
  const { culprit, loner } = game;
  const key = (s, type) => `${s.id}-${type}`;
  const line = (s, type, note) => {
    const heard = game.notes.some(n => n.key === key(s, type));
    return `<li><p class="quote"><b>${s.name}:</b> ${statement(game, { key:key(s, type), suspect:s.id, type })}</p><p>${note}</p><small class="${heard ? 'got' : ''}">${t(heard ? 'youHeard' : 'youMissed')}</small></li>`;
  };
  const mistakes = game.mistakes || [];
  return `<h2>Case review</h2>
    <h3>What gave it away</h3><ul class="review">
    ${line(culprit, 'see', t('falseSight', { truth:truthOf(culprit.place.name, game.clue) }))}
    ${line(loner, 'who', t('lonerTruth', { name:culprit.name }))}</ul>
    ${mistakes.length ? `<h3>Your wrong accusations</h3><ul class="review">${mistakes.map(m => `<li><p><b>${game.suspects[m.suspect].name}</b></p><p>${why(game, m)}</p></li>`).join('')}</ul>` : ''}
    <h3>${t('facts')}</h3><ul class="review">${game.places.map(p => `<li><p>${factOf(p.name, game.clue)}</p></li>`).join('')}</ul>`;
}
