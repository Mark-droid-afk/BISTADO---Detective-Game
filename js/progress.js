// Rank, experience and achievements, all worked out from the case history.
export const XP = { easy:10, medium:20, hard:35, hell:60, endless:25 };
const RANKS = [[0, 'Rookie'], [50, 'Officer'], [150, 'Inspector'], [400, 'Chief Inspector'], [1000, 'Mastermind']];

export function rankOf(data) {
  // A daily case only pays once per day, so replaying a known answer earns nothing extra.
  const paid = new Set();
  const weeks = new Set();
  const xp = data.log.reduce((sum, g) => {
    if (!g.won || (g.daily && paid.has(g.day))) return sum;
    if (g.daily) paid.add(g.day);
    const weekly = g.weekly && !weeks.has(g.weekly) ? 25 : 0;
    if (g.weekly) weeks.add(g.weekly);
    return sum + XP[g.modeKey] + (g.daily ? 15 : 0) + (g.noNotes ? 10 : 0) + weekly;
  }, 0);
  const index = RANKS.findLastIndex(([need]) => xp >= need);
  const next = RANKS[index + 1];
  return { xp, name:RANKS[index][1], next:next?.[1], need:next?.[0],
    percent: next ? (xp - RANKS[index][0]) / (next[0] - RANKS[index][0]) * 100 : 100 };
}

export function achievements(data) {
  const won = data.log.filter(g => g.won);
  const list = [
    ['First collar', 'Solve your first case.', won.length, 1],
    ['Seasoned', 'Solve 10 cases.', won.length, 10],
    ['Legend', 'Solve 50 cases.', won.length, 50],
    ['Flawless', 'Solve a case without losing trust.', won.filter(g => g.flawless).length, 1],
    ['Quick thinker', 'Solve a case within 60 seconds.', won.filter(g => g.seconds <= 60).length, 1],
    ['No help needed', 'Solve 5 cases without a hint.', won.filter(g => !g.hint).length, 5],
    ['Daily detective', 'Solve 3 daily cases on different days.', new Set(won.filter(g => g.daily).map(g => g.day)).size, 3],
    ['On a roll', 'Reach a streak of 5 in Endless.', data.best, 5],
    ['Hell survivor', 'Solve a Hell case.', won.filter(g => g.modeKey === 'hell').length, 1],
    ['All-rounder', 'Win in all five modes.', new Set(won.map(g => g.modeKey)).size, 5],
    ['Regular', 'Play 25 cases.', data.log.length, 25],
    ['Sharp eye', 'Earn three stars 5 times.', won.filter(g => g.stars === 3).length, 5],
    ['Clean sheet', 'Solve 5 cases without losing trust.', won.filter(g => g.flawless).length, 5],
    ['Lightning', 'Solve a case within 30 seconds.', won.filter(g => g.seconds <= 30).length, 1],
    ['Hard boiled', 'Solve 5 Hard cases.', won.filter(g => g.modeKey === 'hard').length, 5],
    ['Hell walker', 'Solve 5 Hell cases.', won.filter(g => g.modeKey === 'hell').length, 5],
    ['Story closed', 'Finish all five chapters of any story.', Math.max(0, ...Object.values(data.progress || {}).map(Number)), 5],
    ['Crime solver', 'Solve 3 cases of the Crime type.', won.filter(g => g.offense === 'crime').length, 3],
    ['Full range', 'Solve all four types of case.', new Set(won.map(g => g.offense)).size, 4],
    ['Untouchable', 'Reach a streak of 10 in Endless.', data.best, 10],
    ['Three in a row', 'Solve 3 cases back to back.', Math.max(0, ...data.log.reduce((runs, g) => [...runs, g.won ? (runs.at(-1) || 0) + 1 : 0], [])), 3],
    ['Comeback', 'Solve a case right after losing one.', data.log.filter((g, i) => g.won && data.log[i - 1]?.result === 'lost').length, 1],
    ['Steel memory', 'Solve a no-notes challenge.', won.filter(g => g.noNotes).length, 1],
    ['Weekly regular', 'Solve the weekly case in 3 different weeks.', new Set(won.filter(g => g.weekly).map(g => g.weekly)).size, 3],
  ];
  return list.map(([title, text, have, goal]) => ({ title, text, goal, have:Math.min(have, goal), done:have >= goal }));
}

// Days in a row with at least one case, counting up to today (or yesterday).
export function dayStreak(data, dayOf) {
  const played = new Set(data.log.map(g => g.day));
  const date = new Date();
  if (!played.has(dayOf(date))) date.setDate(date.getDate() - 1);
  let streak = 0;
  for (; played.has(dayOf(date)); date.setDate(date.getDate() - 1)) streak += 1;
  return streak;
}

// Three stars for a clean solve; lose one for lost trust and one for using a hint.
export const starsFor = (lostTrust, hint) => 3 - (lostTrust ? 1 : 0) - (hint ? 1 : 0);
export const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);
