// Network first, cached copy when offline.
const CACHE = 'salarin-v30';
const FILES = ['./', 'index.html', 'styles.css',
  'assets/board.jpg', 'assets/duo.jpg', 'assets/silhouette.jpg', 'assets/window.jpg', 'manifest.json', 'assets/slide1.jpg', 'assets/slide2.jpg', 'assets/slide3.jpg', 'assets/slide4.jpg', 'js/portraits.js', 'js/board.js', 'js/saved.js', 'js/share.js', 'js/evidence.js', 'wordmark.svg', 'assets/shots/lineup.jpg', 'assets/shots/room.jpg', 'assets/shots/board.jpg', 'assets/music.mp3', ...['special-elite-latin-400', 'courier-prime-latin-400', 'courier-prime-latin-700', 'stardos-stencil-latin-700'].map(f => `assets/fonts/${f}-normal.woff2`),  'assets/fonts/courier-prime-latin-400-italic.woff2', 'icon.svg', 'logo.svg', 'icon-192.png', 'icon-512.png', '404.html',
  ...['app', 'content', 'rules', 'store', 'ui', 'icons', 'profiles', 'welcome', 'pages', 'sound', 'progress', 'charts', 'shell', 'awards', 'lang', 'story', 'loader', 'effects', 'extras', 'words', 'translate', 'sagas', 'newcases', 'towncases', 'murdercases', 'cast', 'art', 'errors', 'update', 'comfort', 'learn', 'install', 'nav', 'challenges', 'hub', 'how', 'voice', 'tour', 'dashboard', 'settings', 'notify'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// A new version waits until the player accepts the "New update available" prompt.
self.addEventListener('message', e => { if (e.data === 'activate') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n !== CACHE && n !== 'bistado-voice-2').map(n => caches.delete(n))))));
self.addEventListener('fetch', e => {
  if (new URL(e.request.url).pathname.startsWith('/api/')) return; // always live, never cached
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
