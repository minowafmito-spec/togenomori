export const flag338 = (search) => !/[?&]set338=0\b/.test(search || '');
export const SET338 = { on: flag338(typeof location !== 'undefined' ? location.search : '') };
export const DEF338 = {
  look: 'lock', sensX: 100, sensY: 100, touchX: 100, touchY: 100, invX: 0, invY: 0, keyTurn: 100,
  dist: 'mid', wheel: 1, camH: 'mid', shoulder: 'center', fov: 55, lockMode: 'toggle', shake: 'full',
  q: 'auto', bright: 100, fps: 0,
  volMusic: 100, volSfx: 100, volAmb: 100, volVoice: 100,
  hudHint: 1, hudObj: 1, hudTrk: 1, hudTide: 1, hudNum: 1, text: 'm',
  runMode: 'hold', crouchMode: 'toggle', diveMode: 'hold',
  dmg: 1, lockRange: 1, lockAim: 1,
  deal: 1, dodgeW: 'std', aimK: 'std', stK: 1, view: 'std',
  v345: 1,
  keys: {},
};
export const OPT338 = {
  look: [['lock', 'マウスで視点（クリックでカーソルを隠す）'], ['drag', '右ドラッグで視点（カーソルは常に表示）']],
  dist: [['near', '近い'], ['mid', '普通'], ['far', '遠い']],
  camH: [['low', '低い'], ['mid', '普通'], ['high', '高い']],
  shoulder: [['center', '中央'], ['right', '右肩越し'], ['left', '左肩越し']],
  lockMode: [['toggle', '押して切り替え'], ['hold', '押している間だけ']],
  shake: [['full', '標準'], ['soft', '弱い'], ['off', 'なし']],
  q: [['auto', '自動'], ['high', '高'], ['mid', '中'], ['low', '低'], ['lite', '最軽量']],
  text: [['m', '標準'], ['l', '大きい'], ['xl', '特大']],
  runMode: [['hold', '押している間'], ['toggle', '押して切り替え']],
  crouchMode: [['toggle', '押して切り替え'], ['hold', '押している間']],
  diveMode: [['hold', '押している間'], ['toggle', '押して切り替え']],
  dmg: [[0, 'なし（よろけるだけ）'], [0.25, '×0.25'], [0.5, '×0.5（やさしい）'], [0.75, '×0.75'], [1, '×1（標準）'], [1.5, '×1.5（きびしい）'], [2, '×2（とてもきびしい）']],
  deal: [[0.75, '×0.75（きびしい）'], [1, '×1（標準）'], [1.25, '×1.25'], [1.5, '×1.5（やさしい）'], [2, '×2（とてもやさしい）']],
  dodgeW: [['std', '標準'], ['long', '長い'], ['full', '転がっている間ずっと']],
  aimK: [['strong', '強い（まわりの獲物へ、踏み込みも伸びる）'], ['std', '標準（前にいる獲物へ）'], ['off', 'なし（向いている方へ）']],
  stK: [[1, '標準'], [0.5, '半分'], [0, '減らない']],
  view: [['near', '近い（霧が濃い・軽い）'], ['std', '標準'], ['far', '遠い（霧が薄い）']],
  lockRange: [[1, '標準'], [1.5, '遠くまで（×1.5）']],
};
export const RANGE338 = {
  sensX: [20, 300, 10], sensY: [20, 300, 10], touchX: [20, 300, 10], touchY: [20, 300, 10], keyTurn: [40, 250, 10],
  fov: [45, 80, 1], bright: [70, 140, 5], volMusic: [0, 100, 1], volSfx: [0, 100, 1], volAmb: [0, 100, 1], volVoice: [0, 100, 1],
};
export const BOOL338 = ['invX', 'invY', 'wheel', 'fps', 'hudHint', 'hudObj', 'hudTrk', 'hudTide', 'hudNum', 'lockAim'];
export function norm338(s) {
  const o = { ...(s && typeof s === 'object' ? s : {}) };
  if (o.v345 !== 1) { o.v345 = 1; o.lockAim = DEF338.lockAim; }
  for (const k of Object.keys(OPT338)) { const hit = OPT338[k].find(([v]) => String(v) === String(o[k])); o[k] = hit ? hit[0] : DEF338[k]; }
  for (const k of Object.keys(RANGE338)) {
    const [lo, hi] = RANGE338[k], v = Number(o[k]);
    o[k] = o[k] === null || o[k] === undefined || o[k] === '' || typeof o[k] === 'boolean' || !Number.isFinite(v) ? DEF338[k] : Math.max(lo, Math.min(hi, Math.round(v)));
  }
  for (const k of BOOL338) o[k] = o[k] === undefined || o[k] === null ? DEF338[k] : (o[k] === true || o[k] === 1 || o[k] === '1' ? 1 : 0);
  o.keys = overrides338(o.keys);
  return o;
}
export const CAM338 = {
  lockK: 0.5, spike: 160, dist: { near: 4.5, mid: 6, far: 8 }, camH: { low: -0.25, mid: 0, high: 0.35 },
  shoulder: { center: 0, right: 0.55, left: -0.55 }, shake: { full: 1, soft: 0.4, off: 0 }, lockAcc: 48, lockLeak: 0.08,
};
export function look338(dx, sens, inv, held) {
  if (!Number.isFinite(dx)) return 0;
  const d = held ? Math.max(-CAM338.spike, Math.min(CAM338.spike, dx)) * CAM338.lockK : dx;
  const s = Number.isFinite(sens) ? sens / 100 : 1;
  return d * s * (inv ? -1 : 1);
}
export function holdLock338(S, mx, now) {
  const dt = now - S.t;
  S.acc = Number.isFinite(dt) && dt >= 0 && Number.isFinite(S.acc) ? Math.max(0, S.acc - dt * CAM338.lockLeak) : 0;
  S.t = now; S.acc = Math.min(CAM338.lockAcc, S.acc + Math.abs(Number.isFinite(mx) ? mx : 0));
  return S.acc < CAM338.lockAcc;
}
export function hurt338(d, k) {
  if (!(d > 0) || !(k >= 0) || k === 1) return d;
  if (k === 0) return 0;
  return Number.isInteger(d) ? Math.max(1, Math.round(d * k)) : d * k;
}
export function float338(text, cls, hudNum, real) {
  const s = String(text);
  if (!hudNum && /^-?\d+$/.test(s)) return null;
  if (cls === 'ouch' && Number.isFinite(real) && /^-\d+$/.test(s)) { const n = Math.max(0, Math.round(real)); return n ? '-' + n : null; }
  if (cls === 'ouch' && s === '-0') return null;
  return text;
}
export const ACT338 = [
  { id: 'attack', def: 'KeyJ', label: '攻撃', note: '左クリックでも' },
  { id: 'dodge', def: 'Space', label: '回避', note: '泳ぎ中は浮く・登る途中は手を離す' },
  { id: 'jump', def: 'KeyR', label: 'ジャンプ・登る' },
  { id: 'use', def: 'KeyF', label: '話す・拾う・調べる', note: '乗る・休む' },
  { id: 'run', def: 'ShiftLeft', alias: ['ShiftRight'], label: '走る', note: '騎乗中は駆け足' },
  { id: 'crouch', def: 'KeyC', label: 'かがむ', note: '泳ぎ中はもぐる・騎乗中は常歩／速歩' },
  { id: 'lock', def: 'Tab', label: 'ロックオン', note: '中クリックでも' },
  { id: 'map', def: 'KeyM', label: '地図' },
  { id: 'inv', def: 'KeyI', label: '持ち物' },
  { id: 'camL', def: 'KeyQ', label: 'カメラを左へ回す', note: '← でも' },
  { id: 'camR', def: 'KeyE', label: 'カメラを右へ回す', note: '→ でも' },
];
export const RESERVED338 = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyH', 'KeyO', 'KeyG', 'KeyX', 'KeyB', 'KeyT', 'KeyY', 'KeyU', 'KeyK', 'KeyL', 'KeyN', 'KeyV'];
const OK338 = /^(Key[A-Z]|Digit\d|Numpad\d|Space|Tab|ShiftLeft|ShiftRight|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|IntlRo|IntlYen|Insert|Delete|Home|End|PageUp|PageDown|Backspace)$/;
export const canBind338 = (code) => typeof code === 'string' && OK338.test(code) && !RESERVED338.includes(code);
const NAME338 = { Space: 'Space', Tab: 'Tab', ShiftLeft: 'Shift', ShiftRight: '右Shift', Insert: 'Insert', Delete: 'Delete', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', Backspace: 'Backspace' };
const PUNCT338 = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', IntlRo: 'ろ', IntlYen: '¥' };
export function keyLabel338(code, layout) {
  if (typeof code !== 'string' || !code) return '';
  let m = /^Key([A-Z])$/.exec(code); if (m) return m[1];
  m = /^Digit(\d)$/.exec(code); if (m) return m[1];
  m = /^Numpad(\d)$/.exec(code); if (m) return 'テンキー' + m[1];
  if (NAME338[code]) return NAME338[code];
  if (PUNCT338[code]) { const k = layout && typeof layout.get === 'function' ? layout.get(code) : null; return typeof k === 'string' && k.length === 1 ? k : PUNCT338[code]; }
  return code;
}
export function fullBinds338(keys) {
  const b = {};
  for (const A of ACT338) b[A.id] = A.def;
  if (keys && typeof keys === 'object') for (const A of ACT338) { const c = keys[A.id]; if (c !== undefined && canBind338(c)) b[A.id] = c; }
  const seen = new Set();
  for (const A of ACT338) { if (seen.has(b[A.id])) return fullBinds338(null); seen.add(b[A.id]); }
  return b;
}
export function overrides338(keys) { const b = fullBinds338(keys), o = {}; for (const A of ACT338) if (b[A.id] !== A.def) o[A.id] = b[A.id]; return o; }
export function bindKey338(keys, id, code) {
  if (!ACT338.some((a) => a.id === id) || !canBind338(code)) return null;
  const b = fullBinds338(keys), was = b[id];
  for (const O of ACT338) if (O.id !== id && b[O.id] === code) b[O.id] = was;
  b[id] = code;
  return overrides338(b);
}
export function keyTable338(keys) {
  const b = fullBinds338(keys), play = {}, menu = {};
  for (const A of ACT338) {
    if (b[A.id] === A.def) continue;
    play[b[A.id]] = A.def;
    if (A.id === 'inv' || A.id === 'map') menu[b[A.id]] = A.def;
  }
  for (const A of ACT338) {
    if (b[A.id] === A.def) continue;
    for (const c of [A.def].concat(A.alias || [])) if (!Object.prototype.hasOwnProperty.call(play, c)) play[c] = '';
  }
  return { play, menu, n: Object.keys(play).length };
}
export function labelMap338(keys, layout) {
  const b = fullBinds338(keys), m = {};
  for (const A of ACT338) if (b[A.id] !== A.def) m[keyLabel338(A.def)] = keyLabel338(b[A.id], layout);
  return m;
}
const RX338 = /(^|[^A-Za-z0-9])(Space|Shift|Tab|[JRFCMIQE])(?![A-Za-z0-9])/g;
export function relabel338(text, map) {
  if (typeof text !== 'string' || !text || !map) return text;
  let any = false;
  for (const k in map) { any = true; break; }
  if (!any) return text;
  return text.replace(RX338, (all, pre, tok) => (Object.prototype.hasOwnProperty.call(map, tok) ? pre + map[tok] : all));
}
export const K341 = { map: {}, n: 0, v: 0 };
export function setKeys341(keys, layout) { const m = labelMap338(keys, layout); K341.map = m; K341.n = Object.keys(m).length; K341.v++; return K341.n; }
const TAG341 = /<kbd\b[^>]*>[^<]*<\/kbd>|<[^>]*>/g;
export function keys341(text, map = K341.map) {
  if (typeof text !== 'string' || !text || !map || (map === K341.map && !K341.n)) return text;
  if (text.indexOf('<') < 0) return relabel338(text, map);
  let out = '', at = 0;
  TAG341.lastIndex = 0;
  for (let m = TAG341.exec(text); m; m = TAG341.exec(text)) { out += relabel338(text.slice(at, m.index), map) + m[0]; at = TAG341.lastIndex; }
  return out + relabel338(text.slice(at), map);
}
