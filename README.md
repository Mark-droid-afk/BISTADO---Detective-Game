# Bistado
Run locally: `npx serve .` then open the shown address (opening index.html directly will not work).
Install on a phone: deploy the folder to Vercel or GitHub Pages, open it, then "Add to Home screen".

- js/content.js: names, modes, cases
- js/rules.js: game logic
- js/store.js: saved data
- js/ui.js: DOM helpers
- js/app.js: screens
- styles.css: all styling
- assets/: background images
- js/welcome.js: website tabs; js/pages.js: their content
- js/effects.js: transitions and scroll animations
- js/shell.js, dashboard.js, awards.js, settings.js: menu pages
- js/charts.js, progress.js, sound.js: charts, ranks and achievements, sounds
- js/lang.js: case text in English, Tagalog and Taglish
- js/story.js: Story mode chapters

## Adding pictures
- Characters: put an image in assets/characters/, list it in ART in js/content.js, and add it to the file list in sw.js.
- Scenario backgrounds: change the path for an incident in BACKDROPS in js/content.js.

## Artwork, music and languages
- The pictures in `assets/` and the music `assets/music.mp3` ("Night File") were made for this game with code. No stock images or samples are used.
- To use your own track, replace `assets/music.mp3`.
- English, casual Tagalog and Taglish: change it with the EN / TL / TG button or in Settings. Menu words are in `js/words.js`; case dialogue is in `js/lang.js`.

## AI voices
`api/voice.mjs` turns each suspect's line into speech with Gemini, using the same `GEMINI_API_KEY`.
Without it (for example under `npx serve .`) the device's own voice is used. Lines already heard are
kept on the device. Turn voices off in Settings under Language and voice.

## AI suspects (optional)
Gemini writes six new suspects for a case. The game's rules still pick the culprit and clues, and built-in
profiles are used when it is off, offline, slow or wrong. The daily case always uses the built-in ones.

1. Create an API key in Google AI Studio.
2. Copy `.env.example` to `.env.local` and paste the key after `GEMINI_API_KEY=`.
3. Run `npx vercel dev` instead of `npx serve .`. Never put the key in any file under `js/`.
4. When deploying to Vercel, add `GEMINI_API_KEY` under Project Settings, Environment Variables.

Free-tier limits apply, and anyone who finds `/api/profiles` on your site can use up your quota. Keep billing off.
GitHub Pages cannot run `api/`, so it shows built-in suspects only.

## Tests
`npm test` checks that every case has exactly one solution (needs Node 20 or newer).
