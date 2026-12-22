export const flag378 = (search) => !/[?&]lite378=0\b/.test(search || '');
export function weakGpu378(name) {
  const s = typeof name === 'string' ? name : '';
  if (!s) return false;
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(s)) return true;
  if (/\b(mali|adreno|powervr|videocore)\b/i.test(s)) return true;
  return /intel/i.test(s) && !/\barc\b/i.test(s) && /\bu?hd graphics\b|\biris\b|\bxe\b|\bgma\b/i.test(s);
}
const OFF378 = Object.freeze({ on: false, why: '' });
export function lite378(search, q, gpu) {
  if (typeof search !== 'string' || !flag378(search)) return OFF378;
  let P;
  try { P = new URLSearchParams(search); } catch { return OFF378; }
  if (P.get('phone') === '0' || P.get('phone362') === '0') return OFF378;
  const url = P.get('q');
  if (url === 'lite') return { on: true, why: 'url' };
  if (url === 'low' || url === 'high') return OFF378;
  const panel = P.get('set338') !== '0';
  if (panel && q === 'lite') return { on: true, why: 'set' };
  if ((!panel || q === 'auto' || q === undefined || q === null) && weakGpu378(gpu)) return { on: true, why: 'gpu' };
  return OFF378;
}
export function makeSlow378({ ms = 40, win = 4, need = 3 } = {}) {
  let sum = 0, n = 0, hits = 0, done = false;
  return {
    get done() { return done; },
    get hits() { return hits; },
    sample(dt, active) {
      if (done || !active) return false;
      if (!(dt > 0) || dt > 1) { sum = 0; n = 0; return false; }
      sum += dt; n++;
      if (sum < win) return false;
      const avg = sum / n;
      sum = 0; n = 0;
      hits = avg * 1000 > ms ? hits + 1 : 0;
      if (hits < need) return false;
      done = true;
      return true;
    },
  };
}
export const TEXT378 = {
  auto: ['軽い描き方で始めた（画質: 最軽量）', 'この端末のグラフィックに合わせた。設定（O）→ 画面 → 画質 で変えられる'],
  slow: (level) => ['動きが重いようだ', `設定（O）→ 画面 → 画質 を${level === 'low' ? '「最軽量」' : '「低」か「最軽量」'}にして「保存して再読み込み」を押すと軽くなる`],
};
const S378 = typeof location !== 'undefined' && location && typeof location.search === 'string' ? location.search : null;
function stored378() { try { const s = JSON.parse(localStorage.getItem('toge-settings') || '{}'); return s && typeof s.q === 'string' ? s.q : 'auto'; } catch { return 'auto'; } }
function finger378() { try { return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; } catch { return false; } }
function gpu378() {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return '';
    const x = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String((x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return name;
  } catch { return ''; }
}
const q378 = S378 === null ? 'auto' : stored378();
const gpu0 = S378 === null || !flag378(S378) || finger378() ? '' : gpu378();
export const LITE378 = {
  ...lite378(S378, q378, gpu0),
  flag: S378 !== null && flag378(S378),
  gpu: gpu0, weak: weakGpu378(gpu0), q: q378,
  slow: { ms: 40, win: 4, need: 3, told: 2 },
};
