const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
export const NIGHT279 = {
  on: flag('night279'),
  file: 'night279', beastFile: 'mujina279',
  bench: { off: [2.2, 2.2], r: 2.3, yaw: -0.5 },
  wait: { fade: 1.5 },
  torch: { burn: 240, low: 0.2, light: { color: 0xff8a3a, k: 3.2, dist: 11, decay: 1.6, flicker: 0.18 }, crackle: [0.35, 1.1] },
  lantern: { light: { color: 0xffb060, k: 2.4, dist: 13, decay: 1.5, flicker: 0.04 }, shut: 0.25 },
  sense: { torch: 24, open: 15, dark: 8, shut: 9, run: 1.6, runV: 4.8, crouch: 0.7, sneak: 1.8 },
  beast: {
    den: [-21, 47], roam: 13, hp: 260, r: 0.55, len: 1.2, walk: 0.9, trot: 2.4, rush: 5.2,
    dig: [3, 6], digEvery: [5, 9],
    warn: 0.9,
    lunge: { tell: 0.75, flinch: 0.3, at: [3.2, 8.5], dist: 6.2, t: 0.55, dmg: 16, rec: 1.3, hitR: 1.1 },
    claw: { tell: 0.55, at: 2.1, dmg: 11, rec: 0.7, hitR: 1.6 },
    burrow: { below: 0.5, under: 4.0, tell: 1.0, dmg: 20, rec: 1.6, hitR: 1.3 },
    torchFlinch: 5.5,
    give: 18,
    drops: { pelt: 1, claw: 2, sneakClaw: 3 },
  },
  eyes: { base: 0.35, lit: 2.2, flash: 5.0, color: 0xd8ff8a },
  amb: { cricket: [0.5, 1.4], owl: [14, 30] },
};
export const RECIPES279 = [
  { id: 'torch', name: '松明', note: '割った松の芯に脂の多い松の焚き付けと白樺の皮を束ね、猪の皮の脂を染ませて麻で縛る。灯せば四分ほど燃える。', need: { hide: 1 }, gives: { torch: 1 }, req: 'notorch' },
  { id: 'rewrap', name: '松明を巻き直す', note: '燃え残りの頭に新しい焚き付けを巻き足す。燃える時間が満ちる。', need: { hide: 1 }, gives: { fuel: 1 }, req: 'torch' },
  { id: 'lantern', name: '狢火の提灯', note: '大ムジナの掘り爪を脚に、夜毛皮を覆いに、蒼鉄の枠に角の窓。燃え尽きず、覆いを閉じれば足元だけを照らして忍べる。', need: { mujinaClaw279: 2, mujinaPelt279: 1, ore: 1 }, gives: { lantern: 1 }, req: 'nolantern' },
];
export function recipe279(id) { return RECIPES279.find((r) => r.id === id) || null; }
export const NIGHT279_ITEMS = {
  mujinaPelt279: { name: '大ムジナの夜毛皮', short: '夜毛皮', model: 'Hide', tint: 0x6a5c4c, scale: 1.0 },
  mujinaClaw279: { name: '大ムジナの掘り爪', short: '掘り爪', model: 'Tusk', tint: 0xd8cdb4, scale: 0.7 },
};
export const NIGHT279_IDS = Object.keys(NIGHT279_ITEMS);
export const NIGHT279_ICONS = {
  mujinaPelt279: '<svg viewBox="0 0 40 40"><path d="M5 23 Q7 11 20 11 Q33 11 35 22 Q32 31 20 30 Q8 32 5 23 Z" fill="#4a4036" stroke="#16120e" stroke-width="2"/><path d="M9 21 Q20 15 31 21" fill="none" stroke="#b8ad98" stroke-width="2.5"/><path d="M11 26 Q20 23 29 26" fill="none" stroke="#6e6252" stroke-width="1.4"/></svg>',
  mujinaClaw279: '<svg viewBox="0 0 40 40"><path d="M12 33 Q10 18 22 7 Q30 5 29 10 Q19 17 20 33 Z" fill="#ddd2b8" stroke="#3e3626" stroke-width="2"/><path d="M15 30 Q15 19 24 11" fill="none" stroke="#a89c80" stroke-width="1.3"/></svg>',
};
export function night279State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  const torch = s.torch ? 1 : 0, lantern = s.lantern ? 1 : 0;
  let use = s.use === 'lantern' && lantern ? 'lantern' : torch ? 'torch' : lantern ? 'lantern' : '';
  const fuel = torch ? Math.max(0, Math.min(1, fin(Number(s.fuel), 1))) : 0;
  return {
    night: s.night ? 1 : 0, torch, fuel: +fuel.toFixed(3), lit: (torch || lantern) && s.lit ? 1 : 0, lantern, use,
    kills: n(s.kills, 99999), sneaks: n(s.sneaks, 99999), nights: n(s.nights, 99999), made: n(s.made, 99999), seen: s.seen ? 1 : 0,
  };
}
export function cleanNight279(src) {
  if (!isObj(src)) return null;
  const s = night279State(src);
  if (!s.night && !s.torch && !s.lantern && !s.kills && !s.nights && !s.made && !s.seen) return null;
  return s;
}
export function canMake279(id, inv, st) {
  const r = recipe279(id), S = night279State(st);
  if (!r) return 'ない';
  if (r.req === 'notorch' && S.torch) return 'もう持っている';
  if (r.req === 'torch' && !S.torch) return '先に松明を';
  if (r.req === 'torch' && S.fuel >= 0.999) return 'まだ燃え残りが満ちている';
  if (r.req === 'nolantern' && S.lantern) return 'もう持っている';
  for (const [k, n] of Object.entries(r.need)) if (!(fin(isObj(inv) ? inv[k] : 0) >= n)) return '素材が足りない';
  return '';
}
export function make279(id, inv, st) {
  if (canMake279(id, inv, st)) return false;
  const r = recipe279(id);
  for (const [k, n] of Object.entries(r.need)) inv[k] = fin(inv[k]) - n;
  if (r.gives.torch) { st.torch = 1; st.fuel = 1; if (!st.use) st.use = 'torch'; }
  if (r.gives.fuel) st.fuel = 1;
  if (r.gives.lantern) { st.lantern = 1; st.use = 'lantern'; }
  st.made = fin(st.made) + 1;
  return true;
}
export function lightKind279(use, lit, fuel = 1) {
  if (use === 'torch') return lit && fuel > 0 ? 'torch' : 'dark';
  if (use === 'lantern') return lit ? 'open' : 'shut';
  return 'dark';
}
export function burn279(fuel, dt, lit, burn = NIGHT279.torch.burn) {
  if (!lit) return fuel;
  return Math.max(0, fin(fuel) - Math.max(0, fin(dt)) / Math.max(1, burn));
}
export function lightK279(kind, fuel = 1) {
  if (kind === 'torch') return 0.55 + 0.45 * Math.min(1, fin(fuel) / NIGHT279.torch.low);
  if (kind === 'open') return 1;
  if (kind === 'shut') return NIGHT279.lantern.shut;
  return 0;
}
export function senseDist279(kind, speed = 0, crouch = false) {
  const S = NIGHT279.sense;
  let r = S[kind] != null ? S[kind] : S.dark;
  if (speed > S.runV) r *= S.run;
  if (crouch) r *= S.crouch;
  return r;
}
export function pickAttack279(dist, hpK, burrowed) {
  const B = NIGHT279.beast;
  if (!burrowed && hpK < B.burrow.below && dist > 2.4) return 'burrow';
  if (dist <= B.claw.at) return 'claw';
  if (dist >= B.lunge.at[0] && dist <= B.lunge.at[1]) return 'lunge';
  return '';
}
export function flinch279(kind, dist, facingDot) {
  return kind === 'torch' && dist < NIGHT279.beast.torchFlinch && facingDot > 0.6;
}
export function cutMul279(noticed, opening) {
  if (!noticed) return NIGHT279.sense.sneak;
  return opening ? 1.25 : 1;
}
export function drops279(sneak) {
  const D = NIGHT279.beast.drops, out = [];
  for (let i = 0; i < D.pelt; i++) out.push('mujinaPelt279');
  for (let i = 0; i < (sneak ? D.sneakClaw : D.claw); i++) out.push('mujinaClaw279');
  return out;
}
export function eyeShine279(lightK, face, flash) {
  const E = NIGHT279.eyes;
  return E.base + E.lit * Math.max(0, fin(lightK)) * Math.max(0, Math.min(1, fin(face))) + E.flash * Math.max(0, Math.min(1, fin(flash)));
}
const clone = (o) => JSON.parse(JSON.stringify(o));
export function nightPreset279(dusk) {
  const p = clone(dusk || {});
  Object.assign(p, {
    label: '月夜',
    sunDir: [-14, 30, 18], sunDist: 44, shadowFar: 110, sun: 1.05, sunCamp: 0x9fb4e6, sunForest: 0x8aa2d8,
    hemi: 1.55, hemiForest: 1.25, hemiSky: 0x5a6e9e, hemiGround: 0x1e2230,
    fogCamp: 0x1e2838, fogForest: 0x18212e, fogFar: 0.8,
    exposure: 1.35, shafts: 0, ribbons: 0, fleck: 0, fire: 2.2,
    grade: { shade: [0.84, 0.95, 1.2], sun: [0.86, 0.95, 1.12], greenSat: 0.0 },
    sky: { zenith: [0.006, 0.012, 0.04], horizon: [0.05, 0.07, 0.11], sun: [0.9, 0.95, 1.05, 0.6], cloud: [0.02, 1], cloudCol: [0.32, 0.36, 0.46], over: [0.08, 0.1, 0.14, 0] },
    pool: [0.12, 0.16, 0.24, 0.6], wet: 0, sheen: [0.18, 0.22, 0.3], rain: 0, audio: [0, 0.05, 2.6],
    wind: [0.45, 0.25], breath75: 1,
    rain80: { k: 0, dark: 0, contrast: 0, cool: 0, mist: 0, veil: 0, thunder: 0, drip: 0 },
    dusk82: { k: 1, haze: 0.25, motes: 0, flies: 1, lean: 0, lift: 1, deepen: 0, dark: 1 },
    rim83: [0.9, 0.5, 0, 0.4],
    sky49: { zen: [0.004, 0.008, 0.026], hor: [0.035, 0.05, 0.085], band: [0.25, 0.3, 0.42, 0.1], sun: [0.92, 0.96, 1.0, 1],
      glow: [0.7, 0.6, 10, 0], cloud: [0.3, 0.95, 0.8, 0.4], cloudLit: [0.26, 0.29, 0.38], cloudShade: [0.035, 0.04, 0.06],
      over: [0.04, 0.05, 0.07, 0], gain: 0.6, haze: 0.05 },
    sky111: { cloud: [0.3, 0.96], cloudLit: [0.28, 0.31, 0.4], cloudShade: [0.035, 0.04, 0.06], dark: 0.2, cs: [0.14, 0.56, 2.6, 1.2] },
  });
  if (p.light142) p.light142 = clone(p.light142);
  return p;
}
export function benchLines279(S) {
  const s = night279State(S);
  if (!s.torch && !s.lantern) return '夜の森には、昼にいない獣が出る。松明を一本こしらえて、焚き火で夜を待て。灯せば足元は見えるが、獣にも見つかる。';
  if (!s.kills) return '大ムジナは森の西の斜面に巣穴を掘っている。目が二度光ってシャーと鳴いたら跳んでくる。横へかわせ。';
  return '掘り爪と夜毛皮があれば、燃え尽きない狢火の提灯を打ってやれる。覆いを閉じれば、闇のまま忍べる。';
}
