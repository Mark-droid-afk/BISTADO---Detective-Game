// "What really happened": the full story shown after a case, solved or not.
import { needs } from './rules.js';
import { TOWN_CASES } from './towncases.js';
import { MURDER_CASES } from './murdercases.js';
import { MURDER } from './content.js';
import { innocence, mistakeList } from './learn.js';
import { pickText, truthOf, lieOf, t } from './lang.js';

// How each incident was done. [English, Tagalog, Taglish]; {name} is the culprit.
const METHODS = {
  'Someone hid the class bell.':['{name} waited for the room to empty, slid the bell off its ribbon, wrapped it in a jacket so it would not ring, and tucked it behind the cabinet.','Hinintay ni {name} na maubos ang tao, kinalas ang kampana sa laso, binalot sa dyaket para hindi tumunog, at isiniksik sa likod ng kabinet.','Hinintay ni {name} na mag-empty ang room, kinalas ang bell sa ribbon, binalot sa jacket para di tumunog, at tinago sa likod ng cabinet.'],
  'Someone ate the leche flan.':['{name} slipped in while the tray was cooling, said it was “just one spoon”, and did not stop until nothing was left. The tray went straight into the sink.','Pumuslit si {name} habang pinalalamig ang tray. “Isang kutsara lang” daw, pero hindi tumigil hanggang maubos. Diretso sa lababo ang tray.','Pumasok si {name} habang nagpapalamig ang tray. “One spoon lang” daw, pero di tumigil hanggang maubos. Diretso sa sink ang tray.'],
  'Someone swapped the raffle tickets.':['{name} lifted the seal with a warm ruler, traded the real stubs for a stack written the night before, and pressed the seal back down.','Inangat ni {name} ang selyo gamit ang pinainit na ruler, pinalitan ang tunay na stub ng ginawa niya kagabi, at idinikit ulit ang selyo.','In-angat ni {name} ang seal gamit ang mainit na ruler, pinalit ang stubs na gawa niya last night, at dinikit ulit ang seal.'],
  'Someone let the goat into the office.':['{name} led the goat over with a handful of leaves, unlatched the side door, and left it to enjoy the report cards.','Inakit ni {name} ang kambing gamit ang isang dakot na dahon, binuksan ang pinto sa gilid, at iniwan itong namimiyesta sa mga report card.','Inakit ni {name} ang goat gamit ang dahon, binuksan ang side door, at iniwan itong nag-eenjoy sa report cards.'],
  'Someone deleted the group thesis.':['{name} used a computer left signed in, deleted the final file, emptied the recycle bin and closed every window.','Ginamit ni {name} ang computer na naiwang naka-sign in, binura ang huling kopya, nilinis ang recycle bin, at isinara lahat ng window.','Ginamit ni {name} ang computer na naka-sign in pa, dinelete ang final file, in-empty ang recycle bin, at sinara lahat ng window.'],
  'Someone broke the school projector.':['{name} tried to move the projector alone, caught the cable with a foot and dropped it. Instead of reporting it, {name} walked away.','Binuhat ni {name} nang mag-isa ang projector, sumabit ang paa sa kable, at nabitawan. Imbes na magsabi, umalis na lang si {name}.','Binuhat ni {name} mag-isa ang projector, sumabit sa cable, at nalaglag. Instead na mag-report, umalis na lang si {name}.'],
  'The treasurer’s safe was emptied.':['{name} had watched the treasurer dial the numbers earlier. Alone in the office, {name} opened the safe, moved the money into a tote bag and left the door ajar.','Nasilip ni {name} ang kombinasyon kanina. Nang mag-isa sa opisina, binuksan niya ang kaha, inilipat ang pera sa tote bag, at iniwang nakaawang ang pinto.','Nakita ni {name} ang combination kanina. Nung mag-isa sa office, binuksan ang safe, nilagay ang pera sa tote bag, at iniwang bukas nang konti.'],
  'The night watchman’s logbook went missing.':['{name} waited for the watchman to start his rounds, took the logbook from the desk drawer and carried it off inside a folded jacket.','Hinintay ni {name} na mag-ronda ang bantay, kinuha ang logbook sa drawer, at itinago sa nakatuping dyaket.','Hinintay ni {name} na mag-rounds si kuya guard, kinuha ang logbook sa drawer, at tinago sa nakatuping jacket.'],
  'Someone drew a moustache on the founder’s portrait.':['{name} climbed on a chair with a black marker and added the moustache in a few quick strokes, then put the chair back.','Tumuntong si {name} sa silya dala ang itim na marker, gumuhit ng bigote sa ilang hagod, at ibinalik ang silya.','Tumungtong si {name} sa chair dala ang black marker, nag-drawing ng bigote, at binalik ang chair.'],
  'Someone ran off with the mascot’s head.':['{name} put the giant head in a laundry sack, carried it out like a bundle of costumes, and hid it under the bleachers.','Isinilid ni {name} ang ulo sa sako ng labahin, binitbit na parang mga costume lang, at itinago sa ilalim ng upuan ng manonood.','Nilagay ni {name} ang head sa laundry sack, binuhat na parang costumes lang, at tinago sa ilalim ng bleachers.'],
  'Someone played a frog song over the speakers.':['{name} plugged a phone into the sound system, queued the frog song on repeat, and left before the first croak.','Isinaksak ni {name} ang phone sa sound system, inilagay sa repeat ang kantang palaka, at umalis bago pa tumugtog.','Sinaksak ni {name} ang phone sa sound system, naka-repeat ang frog song, at umalis bago pa mag-play.'],
  'Someone printed fake food stubs.':['{name} copied a real stub, printed a sheet of them on matching paper, and passed them around before the booth could count.','Kinopya ni {name} ang tunay na stub, nag-imprenta ng isang pahina sa kaparehong papel, at ipinamigay bago pa makabilang ang booth.','Kinopya ni {name} ang real stub, nag-print sa same na papel, at pinamigay bago pa makapag-count ang booth.'],
  'Someone changed the contest score sheets.':['While the judges were eating, {name} turned the sheets over, changed a few numbers with the same kind of pen, and stacked them again.','Habang kumakain ang mga hurado, binaligtad ni {name} ang mga papel, binago ang ilang numero gamit ang kaparehong panulat, at pinagpatong ulit.','Habang kumakain ang judges, binaligtad ni {name} ang sheets, pinalitan ang ilang numbers gamit ang same na pen, at inayos ulit.'],
  'Someone cut the ropes of the closing banner.':['{name} borrowed scissors from a supply box, cut both ropes while the stage lights were off, and put the scissors back.','Humiram si {name} ng gunting sa kahon ng gamit, pinutol ang dalawang tali habang patay ang ilaw, at ibinalik ang gunting.','Humiram si {name} ng gunting sa supply box, ginupit ang two ropes habang off ang lights, at binalik ang gunting.'],
  'Someone copied the exam answer key.':['{name} opened the envelope, ran the pages through the photocopier, and slipped them back — too quickly to fix the broken seal.','Binuksan ni {name} ang sobre, ipinaphotocopy ang mga pahina, at ibinalik — pero sa pagmamadali, hindi naayos ang selyo.','Binuksan ni {name} ang envelope, pinhotocopy ang pages, at binalik — sa sobrang rush, di naayos ang seal.'],
  'Someone ruined the science fair prototype.':['{name} pulled the wires loose one by one and poured stamp ink into the tank, so the filter could not be demonstrated.','Isa-isang hinila ni {name} ang mga kawad at binuhusan ng tinta ang tangke para hindi ito maipakita.','Isa-isang hinugot ni {name} ang wires at nilagyan ng ink ang tank para di ma-demo.'],
  'Someone altered the honor list.':['{name} retyped the list with one extra name, printed it in the same font, and swapped it for the signed copy on the board.','Inulit ni {name} ang pag-type ng listahan na may dagdag na pangalan, inimprenta sa kaparehong font, at ipinalit sa pirmadong kopya.','Ni-retype ni {name} ang list na may extra name, prinint sa same font, at pinalit sa signed copy.'],
  'The founder’s medal was stolen.':['{name} took the spare key from the desk drawer, lifted the medal, and locked the case again to win some time.','Kinuha ni {name} ang ekstrang susi sa drawer, dinampot ang medalya, at ikinandado ulit ang kaha para hindi agad mahalata.','Kinuha ni {name} ang spare key sa drawer, kinuha ang medal, at ni-lock ulit ang case para di agad mapansin.'],
  'The old records were taken from the archive.':['{name} borrowed the archive key, filled a box with old folders, including one with {name}’s own name on it, and carried it out as recycling.','Hiniram ni {name} ang susi ng archive, pinuno ang kahon ng lumang folder, kasama ang may sarili niyang pangalan, at inilabas na parang basura.','Hiniram ni {name} ang susi ng archive, pinuno ang box ng old folders, kasama ’yung may name niya, at inilabas na parang recycling.'],
  'A sealed envelope vanished from a teacher’s car.':['{name} noticed the car window was left open, reached in for the envelope and walked back into the crowd.','Napansin ni {name} na nakabukas ang bintana ng kotse, dinukot ang sobre, at bumalik sa karamihan.','Napansin ni {name} na bukas ang window ng car, kinuha ang envelope, at bumalik sa crowd.'],
};
for (const row of TOWN_CASES) METHODS[row[4][0]] = row[7];
for (const row of MURDER_CASES) METHODS[row[3][0]] = row[6];
const ANY = ['{name} waited until nobody was looking, did it quickly, and left before anyone came back.','Naghintay si {name} na walang nakatingin, mabilis na ginawa, at umalis bago pa may dumating.','Naghintay si {name} na walang nakatingin, ginawa nang mabilis, at umalis bago may dumating.'];

