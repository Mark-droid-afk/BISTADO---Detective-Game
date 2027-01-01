// "Install app": browsers that allow it hand us a prompt to show when the player asks.
let offer = null;
const buttons = () => document.querySelectorAll('[data-install]');
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const canInstall = () => Boolean(offer) && !installed();

addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  offer = event;
  buttons().forEach(b => { b.hidden = false; });
});
addEventListener('appinstalled', () => { offer = null; buttons().forEach(b => { b.hidden = true; }); });

export async function install() {
  if (!offer) return;
  offer.prompt();
  await offer.userChoice.catch(() => {});
  offer = null;
  buttons().forEach(b => { b.hidden = true; });
}

// What to do where there is no prompt.
export const installHelp = () => installed() ? 'Bistado is installed on this device.'
  : /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'In Safari, tap Share, then Add to Home Screen.'
  : 'Open your browser menu and choose Install app or Add to Home screen.';
