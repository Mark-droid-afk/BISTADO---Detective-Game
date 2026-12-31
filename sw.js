// Network first, cached copy when offline.
const CACHE = 'salarin-v18';
const FILES = ['./', 'index.html', 'styles.css',
  'assets/board.jpg', 'assets/duo.jpg', 'assets/silhouette.jpg', 'assets/window.jpg', 'manifest.json', 'assets/slide1.jpg', 'assets/slide2.jpg', 'assets/slide3.jpg', 'assets/slide4.jpg', 'js/portraits.js', 'js/board.js', 'js/saved.js', 'js/share.js', 'js/evidence.js', 'wordmark.svg', 'assets/shots/lineup.jpg', 'assets/shots/room.jpg', 'assets/shots/board.jpg', 'assets/music.mp3', 'icon.svg', 'logo.svg', 'icon-192.png', 'icon-512.png', '404.html',
  ...['app', 'content', 'rules', 'store', 'ui', 'icons', 'profiles', 'welcome', 'pages', 'sound', 'progress', 'charts', 'shell', 'awards', 'lang', 'story', 'loader', 'effects', 'extras', 'words', 'translate', 'chapters', 'dashboard', 'settings', 'notify'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));