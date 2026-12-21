import { keyTable338 } from './set338.js';
const keyOf338 = (code) => { const m = /^Key([A-Z])$/.exec(code); if (m) return m[1].toLowerCase(); if (code === 'Space') return ' '; if (/^Shift/.test(code)) return 'Shift'; return code; };
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export function createKeys338({ play, menu }) {
  const K = { play: {}, menu: {}, n: 0, down: new Map(), eaten: new Set(), capture: null, synth: false, sent: 0, swallowed: 0 };
  K.set = (keys) => { const t = keyTable338(keys); K.play = t.play; K.menu = t.menu; K.n = t.n; };
  function send(e, code) {
    const ev = new KeyboardEvent(e.type, { key: keyOf338(code), code, location: e.location, repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true, cancelable: true, composed: true });
    const to = e.target && typeof e.target.dispatchEvent === 'function' ? e.target : window;
    K.synth = true;
    try { to.dispatchEvent(ev); } finally { K.synth = false; }
    if (ev.defaultPrevented) e.preventDefault();
    K.sent++;
  }
  function onDown(e) {
    if (K.synth || e.t363) return;
    if (K.capture) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { const f = K.capture; K.capture = null; f(e.code, e); } return; }
    if (!K.n) return;
    let to;
    if (K.down.has(e.code)) to = K.down.get(e.code);
    else if (K.eaten.has(e.code)) to = '';
    else if (e.repeat) return;
    else if (play()) to = own(K.play, e.code) ? K.play[e.code] : undefined;
    else if (menu()) to = own(K.menu, e.code) ? K.menu[e.code] : undefined;
    if (to === undefined) return;
    e.stopImmediatePropagation();
    if (!to) { e.preventDefault(); K.eaten.add(e.code); K.swallowed++; return; }
    K.down.set(e.code, to);
    send(e, to);
  }
  function onUp(e) {
    if (K.synth || e.t363) return;
    if (K.eaten.has(e.code)) { K.eaten.delete(e.code); e.stopImmediatePropagation(); return; }
    if (!K.down.has(e.code)) return;
    const to = K.down.get(e.code);
    K.down.delete(e.code);
    e.stopImmediatePropagation();
    send(e, to);
  }
  if (typeof addEventListener !== 'undefined') {
    addEventListener('keydown', onDown, true);
    addEventListener('keyup', onUp, true);
    addEventListener('blur', () => { K.down.clear(); K.eaten.clear(); });
  }
  return K;
}
