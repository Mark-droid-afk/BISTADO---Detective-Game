// In-app toast and inbox, plus a system notification when allowed.
import { save, dayOf } from './store.js';
import { tr } from './translate.js';

// keep = false shows a passing pop-up only: things that happen during a case stay out of the inbox.
export function notify(data, text, keep = true) {
  if (keep) {
    data.notices = [{ text, read:false, day:dayOf(), at:Date.now() }, ...(data.notices || [])].slice(0, 20);
    save(data);
  }
  if (data.muted) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = text;
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  setTimeout(() => toast.remove(), 3000);
  if (window.Notification?.permission === 'granted') {
    navigator.serviceWorker?.ready.then(sw => sw.showNotification("Bistado", { body:tr(text), icon:'icon.svg' }));
  }
}