// Shows the menus, website and pop-ups in the chosen language. The screens are written in
// English; this swaps the words as they appear, so no screen needs its own copy.
import { WORDS, PATTERNS } from './words.js';
import { INCIDENTS } from './content.js';
import { story } from './lang.js';
import { CHAPTER_TEXT } from './chapters.js';

let language = 'en';
const table = new Map();
for (const row of WORDS.trim().split('\n')) {
  const [en, tl, taglish] = row.split('|');
  table.set(en, [tl, taglish]);
}
for (const [title, intro] of CHAPTER_TEXT) {
  table.set(title[0], title.slice(1));
  table.set(intro[0], intro.slice(1));
}

const column = () => language === 'tl' ? 0 : 1;
export const missing = new Set(); // English seen on screen with no translation, for checking

function lookup(text) {
  const found = table.get(text);
  if (found) return found[column()];
  for (const [pattern, tl, taglish] of PATTERNS) {
    const match = text.match(pattern);
    if (match) return (column() ? taglish : tl).replace(/\$(T?)(\d)/g, (_, again, i) => {
      const part = match[Number(i)] || '';
      return again && part ? tr(part) : part;
    });
  }
  if (Object.values(INCIDENTS).some(list => list.includes(text))) return story(text).title;
  return null;
}

// Translates one piece of text, keeping the spaces and any icon in front of it.
export function tr(text) {
  if (language === 'en' || !text) return text;
  const [, before, core, after] = String(text).match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!core || !/[A-Za-z]/.test(core)) return text;
  let out = lookup(core);
  if (out === null) {
    const marked = core.match(/^([^A-Za-z0-9“"©]+)(.+)$/);
    const inner = marked && lookup(marked[2]);
    if (inner !== null && inner !== undefined) out = marked[1] + inner;
  }
  if (out === null) { missing.add(core); return text; }
  return before + out + after;
}

const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt', 'data-tip'];
const SKIP = 'script, style, textarea, [data-own-words]';

// Each node remembers its English, so switching languages back and forth is safe.
function textNode(node) {
  if (node.parentElement?.closest(SKIP)) return;
  if (node.shown !== node.nodeValue) node.english = node.nodeValue;
  const next = tr(node.english);
  node.shown = next;
  if (next !== node.nodeValue) node.nodeValue = next;
}
function attribute(el, name) {
  const value = el.getAttribute(name);
  if (value === null || el.closest(SKIP)) return;
  el.said ||= {};
  const said = el.said[name] ||= {};
  if (said.shown !== value) said.english = value;
  const next = name === 'data-tip' ? said.english.split(': ').map(tr).join(': ') : tr(said.english);
  said.shown = next;
  if (next !== value) el.setAttribute(name, next);
}
function walk(root) {
  if (root.nodeType === Node.TEXT_NODE) return textNode(root);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  for (const name of ATTRIBUTES) attribute(root, name);
  root.childNodes.forEach(walk);
}

new MutationObserver(changes => {
  for (const change of changes) {
    if (change.type === 'childList') change.addedNodes.forEach(walk);
    else if (change.type === 'characterData') textNode(change.target);
    else attribute(change.target, change.attributeName);
  }
}).observe(document.body, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:ATTRIBUTES });

export function translateTo(code) {
  language = ['tl', 'taglish'].includes(code) ? code : 'en';
  document.documentElement.lang = language === 'en' ? 'en' : 'fil';
  walk(document.body);
}
