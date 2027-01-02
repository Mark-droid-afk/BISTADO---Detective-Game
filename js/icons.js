// SVG icons. drawIcons() swaps placeholder symbols for them in one place.
const svg = paths => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const face = (mouth, brows = '') => svg(`<circle cx="12" cy="12" r="10"/><path d="M8.5 10h.01M15.5 10h.01${brows}"/><path d="${mouth}"/>`);

const ICONS = {
  '🔊': svg('<path d="M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6M18.500 6q6 6 0 12"/>'),
  '📌': svg('<path d="M9 3h6l-1 7 3 3v2H7v-2l3-3zM12 15v6"/>'),
  '⏸': svg('<path d="M8 5v14M16 5v14"/>'),
  '📖': svg('<path d="M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zM12 6v14"/>'),
  '🤔': face('M9 16h6', 'M7 7l3 1'),
  '🙄': face('M9 16q3-2 6 0', 'M8 6h3M13 6h3'),
  '🤐': face('M7 15h10M9 14v2M12 14v2M15 14v2'),
  '🌐': svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  '🏆': svg('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 4 0 0 0 4 5M17 6h3a3 4 0 0 1-4 5M12 14v4M8 20h8"/>'),
  '📝': svg('<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h5"/>'),
  '📓': svg('<path d="M6 3h13v18H6zM3 7h5M3 12h5M3 17h5"/>'),
  '💡': svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 0 0-4-10z"/>'),
  '🔎': svg('<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/>'),
  '🏠': svg('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),
  '⚙️': svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>'),
  '🔔': svg('<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'),
  '☀️': svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>'),
  '🌙': svg('<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>'),
  '🗂️': svg('<path d="M3 6h6l2 2h10v11H3z"/>'),
  '✅': svg('<path d="M4 12l5 5L20 6"/>'),
  '🧾': svg('<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>'),
  '🙂': face('M8 15q4 3 8 0'),
  '😌': face('M8 14q4 4 8 0'),
  '😰': face('M8 17q4-4 8 0', 'M7 8l3-2M17 8l-3-2'),
  '😒': face('M8 16h8', 'M7 8h3M14 8h3'),
  '😠': face('M8 17q4-3 8 0', 'M7 6l3 2M17 6l-3 2'),
  '😤': face('M9 16h6', 'M7 6l3 2M17 6l-3 2'),
  '😭': face('M8 18q4-6 8 0', 'M8 12v3M16 12v3'),
};

export const drawIcons = html =>
  Object.entries(ICONS).reduce((out, [symbol, icon]) => out.replaceAll(symbol, icon), html);