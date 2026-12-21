const BOAR221_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const BOAR221 = {
  on: !(BOAR221_Q && (BOAR221_Q.get('boar221') === '0' || BOAR221_Q.get('beast139') === '0')),
  file: 'beast221',
};
const MAT221_OFF = !!(BOAR221_Q && BOAR221_Q.get('mat221') === '0');
export const MAT221 = {
  on: BOAR221.on && !MAT221_OFF,
  face: {
    z: [0.84, 0.97],
    albedo: 0.85,
    normal: 0.85,
    sheen: 0.45,
    gain: 0.78,
    desat: 0.3,
    dbg: 0,
    wrinkle: { freq: [55, 120], warp: 0.9, dark: 0.62, width: [0.06, 0.26], bump: 0.003, lightK: 0.15, leatherCol: [0.085, 0.07, 0.06], leather: 0.45 },
    bristle: { across: 60, along: 10, keep: 0.42, w: 0.13, lean: 0.35, root: 0.45, tipCol: [0.16, 0.135, 0.11], tip: 0.55, bump: 0.0009, snout: 0.5 },
  },
  fold: { on: !(BOAR221_Q && BOAR221_Q.get('fold221') === '0'), q: 0.032, qf: 9, bend: 2.2, setK: 1.19, setF: 13, fine: [0.32, 0.22, 0.92], wVar: 0.45, seg: [0.38, 0.6], fade: 0.7 },
  ridge: {
    on: 1,
    raise: [0.85, 0.98],
    crownK: 0.5,
    col: [0.03, 0.022, 0.017],
    tip: [0.045, 0.034, 0.025],
    mix: 0.85,
    light: 0.3,
  },
  tusk: {
    persist: 0.03,
    minLen: 0.05,
  },
};
export const TUSK223 = {
  on: MAT221.on && !(BOAR221_Q && BOAR221_Q.get('tusk223') === '0'),
  n: 8,
  base: [0.3, 0.205, 0.115],
  mid: [0.6, 0.52, 0.38],
  tip: [0.74, 0.71, 0.63],
  baseT: [0.0, 0.45],
  tipT: [0.55, 0.95],
  rag: 0.1,
  ringF: 34,
  ring: 0.05,
  grain: 0.06,
  under: 0.18,
  warm: 0.35,
  wet: [0.26, 0.6],
  wetT: [0.02, 0.2],
  sheen: [0.2, 0.55],
  wetGlint: 0.5,
  polish: [0.86, 0.98],
  polishRough: 0.36,
  round: 0.7,
  flap: { behind: [0.004, 0.02], off: [2.0, 2.6], t: [0.3, 0.5], col: [0.2, 0.15, 0.095], rough: 0.62 },
  dbg: 0,
};
if (typeof window !== 'undefined') window.__tusk223 = TUSK223;
