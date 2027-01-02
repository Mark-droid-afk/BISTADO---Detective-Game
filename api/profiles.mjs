// Vercel function. Server side only: the Gemini key never reaches the browser.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const DIFFICULTY = { easy:'Easy', medium:'Medium', hard:'Hard', hell:'Hell', endless:'Medium' };
const SETTING = 'a Philippine town during fiesta week, where the local school and the neighbourhood both join in';

const prompt = difficulty => `Create random suspect profiles for one case in Bistado, a detective game set in the Philippines where the player finds the suspect who is lying.

Create exactly 6 profiles. Make them different from each other every time, with varied ages (all 18+), genders, jobs and personalities.

Return only a JSON array. Each item must have:
- "id": "s1", "s2" and so on
- "name": a random Filipino first name or nickname, no duplicates, at most 12 letters
- "role": job or role that fits the setting: ${SETTING}
- "appearance": hair, clothes and one accessory
- "personality": two traits
- "history": one past event that could suggest a motive but proves nothing
- "nervous_habit": one visible habit
- "friend_id" and "rival_id": two different suspects from this list, never the person themselves
- "voice": the closest one of "Shy", "Joker", "Competitive", "Kind", "Strict", "Dramatic"
- "look": {"sex": "f" or "m", matching the name, "skin": one of "light","fair","tan","brown","deep", "hairStyle": one of "long","wavy","bob","bun","pony","braid","pigtails","curly","afro","short","side","part","undercut","spiky","fringe","buzz", "hairColor": dark or grey "#rrggbb", "shirt": "#rrggbb", "glasses": true or false, "face": one of "oval","round","square","long","heart", "eyes": one of "dot","wide","narrow","sleepy","lashes", "nose": one of "line","button","broad","hook", "outfit": one of "uniform","hoodie","jacket","jersey","blouse","apron","barong","cardigan", "extra": one of "none","earrings","headband","cap","headphones","lanyard","bandana","pencil","flower","clip","band","plaster", "beard": one of "none","moustache","goatee","stubble", "mark": one of "none","mole","freckles","lines"}. The look must match "appearance" and what the "role" would wear, and no two suspects may share the same hairStyle or outfit

Write "role", "appearance", "personality", "history" and "nervous_habit" as arrays of three short strings: [English, casual Tagalog, casual Taglish], each under 90 characters.

Do not decide or hint at who is guilty. Avoid stereotypes. Keep everything family friendly on every difficulty: no violence, injury, death, romance, alcohol, drugs, gambling or other adult themes. Difficulty: ${difficulty}.`;

// A small brake on quota use. Each server instance keeps its own count, so this is not a hard limit.
const calls = new Map();
function tooMany(who) {
  const now = Date.now();
  const recent = (calls.get(who) || []).filter(at => now - at < 60000);
  recent.push(now);
  calls.set(who, recent);
  if (calls.size > 500) calls.clear();
  return recent.length > 8;
}

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET') return response.status(405).json({ error:'GET only' });
  const site = request.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return response.status(403).json({ error:'Not allowed' });
  if (tooMany(String(request.headers['x-forwarded-for'] || 'local').split(',')[0])) return response.status(429).json({ error:'Slow down' });
  if (!process.env.GEMINI_API_KEY) return response.status(503).json({ error:'No API key set' });
  const level = String(request.query?.difficulty);
  try {
    const result = await fetch(URL, {
      method:'POST',
      signal:AbortSignal.timeout(9000),
      headers:{ 'Content-Type':'application/json', 'x-goog-api-key':process.env.GEMINI_API_KEY },
      body:JSON.stringify({
        contents:[{ parts:[{ text:prompt(Object.hasOwn(DIFFICULTY, level) ? DIFFICULTY[level] : 'Easy') }] }],
        generationConfig:{ responseMimeType:'application/json', temperature:1.2, thinkingConfig:{ thinkingLevel:'low' } },
      }),
    });
    if (!result.ok) throw new Error(`Gemini returned ${result.status}: ${(await result.text()).slice(0, 300)}`);
    const data = await result.json();
    const profiles = JSON.parse(data.candidates[0].content.parts[0].text);
    if (!Array.isArray(profiles) || profiles.length !== 6) throw new Error('Gemini did not return 6 profiles');
    response.status(200).json(profiles);
  } catch (error) {
    console.error(error);
    response.status(502).json({ error:'Profiles unavailable' });
  }
}
