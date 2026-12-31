// Story chapters: titles and openings in [English, Tagalog, Taglish].
export const CHAPTERS = [
  { mode:'easy', incident:'Someone hid the class bell.', title:['Day 1: The silent bell', 'Araw 1: Ang tahimik na kampana', 'Day 1: Ang tahimik na bell'],
    intro:['Foundation Week begins, and already something is missing. The principal hands you your first badge.', 'Umpisa pa lang ng Foundation Week, may nawawala na agad. Iniabot sa iyo ng principal ang una mong badge.', 'Start ng Foundation Week, may nawawala na agad. Binigay sa iyo ng principal ang first badge mo.'] },
  { mode:'easy', incident:'Someone ate the leche flan.', title:['Day 2: Sweet evidence', 'Araw 2: Matamis na ebidensya', 'Day 2: Sweet na evidence'],
    intro:['The bell is back, but the teachers have a new complaint. Is someone testing you?', 'Naibalik na ang kampana, pero may bagong reklamo ang mga guro. May sumusubok ba sa iyo?', 'Nabalik na ang bell, pero may bagong complaint ang teachers. May nagte-test ba sa iyo?'] },
  { mode:'medium', incident:'Someone swapped the raffle tickets.', title:['Day 3: Numbers that lie', 'Araw 3: Mga numerong sinungaling', 'Day 3: Numbers na nagsisinungaling'],
    intro:['Pranks are turning into real trouble. The raffle pays for the closing night.', 'Lumalala na ang mga biro. Ang ripa pa naman ang pondo ng huling gabi.', 'Ang pranks, nagiging real trouble na. Ang raffle ang pondo ng closing night.'] },
  { mode:'hard', incident:'Someone deleted the group thesis.', title:['Day 4: The empty folder', 'Araw 4: Ang blangkong folder', 'Day 4: Ang empty folder'],
    intro:['A whole group’s year of work is gone, and only the truth can help them.', 'Nawala ang isang taong pinaghirapan ng grupo, at katotohanan lang ang makakatulong.', 'One year na hard work ang nawala, at truth lang ang makakatulong.'] },
  { mode:'hard', incident:'The treasurer’s safe was emptied.', title:['Day 5: Closing night', 'Araw 5: Huling gabi', 'Day 5: Closing night'],
    intro:['The week ends with an open safe. Solve this and the school will remember your name.', 'Natapos ang linggo sa bukas na kaha. Lutasin mo ito at maaalala ng paaralan ang pangalan mo.', 'Ending ng week: open ang safe. Solve mo ’to at maaalala ka ng buong school.'] },
];

export const CHAPTER_TEXT = CHAPTERS.map(c => [c.title, c.intro]);
