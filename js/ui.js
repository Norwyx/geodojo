// GeoDojo — helpers de DOM, iconos dibujados a mano, banderas, toast y confeti.

import { FLAG_SIZE } from '../data/flag-ratios.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, String(value));
  }
  for (const child of [].concat(children)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

const ICONS = {
  flag: '<path d="M6 21V3.5"/><path d="M6 4.6c2.6-1.4 5-1 7.4.4 2.3 1.3 4.4 1.7 6.6.9v7.2c-2.2.8-4.3.4-6.6-.9-2.4-1.4-4.8-1.8-7.4-.4Z"/>',
  countryFlag:
    '<path d="M4.5 21V3.5"/><path d="M4.5 4.6c2.4-1.3 4.6-.9 6.8.4 2.1 1.2 4 1.5 6 .8v6.6c-2 .7-3.9.4-6-.8-2.2-1.3-4.4-1.7-6.8-.4"/><circle cx="17.2" cy="17.2" r="3.6"/><path d="m19.8 19.8 2.2 2.2"/>',
  flagCapital:
    '<path d="M4.5 21V3.5"/><path d="M4.5 4.6c2.4-1.3 4.6-.9 6.8.4 2.1 1.2 4 1.5 6 .8v5.6c-2 .7-3.9.4-6-.8-2.2-1.3-4.4-1.7-6.8-.4"/><path d="M14 21v-5.2h5.5V21"/><path d="M13 21h7.5"/><path d="M16.8 15.8v-2.6l1-1 1 1v2.6"/>',
  mixed:
    '<path d="M3.5 7.5h3.1c4 0 5.9 9 9.9 9h3.4"/><path d="m17.4 14 2.5 2.5-2.5 2.5"/><path d="M3.5 16.5h3.1c1.4 0 2.6-1.4 3.6-3.2"/><path d="M14 8.6c.9-1.3 1.9-2.1 3.2-2.1h2.7"/><path d="m17.4 4 2.5 2.5-2.5 2.5"/>',
  capital:
    '<path d="M3.5 9.5 12 4l8.5 5.5"/><path d="M5.5 9.5h13"/><path d="M7.5 9.5v6.5M12 9.5v6.5M16.5 9.5v6.5"/><path d="M5 16h14"/><path d="M3.5 20h17"/><path d="M6 20v-2.5h12V20"/>',
  reverse:
    '<path d="M12 21s6.2-5.8 6.2-11.2a6.2 6.2 0 1 0-12.4 0C5.8 15.2 12 21 12 21Z"/><path d="M15 10.2H9.3"/><path d="m11.7 7.6-2.6 2.6 2.6 2.6"/>',
  continent:
    '<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2"/><path d="M12 3.4c2.8 2.5 4.1 5.4 4.1 8.6s-1.3 6.1-4.1 8.6c-2.8-2.5-4.1-5.4-4.1-8.6S9.2 5.9 12 3.4Z"/>',
  sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
  moon: '<path d="M20 14.3A8.2 8.2 0 0 1 9.7 4a8.3 8.3 0 1 0 10.3 10.3Z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 6.5"/>',
  cross: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  arrowRight: '<path d="M4 12h15"/><path d="m13.5 6.5 5.5 5.5-5.5 5.5"/>',
  arrowLeft: '<path d="M20 12H5"/><path d="m10.5 6.5-5.5 5.5 5.5 5.5"/>',
  flame:
    '<path d="M12 21c3.6 0 6-2.4 6-5.6 0-3.9-3.9-5-4.7-9.9-2.2 1.4-3.2 3.4-3.2 5.4 0 1.1.3 2 .8 2.7-1.5-.2-2.4-1.2-2.9-2.5-.7 1.2-1 2.6-1 3.9C7 18.4 8.9 21 12 21Z"/>',
  cup: '<path d="M5 8h11v6.2A5.8 5.8 0 0 1 10.2 20h-.4A5.8 5.8 0 0 1 4 14.2V8Z"/><path d="M16 9.5h1.6a3 3 0 0 1 0 6H16"/><path d="M7.5 3.5v2M11 3v2M14.5 3.5v2"/>',
  share:
    '<circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="6" r="2.3"/><circle cx="18" cy="18" r="2.3"/><path d="m8.2 10.9 7.6-3.8M8.2 13.1l7.6 3.8"/>',
  compass:
    '<circle cx="12" cy="12" r="8.7"/><path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5 5.5-2.1Z"/><path d="M12 2.3v1.2M12 20.5v1.2M2.3 12h1.2M20.5 12h1.2"/>',
  award:
    '<circle cx="12" cy="9" r="5.2"/><path d="m8.8 13.4-1.5 7 4.7-2.6 4.7 2.6-1.5-7"/><path d="m10.6 9 1.1 1.1 1.9-2.2"/>',
  calendar:
    '<rect x="4" y="6" width="16" height="14" rx="1"/><path d="M8 3.5v5M16 3.5v5M4 10h16"/>',
  book:
    '<path d="M4 4.5h5.2A2.8 2.8 0 0 1 12 7.3v13a3.3 3.3 0 0 0-3.3-3.3H4V4.5Z"/><path d="M20 4.5h-5.2A2.8 2.8 0 0 0 12 7.3v13a3.3 3.3 0 0 1 3.3-3.3H20V4.5Z"/>',
};

export function icon(name, className = 'icon') {
  const markup = ICONS[name] || ICONS.compass;
  const wrap = document.createElement('span');
  wrap.className = className;
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${markup}</svg>`;
  return wrap;
}

export function flagUrl(code, size = 'w320') {
  return `https://flagcdn.com/${size}/${code}.png`;
}

export function flagImg(code, { size = 'w320', className = 'flag', loading = 'lazy', srcset = false } = {}) {
  const [width, height] = FLAG_SIZE[code] || [320, 213];
  const props = {
    src: flagUrl(code, size),
    alt: '',
    'aria-hidden': 'true',
    class: className,
    width,
    height,
    decoding: 'async',
    loading,
  };
  if (srcset && size === 'w320') props.srcset = `${flagUrl(code, 'w640')} 2x`;
  return el('img', props);
}

export function flagMini(code) {
  return flagImg(code, { size: 'h40', className: 'flag-mini', loading: 'lazy' });
}

export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

let toastTimer = null;

export function toast(message) {
  const node = $('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => node.classList.remove('is-visible'), 2800);
}

export function confetti() {
  if (prefersReducedMotion()) return;
  const layer = $('#confetti');
  if (!layer) return;
  clear(layer);
  const colors = ['#e2231a', '#101010', '#0b7a4b', '#77776f', '#f2f0e9', '#ff8a80'];
  for (let i = 0; i < 70; i += 1) {
    const piece = el('span', { class: 'confetti-piece', 'aria-hidden': 'true' });
    const duration = 2.2 + Math.random() * 1.8;
    const delay = Math.random() * 0.7;
    piece.style.setProperty('--x', `${Math.random() * 100}vw`);
    piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 24}vw`);
    piece.style.setProperty('--dur', `${duration}s`);
    piece.style.setProperty('--delay', `${delay}s`);
    piece.style.setProperty('--spin', `${Math.random() * 900 - 450}deg`);
    piece.style.setProperty('--w', `${5 + Math.random() * 7}px`);
    piece.style.setProperty('--h', `${7 + Math.random() * 9}px`);
    piece.style.background = colors[i % colors.length];
    if (i % 5 === 0) piece.style.borderRadius = '50%';
    layer.append(piece);
  }
  window.setTimeout(() => clear(layer), 4600);
}

export function focusHeading(node) {
  if (!node) return;
  window.requestAnimationFrame(() => node.focus({ preventScroll: true }));
}

export function scrollTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function pct(correct, total) {
  return total ? Math.round((correct / total) * 100) : 0;
}