export function whatHappened(game, won, face) {
  const { culprit, loner, scene } = game;
  const name = culprit.name, place = culprit.place.name;
  const p = culprit.profile;
  const others = game.suspects.filter(s => s.part);
  const need = needs(game);
  const catching = need.length > 1 ? 'catchBoth' : need[0] === 'company' ? 'catchCompany' : 'catchText';
  const show = value => Array.isArray(value) ? pickText(value) : value;
  const step = (title, body) => `<li><b>${title}</b><p>${body}</p></li>`;
  return `<article class="culprit"><div class="face">${face({ ...culprit, mood:won ? 'caught' : 'relieved' })}</div>
      <div><p class="eyebrow">${t('culprit')}</p><h3>${name}</h3><p class="muted">${show(p.role)}</p></div>
      <blockquote>${t((won ? 'confess' : 'gloat') + (MURDER.has(game.incident) ? 'Murder' : ''), { name })}</blockquote></article>
    <h3>${t('how')}</h3>
    <ol class="how">
      ${step(t('howWhy'), show(p.motive ?? p.history))}
      ${step(`${t('howDid')} · ${scene.place}, ${scene.time}`, pickText(METHODS[game.incident] || ANY).replaceAll('{name}', name))}
      ${step(t('howCover'), t(game.rule === 'cover' ? 'coverPair' : 'coverText', { culprit:name, place, loner:loner.name, friend:culprit.mate.name }))}
      ${step(t('howSlip'), t('slipText', { culprit:name, lie:lieOf(place, game.clue), truth:truthOf(place, game.clue) }))}
      ${others.length ? step(t('howOthers'), others.map(s => innocence(game, s)).join(' ')) : ''}
      ${step(t('howCatch'), t(catching, { culprit:name, loner:loner.name }))}
    </ol>${game.mistakes?.length ? `<h3>${t('howMistakes')}</h3>${mistakeList(game)}` : ''}`;
}
