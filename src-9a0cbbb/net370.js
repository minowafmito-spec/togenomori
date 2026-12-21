import { ImageLoader } from 'three';
const QS = typeof location !== 'undefined' ? location.search : '';
export const NET370 = {
  on: !/[?&]net370=0\b/.test(QS),
  wait: [0.6, 1.6, 3.6],
  again: [408, 425, 429, 500, 502, 503, 504],
  gone: [401, 403, 404, 410],
  n: { asked: 0, again: 0, saved: 0, lost: 0 },
};
export function own370(url, origin = typeof location !== 'undefined' ? location.origin : '') {
  const u = String(url);
  if (/^(data|blob):/i.test(u)) return false;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith('//')) return true;
  return !!origin && (u === origin || u.startsWith(origin + '/'));
}
export function retrying370(fetch0, T = NET370, sleep = (s) => new Promise((r) => setTimeout(r, s * 1000)), own = own370) {
  return async function fetch370(input, init) {
    const req = input && typeof input === 'object' && typeof input.clone === 'function' && input.url !== undefined;
    const method = String((init && init.method) || (req && input.method) || 'GET').toUpperCase(), url = req ? input.url : String(input);
    if (!T.on || method !== 'GET' || !own(url)) return fetch0(input, init);
    const stopped = (e) => (e && e.name === 'AbortError') || !!(init && init.signal && init.signal.aborted) || !!(req && input.signal && input.signal.aborted);
    T.n.asked++;
    for (let k = 0; ; k++) {
      const last = k >= T.wait.length; let res = null, err = null;
      try { res = await fetch0(req ? input.clone() : input, init); } catch (e) { err = e; }
      if (err) { if (last || stopped(err)) { if (k || last) T.n.lost++; throw err; } }
      else if (last || !T.again.includes(res.status)) { if (k) { if (res.ok) T.n.saved++; else T.n.lost++; } return res; }
      T.n.again++;
      await sleep(T.wait[k]);
    }
  };
}
export async function worth370(url, fetch0, T = NET370) {
  try { const r = await fetch0(url, { method: 'HEAD', cache: 'no-store' }); return !T.gone.includes(r.status); } catch (e) { return true; }
}
if (NET370.on && typeof window !== 'undefined' && typeof window.fetch === 'function' && !window.__net370) {
  const T = NET370, fetch0 = window.fetch.bind(window);
  window.__net370 = T;
  window.fetch = retrying370(fetch0);
  const load0 = ImageLoader.prototype.load;
  ImageLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    const full = (this.path !== undefined && this.path !== '' ? this.path : '') + url;
    if (!own370(full)) return load0.call(this, url, onLoad, onProgress, onError);
    const self = this; let k = 0; T.n.asked++;
    const ok = (img) => { if (k) T.n.saved++; if (onLoad) onLoad(img); };
    const bad = (e) => {
      if (k >= T.wait.length) { T.n.lost++; if (onError) onError(e); return; }
      worth370(full, fetch0).then((yes) => {
        if (!yes) { if (onError) onError(e); return; }
        T.n.again++; setTimeout(() => load0.call(self, url, ok, onProgress, bad), T.wait[k++] * 1000);
      });
    };
    return load0.call(this, url, ok, onProgress, bad);
  };
}
