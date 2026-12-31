// Offers a reload when a newer version of the game has been downloaded.
import { tr } from './translate.js';

export function watchForUpdates() {
  if (!('serviceWorker' in navigator)) return;
  let asked = false;
  const offer = worker => {
    if (document.getElementById('update')) return;
    const bar = Object.assign(document.createElement('div'), { id:'update' });
    bar.setAttribute('role', 'status');
    const reload = Object.assign(document.createElement('button'), { type:'button', className:'primary', textContent:tr('Reload') });
    reload.onclick = () => { asked = true; worker.postMessage('activate'); };
    const later = Object.assign(document.createElement('button'), { type:'button', className:'ghost', textContent:tr('Later') });
    later.onclick = () => bar.remove();
    bar.append(Object.assign(document.createElement('span'), { textContent:tr('New update available') }), reload, later);
    document.body.append(bar);
  };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(registration => {
    // A first install has no page to update; after that, a waiting worker means new files.
    const check = worker => worker?.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
    });
    if (registration.waiting && navigator.serviceWorker.controller) offer(registration.waiting);
    check(registration.installing);
    registration.addEventListener('updatefound', () => check(registration.installing));
  }).catch(() => { /* private mode or file://: the game still runs */ });
}
