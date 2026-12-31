// Loaded before everything else, as a plain script: a friendly screen instead of a frozen page.
(() => {
  const TEXT = {
    en:['Something went wrong', 'Your progress is saved on this device. Reload to carry on.', 'Reload', 'Drop the open case and reload'],
    tl:['May nangyaring mali', 'Naka-save ang progreso mo sa device na ito. I-reload para magpatuloy.', 'I-reload', 'Itapon ang bukas na kaso at i-reload'],
    taglish:['Oops, may nag-error', 'Naka-save ang progress mo sa device na ’to. I-reload para tuloy.', 'I-reload', 'I-drop ang open case at i-reload'],
  };
  const make = (tag, text, css) => Object.assign(document.createElement(tag), { textContent:text, style:css });
  function show() {
    if (document.getElementById('crash') || !document.body) return;
    let lang = 'en';
    try { lang = JSON.parse(localStorage.getItem('salarin')).lang; } catch { /* keep English */ }
    const [title, body, reload, drop] = TEXT[lang] || TEXT.en;
    const box = make('div', '', 'position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center;background:#111318;color:#f4ead2;font:1rem/1.6 "Courier Prime",monospace');
    box.id = 'crash';
    box.setAttribute('role', 'alertdialog');
    const style = 'padding:14px 24px;border:1px solid #f4ead2;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer';
    const again = make('button', reload, `${style};background:#ffb23f;border-color:#ffb23f;color:#1b1306;font-weight:700`);
    again.onclick = () => location.reload();
    const fresh = make('button', drop, style);
    fresh.onclick = () => { try { localStorage.removeItem('salarin-case'); } catch { /* nothing to drop */ } location.reload(); };
    box.append(make('h1', title, 'margin:0;font-family:"Special Elite",monospace;font-weight:400'), make('p', body, 'margin:0;max-width:44ch'), again, fresh);
    document.body.append(box);
    again.focus();
  }
  // Only faults in the game's own files; a cancelled share or blocked sound is not a crash.
  addEventListener('error', event => { if (event.filename?.startsWith(location.origin)) show(); });
  addEventListener('unhandledrejection', event => {
    const reason = event.reason;
    if (reason instanceof Error && !/Abort|NotAllowed|NotSupported|Network|Timeout/.test(reason.name) && reason.stack?.includes(location.origin)) show();
  });
})();
