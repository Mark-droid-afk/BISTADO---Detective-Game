// Vercel function: turns one suspect's line into speech. The Gemini key stays on the server.
const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-lite-tts';
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// The page only picks from these, so nobody can use this address to order any voice or style.
const VOICES = ['Achernar', 'Laomedeia', 'Kore', 'Sulafat', 'Gacrux', 'Pulcherrima', 'Leda', 'Aoede',
  'Enceladus', 'Puck', 'Fenrir', 'Achird', 'Orus', 'Sadachbia', 'Iapetus', 'Charon'];
const MOODS = { neutral:'calm and natural', nervous:'nervous, a little quick and unsure', annoyed:'annoyed and short', angry:'angry and sharp',
  caught:'shaken, slow and defeated', relieved:'relieved, with a light laugh', defensive:'defensive and tense', stalling:'hesitant, stalling for time',
  blaming:'quiet, as if sharing gossip', refusing:'cold and flat' };
const TRAITS = { Shy:'soft and shy', Joker:'playful', Competitive:'confident', Kind:'warm', Strict:'firm', Dramatic:'theatrical' };
const LANGUAGES = { en:'English with a clear Filipino accent (Philippine English)', tl:'casual conversational Filipino with a native Manila accent', taglish:'casual Taglish with a Filipino accent, as people speak it in Manila' };
// The first group of VOICES are women's voices.
const WOMEN = VOICES.slice(0, 8);

const calls = new Map();
function tooMany(who) {
  const now = Date.now();
  const recent = (calls.get(who) || []).filter(at => now - at < 60000);
  recent.push(now);
  calls.set(who, recent);
  if (calls.size > 500) calls.clear();
  return recent.length > 15;
}
const pick = (list, key, fallback) => Object.hasOwn(list, key) ? list[key] : list[fallback];

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') return response.status(405).json({ error:'POST only' });
  const site = request.headers['sec-fetch-site'];
  if (site && site !== 'same-origin') return response.status(403).json({ error:'Not allowed' });
  if (tooMany(String(request.headers['x-forwarded-for'] || 'local').split(',')[0])) return response.status(429).json({ error:'Slow down' });
  if (!process.env.GEMINI_API_KEY) return response.status(503).json({ error:'No API key set' });

  const { text, voice, mood, trait, language } = request.body || {};
  if (typeof text !== 'string' || !text.trim() || text.length > 320 || !VOICES.includes(voice)) return response.status(400).json({ error:'Bad request' });
  const style = `${pick(MOODS, mood, 'neutral')}; a ${pick(TRAITS, trait, 'Kind')} Filipino ${WOMEN.includes(voice) ? 'woman' : 'man'} being questioned, speaking ${pick(LANGUAGES, language, 'en')}`;
  try {
    const result = await fetch(URL, {
      method:'POST',
      signal:AbortSignal.timeout(9500),
      headers:{ 'Content-Type':'application/json', 'x-goog-api-key':process.env.GEMINI_API_KEY },
      body:JSON.stringify({
        contents:[{ role:'user', parts:[{ text, speech_metadata:{ style } }] }],
        generationConfig:{ responseModalities:['AUDIO'], speechConfig:{ voiceConfig:{ voice } } },
      }),
    });
    if (!result.ok) {
      console.error(`Gemini voice returned ${result.status}: ${(await result.text()).slice(0, 300)}`);
      return response.status(result.status === 429 ? 429 : 502).json({ error:'Voice unavailable' });
    }
    const audio = (await result.json()).candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audio) throw new Error('Gemini returned no audio');
    response.setHeader('Content-Type', 'audio/wav');
    response.status(200).send(Buffer.from(audio, 'base64'));
  } catch (error) {
    console.error(error);
    response.status(502).json({ error:'Voice unavailable' });
  }
}
