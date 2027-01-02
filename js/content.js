import { NEW_CASES } from './newcases.js';
import { TOWN_CASES } from './towncases.js';
import { MURDER_CASES } from './murdercases.js';
// All game text lives here. Add names or cases without touching the logic.
export const NAMES = ['Bea','Jun','Kiko','Lea','Migs','Nena','Ana','Paolo','Rica','Tomas','Joy','Carlo','Mika','Ben','Trish','Noel'];

export const MODES = {
  easy:   { label:'Easy',   hearts:4, questions:10, cleared:2, offense:'mischief', rule:'plain' },
  medium: { label:'Medium', hearts:3, questions:8,  cleared:1, offense:'trouble', rule:'muddled' },
  hard:   { label:'Hard',   hearts:2, questions:9,  cleared:0, offense:'serious', rule:'secret' },
  hell:   { label:'Hell',   hearts:1, questions:9,  cleared:0, offense:'crime', rule:'cover', seconds:240 },
  endless:{ label:'Endless', hearts:3, questions:10, cleared:1 }, // any incident, until trust runs out
};

// How each level lies. `need` lists the kinds of proof an accusation must bring.
//  plain   – only the culprit lies.
//  muddled – an honest suspect also gets a detail wrong, so a wrong detail proves nothing alone.
//  secret  – as above, and someone innocent lies about their company to hide something else.
//  cover   – a friend backs up the culprit's alibi; a third person in that place breaks it.
export const RULES = {
  plain:   { need:['either'],            questions:10 },
  muddled: { need:['company'],           questions:8 },
  secret:  { need:['company', 'detail'], questions:9 },
  cover:   { need:['company', 'detail'], questions:9 },
};
export const ENDLESS = ['plain', 'muddled', 'secret', 'cover']; // one step harder with every solve

export const OFFENSES = { mischief:'Mischief', trouble:'Trouble', serious:'Serious', crime:'Crime' };

export const INCIDENTS = {
  mischief: ['Someone hid the class bell.', 'Someone ate the leche flan.'],
  trouble:  ['Someone swapped the raffle tickets.', 'Someone let the goat into the office.'],
  serious:  ['Someone deleted the group thesis.', 'Someone broke the school projector.'],
  crime:    ['The treasurer’s safe was emptied.', 'The night watchman’s logbook went missing.'],
};

// Each place has a true and a false version of three kinds of clue: a detail, a time and an item.
// A case uses one kind, so the culprit's slip can be any of them.
export const PLACES = [
  { name:'canteen', truth:'only turon was left', lie:'siomai was being served',
    time:['the shutter came down right at the start', 'the shutter stayed up until the very end'], item:['a red umbrella was by the counter', 'a black backpack was by the counter'] },
  { name:'library', truth:'the aircon was broken', lie:'it was freezing',
    time:['the librarian left halfway through', 'the librarian left before it even started'], item:['an atlas was left open', 'a dictionary was left open'] },
  { name:'gym', truth:'volleyball practice was on', lie:'it was empty',
    time:['practice ran until the very end', 'practice stopped right at the start'], item:['a yellow towel was on the bench', 'a green jacket was on the bench'] },
  { name:'garage', truth:'the radio played basketball', lie:'a love song was on',
    time:['the delivery truck came halfway through', 'the delivery truck was gone before it started'], item:['a blue bucket sat by the door', 'a ladder leaned by the door'] },
  { name:'garden', truth:'the dog was asleep', lie:'the dog kept barking',
    time:['the sprinklers came on at the start', 'the sprinklers came on only at the very end'], item:['a watering can was tipped over', 'a shovel stood in the soil'] },
  { name:'lobby', truth:'the guard was eating', lie:'the guard was checking IDs',
    time:['the lights came on at the very end', 'the lights were on from the start'], item:['a box of chalk was on the desk', 'a bouquet was on the desk'] },
];

// Optional character pictures. Put a file in assets/characters/ and list it here, for example:
// export const ART = { Bea:'assets/characters/bea.png' };
export const ART = {};

// Background for each incident. Replace a path to give a scenario its own picture.
export const BACKDROPS = {
  'Someone hid the class bell.':'assets/window.jpg', 'Someone ate the leche flan.':'assets/duo.jpg',
  'Someone swapped the raffle tickets.':'assets/board.jpg', 'Someone let the goat into the office.':'assets/duo.jpg',
  'Someone deleted the group thesis.':'assets/board.jpg', 'Someone broke the school projector.':'assets/window.jpg',
  'The treasurer’s safe was emptied.':'assets/silhouette.jpg', 'The night watchman’s logbook went missing.':'assets/silhouette.jpg',
};

// The story of each incident. Scenes never reuse a suspect's place (PLACES), and every
// time is late afternoon or early evening, when all six places are still open.
export const SCENES = {
  'Someone hid the class bell.': { time:'4:00 – 4:30 PM', place:'Room 204, second floor',
    story:'The bell was on the teacher’s table when last period ended. When the class president reached for it at 4:30, only its ribbon was left.' },
  'Someone ate the leche flan.': { time:'3:30 – 4:00 PM', place:'Home Economics room',
    story:'A tray of leche flan was cooling for the teachers’ party. At 4:00 the tray was back in the sink, empty and still sticky.' },
  'Someone swapped the raffle tickets.': { time:'5:00 – 5:30 PM', place:'Student council office',
    story:'The raffle box was sealed before the draw. When it was opened, every stub carried numbers nobody had bought.' },
  'Someone let the goat into the office.': { time:'4:45 – 5:15 PM', place:'Principal’s office',
    story:'The office was locked for a short meeting. Somebody opened the side door, and the goat had eaten half a stack of report cards.' },
  'Someone deleted the group thesis.': { time:'5:30 – 6:00 PM', place:'Computer laboratory',
    story:'The final file was saved on the shared computer a day before the deadline. At 6:00 the folder was empty, and so was the recycle bin.' },
  'Someone broke the school projector.': { time:'5:15 – 5:45 PM', place:'Audio-visual room',
    story:'The projector worked during rehearsal. Before the film showing, it was found on the floor with a cracked lens.' },
  'The treasurer’s safe was emptied.': { time:'6:00 – 6:30 PM', place:'Treasurer’s office, third floor',
    story:'Foundation night ticket money was counted and locked away. When the treasurer returned, the safe stood open without a scratch.' },
  'The night watchman’s logbook went missing.': { time:'6:45 – 7:15 PM', place:'Back gate guardhouse',
    story:'Foundation night was still going when the watchman reached for his logbook. The desk drawer was open and the book was gone.' },
};

for (const [offense, backdrop, time, place, [title, text]] of NEW_CASES) {
  INCIDENTS[offense].push(title);
  SCENES[title] = { time, place, story:text };
  BACKDROPS[title] = `assets/${backdrop}.jpg`;
}
// Cases away from school. TOWN lists them so the suspects and the briefing can match.
export const TOWN = new Set();
for (const [offense, backdrop, time, place, [title, text]] of TOWN_CASES) {
  INCIDENTS[offense].push(title);
  SCENES[title] = { time, place, story:text };
  BACKDROPS[title] = `assets/${backdrop}.jpg`;
  TOWN.add(title);
}
export const MURDER = new Set();
for (const [backdrop, time, place, [title, text]] of MURDER_CASES) {
  INCIDENTS.crime.push(title);
  SCENES[title] = { time, place, story:text };
  BACKDROPS[title] = `assets/${backdrop}.jpg`;
  MURDER.add(title);
}
