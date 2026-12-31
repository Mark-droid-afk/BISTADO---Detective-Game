// Background details for flavor. They never prove who is guilty.
const TRAITS = ['Shy', 'Joker', 'Competitive', 'Kind', 'Strict', 'Dramatic'];
const ROLES = ['Class treasurer', 'Library volunteer', 'Volleyball player', 'Canteen helper', 'Club president', 'Garden keeper'];
const HISTORIES = ['Once hid a friend’s slippers.', 'Always late to meetings.',
  'Was blamed unfairly before.', 'Loves pulling pranks.', 'Has a clean record.', 'Forgets to return things.'];

// Everyone has a motive, so a motive alone never points at the culprit.
const MOTIVES = {
  mischief:['Wanted to prank a friend.', 'Was bored after class.', 'Lost a dare last week.'],
  trouble:['Needed the prize money.', 'Was left out of the committee.', 'Wanted to embarrass the officers.'],
  serious:['Was removed from the group.', 'Feared a failing grade.', 'Had an argument with the leader.'],
  crime:['Owes someone money.', 'Was caught breaking curfew.', 'Held a grudge from last year.'],
};

export function addProfiles(suspects, random = Math.random, offense = 'mischief') {
  const pick = list => list[Math.floor(random() * list.length)];
  for (const suspect of suspects) {
    suspect.profile = {
      role: pick(ROLES),
      trait: pick(TRAITS),
      history: pick(HISTORIES),
      friend: pick(suspects.filter(other => other !== suspect)).name,
      motive: pick(MOTIVES[offense]),
    };
    suspect.profile.rival = pick(suspects.filter(o => o !== suspect && o.name !== suspect.profile.friend)).name;
  }
}
