// Makes the phone's and browser's Back button do what the on-screen Back button does.
// A screen marks that button with data-back. One spare history entry catches the press.
let guarded = false;

export function guardBack() {
  if (guarded || !document.querySelector('#app [data-back]')) return;
  history.pushState({ guard:true }, '');
  guarded = true;
}

addEventListener('popstate', () => {
  if (!guarded) return;
  guarded = false;
  const open = document.querySelector('dialog[open]');
  if (open) open.close();
  else document.querySelector('#app [data-back]')?.click();
  guardBack();
});
