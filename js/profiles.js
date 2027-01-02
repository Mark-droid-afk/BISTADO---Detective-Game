// Background details for flavor. They never prove who is guilty.
const TRAITS = ['Shy', 'Joker', 'Competitive', 'Kind', 'Strict', 'Dramatic'];
const ROLES = ['Class treasurer', 'Library volunteer', 'Volleyball player', 'Canteen helper', 'Club president', 'Garden keeper'];
const TOWN_ROLES = ['Market vendor', 'Security guard', 'Bakery cashier', 'Wedding photographer', 'Community council officer', 'Plant seller', 'Bookshop clerk', 'Basketball coach'];
const TOWN_MOTIVES = {
  mischief:['Wanted to prank a neighbour.', 'Was bored waiting for the fiesta.', 'Lost a dare last week.'],
  trouble:['Wanted the raffle prize.', 'Was left out of the fiesta committee.', 'Wanted to embarrass the organisers.'],
  serious:['Was removed from the parade team.', 'Feared being blamed for a mistake.', 'Had an argument with the organiser.'],
  crime:['Owes someone money.', 'Wanted to buy something expensive.', 'Felt underpaid for months.'],
  murder:['Owes a large debt.', 'Held a grudge for years.', 'Feared a secret coming out.', 'Was about to lose their job.'],
};
const WOMEN = new Set(['Bea', 'Lea', 'Nena', 'Ana', 'Rica', 'Joy', 'Mika', 'Trish']);
const MEN = new Set(['Jun', 'Kiko', 'Migs', 'Paolo', 'Tomas', 'Carlo', 'Ben', 'Noel']);
const hash = text => [...text].reduce((h, c) => (Math.imul(h, 31) + c.codePointAt(0)) >>> 0, 7);
// 'f' or 'm': as the AI wrote it, else from the built-in name. It decides the voice.
export const sexOf = s => s.look?.[5]?.sex || (WOMEN.has(s.name) ? 'f' : MEN.has(s.name) || hash(s.name) % 2 ? 'm' : 'f');
const HISTORIES = ['Once hid a friend’s slippers.', 'Always late to meetings.',
  'Was blamed unfairly before.', 'Loves pulling pranks.', 'Has a clean record.', 'Forgets to return things.'];

// Everyone has a motive, so a motive alone never points at the culprit.
const MOTIVES = {
  mischief:['Wanted to prank a friend.', 'Was bored after class.', 'Lost a dare last week.'],
  trouble:['Needed the prize money.', 'Was left out of the committee.', 'Wanted to embarrass the officers.'],
  serious:['Was removed from the group.', 'Feared a failing grade.', 'Had an argument with the leader.'],
  crime:['Owes someone money.', 'Was caught breaking curfew.', 'Held a grudge from last year.'],
};

export function addProfiles(suspects, random = Math.random, offense = 'mischief', town = false) {
  const pick = list => list[Math.floor(random() * list.length)];
  for (const suspect of suspects) {
    suspect.profile = {
      role: pick(town ? TOWN_ROLES : ROLES),
      trait: pick(TRAITS),
      history: pick(HISTORIES),
      friend: pick(suspects.filter(other => other !== suspect)).name,
      motive: pick((town ? TOWN_MOTIVES : MOTIVES)[offense]),
    };
    suspect.profile.rival = pick(suspects.filter(o => o !== suspect && o.name !== suspect.profile.friend)).name;
  }
}
