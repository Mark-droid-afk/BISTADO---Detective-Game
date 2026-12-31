import { tr } from './translate.js';
// Draws a spoiler-free result card and shares it, or downloads it where sharing is not available.
const picture = src => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = reject; img.src = src; });

export async function shareCard({ won, mode, stars, seconds, questions, title }) {
  const canvas = Object.assign(document.createElement('canvas'), { width:1080, height:1350 });
  const c = canvas.getContext('2d');
  c.fillStyle = '#0a0d1a';
  c.fillRect(0, 0, 1080, 1350);
  c.drawImage(await picture('logo.svg'), 250, 60, 580, 461);
  await document.fonts.load('40px "Special Elite"');
  await document.fonts.load('40px "Courier Prime"');
  c.textAlign = 'center';
  const write = (text, y, font, color) => { c.font = font; c.fillStyle = color; c.fillText(text, 540, y, 960); };
  const verdict = tr(won ? 'CASE CLOSED' : 'COLD CASE');
  c.strokeStyle = c.fillStyle = won ? '#35c77a' : '#ff5a5a';
  c.lineWidth = 8;
  c.strokeRect(240, 590, 600, 130);
  write(verdict, 682, 'bold 78px "Special Elite", monospace', c.strokeStyle);
  write(title, 820, 'italic 42px "Special Elite", serif', '#e8eaf2');
  write(won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆', 940, '96px "Courier Prime", monospace', '#ffb23f');
  write(`${mode} · ${seconds}s · ${tr(`${questions} ${questions === 1 ? 'question' : 'questions'}`)}`, 1040, '40px "Courier Prime", monospace', '#aeb4c6');
  write(tr('Can you find the liar?'), 1220, 'bold 56px "Special Elite", serif', '#ffffff');
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  const file = new File([blob], 'bistado-result.png', { type:'image/png' });
  if (navigator.canShare?.({ files:[file] })) return navigator.share({ files:[file] }).then(() => 'shared', () => 'cancelled');
  const link = Object.assign(document.createElement('a'), { href:URL.createObjectURL(blob), download:file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  return 'saved';
}
