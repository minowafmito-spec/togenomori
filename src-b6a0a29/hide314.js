export const HIDE314 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('hide314') === '0'),
  at: 0.4, keep: 0.28, every: 0.12,
  shown: 1.6,
  speed: 2.6,
  mul: { deer: 2, wolf: 4, other: 2.5 },
  lost: { t: 0.5, d: 9 },
  tip: { deer: 60, wolf: 30 },
  say: ['背の高い草', 'C でかがむと、獣に見つかりにくい'],
};
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function createHide314(d) {
  const T = HIDE314; if (!T.on) return null;
  const S = { tall: 0, hidden: false, t: 0, shown: 0, look: 0, seen: null, word: '', wordT: 0, tip: false, hooked: null, lost: 0 };
  const hook = {
    mul(kind) { return S.hidden ? T.mul[kind] || T.mul.other : 1; },
    lost(near) { return S.hidden && S.t >= T.lost.t && near >= T.lost.d; },
    at() { return S.seen; },
    told(pack) { S.lost++; S.word = '狼は見失った。草の中を離れろ'; S.wordT = 4; d.log?.('hide314: the pack ' + pack + ' lost him'); },
  };
  function update(dt) {
    const h = d.hunter(); if (!h || !h.pos) return;
    const cr = d.critters(); if (cr && cr.hook314 && S.hooked !== cr) { cr.hook314(hook); S.hooked = cr; }
    S.look -= dt; S.shown = Math.max(0, S.shown - dt); S.wordT = Math.max(0, S.wordT - dt);
    if (S.look <= 0) { S.look = T.every; const was = S.tall; S.tall = fin(d.tall(h.pos.x, h.pos.z)); if (S.tall >= T.keep && (was < T.keep || !S.seen)) S.seen = [h.pos.x, h.pos.z]; if (S.tall < T.keep) S.seen = null; tip(h, cr); }
    if (h.state !== 'move' || fin(h.speed) > T.speed) S.shown = T.shown;
    const on = !!d.crouch() && S.shown <= 0 && h.state !== 'dead' && S.tall >= (S.hidden ? T.keep : T.at);
    if (on !== S.hidden) { S.hidden = on; S.t = 0; } else if (on) S.t += dt;
    d.label?.(S.wordT > 0 ? S.word : S.hidden ? '草に身を隠している' : '');
  }
  function tip(h, cr) {
    if (S.tip || S.tall < T.at || d.crouch() || !cr || !cr.list) return;
    for (const c of cr.list) { const r = T.tip[c.kind]; if (r && c.alive && !c.gone && Math.hypot(c.x - h.pos.x, c.z - h.pos.z) < r) { S.tip = true; d.toast?.(T.say[0], T.say[1], 5000); return; } }
  }
  const api = { update, hook, get hidden() { return S.hidden; }, get tall() { return S.tall; }, info: () => ({ ...S, hooked: !!S.hooked }) };
  if (typeof window !== 'undefined') window.__hide314 = api;
  return api;
}
