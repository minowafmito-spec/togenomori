const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const URA332 = {
  on: !(Q && Q.get('ura332') === '0'),
  belt: 15,
  show: [-46, -42],
  tagR: 30, tagY: 2.15,
  bright: 6,
  tideEvery: 0.5,
  mark: { dz: 14 },
};
export const PEOPLE332 = [
  { id: 'ama332', node: 'Gatherer', name: '海女の汐', pos: [-112.2, -41], face: [-231.5, -47], tint: [0.82, 0.84, 0.86], tone: [0.8, 0.79, 0.8], rough: 0.62, scale: 1, isogi: true,
    text: '浦で潜って暮らす海女。沖の底に沈んだ門のことを知っている。' },
  { id: 'iso332', node: 'Angler', name: '漁師の磯吉', pos: [-123, 100], face: [-150, 94], tint: [0.8, 0.86, 0.94], tone: [0.93, 0.88, 0.82], rough: 0, scale: 1.07,
    text: '鵜の岬の下の岩場で竿を出している若い漁師。浦の魚に詳しい。' },
  { id: 'mi332', node: 'Elder', name: '岬の見張り', pos: [-163, 124.5], face: [-165, 10], tint: [0.86, 0.84, 0.82], tone: [0.92, 0.93, 0.96], rough: 0, scale: 1,
    text: '鵜の岬の上から潮を見張っている老人。干潟の主のことを知っている。' },
];
export const personById332 = (id) => PEOPLE332.find((p) => p.id === id) || null;
export const REQ332 = [
  { id: 'pearl', who: 'ama332', need: 'dive', kind: 'pearl', n: 3, title: '真珠を三つ', label: '真珠', short: '真珠を三つ見つける',
    goal: '浦の海の底で真珠を三つ見つける（拾ってある分も数える。深い所で C を押しているあいだ潜り、Space で上がる）',
    key: 'belt', reward: '海女の帯（潜っているあいだの息 +15秒）', ready: '真珠が三つそろった' },
  { id: 'kurodai', who: 'iso332', need: 'fish', kind: 'fish', fish: 'kurodai', n: 2, title: '黒鯛を二尾', label: 'クロダイ', short: 'クロダイを二尾あげる',
    goal: 'クロダイを二尾、釣るか潜って突く（引き受けてから）',
    items: { crabShell: 3, ore: 2 }, reward: '沢蟹の甲殻×3・蒼鉄鉱×2', ready: 'クロダイを二尾あげた' },
  { id: 'fish3', who: 'iso332', need: 'fish', kind: 'fish', fish: '', n: 3, repeat: true, after: 'kurodai', title: '魚を三尾', label: '魚', short: '魚を三尾あげる',
    goal: '魚を三尾、釣るか潜って突く（どこの魚でもいい）',
    items: { crabShell: 1, ore: 1 }, reward: '沢蟹の甲殻×1・蒼鉄鉱×1', ready: '魚を三尾あげた' },
  { id: 'crab', who: 'mi332', need: 'crab', kind: 'kill', kill: 'crab331', n: 1, title: '干潟の主を討て', label: '大潮招き', short: '引き潮の干潟で大潮招きを討つ',
    goal: '引き潮のあいだ砂州の付け根の干潟に出てくる大潮招きを討つ',
    key: 'shell', reward: '潮読みの貝（浦にいるあいだ潮の満ち引きと干潟の主の出る時がわかる）', ready: '干潟の主を討った' },
  { id: 'crab2', who: 'mi332', need: 'crab', kind: 'kill', kill: 'crab331', n: 1, repeat: true, after: 'crab', title: '大潮招きをもう一度', label: '大潮招き', short: '大潮招きをもう一度討つ',
    goal: '大潮招きをもう一度討つ',
    items: { shiomaneShell: 1, shiomaneClaw: 1 }, reward: '大潮招きの甲羅×1・大潮招きの大鋏×1', ready: '大潮招きを討った' },
];
export const reqById332 = (id) => REQ332.find((r) => r.id === id) || null;
export const KEYS332 = {
  belt: { name: '海女の帯', from: 'pearl', text: '汐が締めていた白い帯。締めて潜ると息が長く続く（潜っているあいだの息 +15秒）。' },
  shell: { name: '潮読みの貝', from: 'crab', text: '耳に当てると潮の音がする巻貝。浦にいるあいだ、潮の満ち引きと干潟の主の出る時がわかる。' },
};
export const fresh332 = () => ({ met: [], take: {}, done: [], rep: {} });
export function cleanUra332(src) {
  if (!isObj(src)) return null;
  const out = fresh332();
  if (Array.isArray(src.met)) for (const id of src.met) if (personById332(id) && !out.met.includes(id)) out.met.push(id);
  if (Array.isArray(src.done)) for (const id of src.done) { const r = typeof id === 'string' ? reqById332(id) : null; if (r && !r.repeat && !out.done.includes(id)) out.done.push(id); }
  if (isObj(src.take)) for (const r of REQ332) {
    if (!Object.hasOwn(src.take, r.id) || (!r.repeat && out.done.includes(r.id)) || (r.after && !out.done.includes(r.after))) continue;
    if (REQ332.some((q) => q.who === r.who && Object.hasOwn(out.take, q.id))) continue;
    const v = Math.floor(Number(src.take[r.id]));
    out.take[r.id] = Number.isFinite(v) ? Math.max(0, Math.min(r.n, v)) : 0;
  }
  if (isObj(src.rep)) for (const r of REQ332) {
    if (!r.repeat || !Object.hasOwn(src.rep, r.id)) continue;
    const v = Math.floor(Number(src.rep[r.id]));
    if (Number.isFinite(v) && v > 0) out.rep[r.id] = Math.min(9999, v);
  }
  return out.met.length || out.done.length || Object.keys(out.take).length || Object.keys(out.rep).length ? out : null;
}
export function takenOf332(s, who) {
  if (!s) return null;
  for (const r of REQ332) if (r.who === who && Object.hasOwn(s.take, r.id)) return r;
  return null;
}
export function offerFor332(s, who, on = null) {
  if (!s || takenOf332(s, who)) return null;
  for (const r of REQ332) {
    if (r.who !== who || (on && !on(r.need))) continue;
    if (r.repeat ? s.done.includes(r.after) : !s.done.includes(r.id)) return r;
  }
  return null;
}
export function progress332(s, r, pearls = 0) {
  if (!s || !r || !Object.hasOwn(s.take, r.id)) return { have: 0, need: r ? r.n : 0, ready: false };
  const have = Math.min(r.n, Math.max(0, Math.floor(r.kind === 'pearl' ? fin(pearls) : fin(s.take[r.id]))));
  return { have, need: r.n, ready: have >= r.n };
}
export function accept332(s, id, on = null) {
  const r = reqById332(id);
  if (!s || !r) return { ok: false, why: 'unknown' };
  if (offerFor332(s, r.who, on) !== r) return { ok: false, why: on && !on(r.need) ? 'off' : 'not offered' };
  s.take[r.id] = 0;
  if (!s.met.includes(r.who)) s.met.push(r.who);
  return { ok: true, why: '' };
}
export function count332(s, ev) {
  const out = [];
  if (!s || !ev) return out;
  for (const r of REQ332) {
    if (!Object.hasOwn(s.take, r.id)) continue;
    const hit = r.kind === 'fish' ? typeof ev.fish === 'string' && !!ev.fish && (!r.fish || r.fish === ev.fish) : r.kind === 'kill' ? ev.kill === r.kill : false;
    if (hit && s.take[r.id] < r.n) { s.take[r.id]++; out.push(r.id); }
  }
  return out;
}
export function turnIn332(s, inv, id, pearls = 0) {
  const r = reqById332(id);
  if (!s || !r || !progress332(s, r, pearls).ready) return { ok: false, items: [], key: '' };
  delete s.take[r.id];
  if (r.repeat) s.rep[r.id] = Math.min(9999, (s.rep[r.id] | 0) + 1);
  else if (!s.done.includes(r.id)) s.done.push(r.id);
  const items = [];
  if (r.items && inv) for (const [it, n] of Object.entries(r.items)) { inv[it] = fin(inv[it]) + n; items.push([it, n]); }
  return { ok: true, items, key: r.key || '' };
}
export const hasKey332 = (s, key) => !!s && Object.hasOwn(KEYS332, key) && s.done.includes(KEYS332[key].from);
export const breath332 = (s) => (hasKey332(s, 'belt') ? URA332.belt : 0);
export function done332(s) {
  if (!s) return 0;
  let n = s.done.length;
  for (const k in s.rep) n += s.rep[k] | 0;
  return n;
}
export function tideRead332(t, w, P, out = {}) {
  const tt = P > 0 ? ((fin(t) % P) + P) % P : 0;
  out.ebb = tt < P / 4 || tt >= P * 0.75;
  if (!w || !(w.len > 0) || !(P > 0)) { out.open = false; out.left = 0; out.wait = NaN; return out; }
  if (w.len >= P) { out.open = true; out.left = P; out.wait = 0; return out; }
  const into = ((tt - w.from) % P + P) % P;
  out.open = into < w.len;
  out.left = out.open ? w.len - into : 0;
  out.wait = out.open ? 0 : P - into;
  return out;
}
const KAN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'];
export const mins332 = (s) => (!(s >= 60) ? '一分足らず' : `約${Math.round(s / 60)}分`);
export const minKey332 = (s) => (!(s >= 0) ? 999 : s < 60 ? 0 : Math.round(s / 60));
export function tideText332(r, lord = true) {
  const w = r.ebb ? '引き潮' : '満ち潮';
  if (r.open) return `${w}　${lord ? '干潟の主が出ている' : '干潟が出ている'}　あと${mins332(r.left)}`;
  return Number.isFinite(r.wait) ? `${w}　干潟が出るまで${mins332(r.wait)}` : w;
}
export function tideShort332(r, lord = true) {
  const w = r.ebb ? '引き' : '満ち';
  if (r.open) return `潮　${w}・${lord ? '主が出ている' : '干潟が出ている'}`;
  return Number.isFinite(r.wait) ? `潮　${w}・干潟まで${mins332(r.wait)}` : `潮　${w}`;
}
const said332 = (s) => KAN[Math.max(1, Math.min(11, Math.round(s / 60)))];
export function tideSay332(r, lord = true) {
  const now = r.open ? (lord ? '今は干潟の主が出ておる。' : '今は干潟が出ておる。') : `今は${r.ebb ? '引き' : '満ち'}潮じゃ。`;
  if (r.open) return now + (r.left >= 60 ? `潮が満ちて${lord ? '潜る' : '沈む'}まで、あと${said332(r.left)}分ほどじゃ。` : `じゃが、もうじき潮が満ちて${lord ? '潜るぞ' : '沈むぞ'}。`);
  if (!Number.isFinite(r.wait)) return now;
  return now + (r.wait >= 60 ? `干潟が出るまで、あと${said332(r.wait)}分ほどかのう。` : '干潟はもうじき出るぞ。');
}
const hint = (L, c) => L[(fin(c.i) | 0) % L.length];
export const LINES332 = {
  ama332: {
    intro: (c) => ['おや、森の土手を越えてきたのかい。あたしは汐。この浦で潜って暮らしてる海女だよ。',
      'ほら、沖のあのあたり。海の底に、赤い布の門が沈んでるんだ。昔は浜に社があってね、その門さ。',
      c.pearls >= 3 ? '……その袋、ちらっと光ったね。もう真珠を拾ってるんじゃないかい。' : '底の砂の上で、ときどき何かがきらっと光る。真珠だよ。拾うたびに、不思議と息が長く続くようになる。'],
    again: () => ['真珠の話、考えてくれたかい。'],
    ask: { pearl: 'ひとつ頼まれてくれないかい。真珠を三つ見せてくれたら、あたしの帯を譲ってあげる。' },
    wait: { pearl: (h, n, c) => [h ? `真珠は今${KAN[h]}つだね。あと${KAN[n - h]}つ。` : 'まだ一つも見つけてないね。焦らなくていいよ。', hint([
      '沈んだ門をくぐった奥に、小さな社がある。その前でいつも何か光ってたよ。',
      '砂州の沖の深み、魚の群れが銀色にひるがえるあたりも探してごらん。',
      '岬の上の青井戸は、底で海とつながってる。あの底でも光るものを見たって話さ。',
      '潜るのは足のつかない深い所からだよ。息が苦しくなったら、迷わず上がるんだ。'], c)] },
    report: { pearl: ['三つともそろったね。よく潜ったもんだ。', '約束の帯だよ。これを締めて潜ると、息がずっと長く続く。大事にしておくれ。'] },
    done: (c) => (c.pearls >= c.pearlsAll ? '浦の真珠を全部見つけたって？ あたしの若い頃だって、そこまではできなかったよ。' : '帯の具合はどうだい。浦の底には、まだ真珠が眠ってるはずだよ。'),
    plain: () => ['おや、森の土手を越えてきたのかい。あたしは汐。この浦で潜って暮らしてる海女だよ。', '沖は見た目よりずっと深い。島へ渡るなら、砂州が出ているうちにしな。'],
  },
  iso332: {
    intro: () => ['や、狩人さんか。おれは磯吉。この岬の下の岩場で竿を出してる。',
      '浦のクロダイは用心深くてさ。島のまわりや、沈んだ門のあたりの深みにいるんだ。',
      '潜って突く手もあるよ。そっと寄れば逃げない。慌てて泳ぐと、すぐ岩の陰に隠れちまう。'],
    again: () => ['クロダイの話、どうだい。'],
    ask: { kurodai: 'クロダイを二尾、釣るか突くかしてくれないか。礼に、網にかかった蟹の殻と、沖の岩場で拾った蒼い石をやるよ。',
      fish3: 'どこの魚でもいい、三尾あげてくれたら、また蟹の殻と蒼い石を分けるよ。' },
    repeat: () => ['また頼んでもいいかい。'],
    wait: {
      kurodai: (h, n, c) => [`クロダイはあと${KAN[n - h]}尾だね。`, hint([
        '突くなら沈んだ門のあたりだ。黒っぽい大きいのが、門の柱のそばをうろうろしてる。',
        '竿なら浜から沖へ投げればいい。強く引かれたら、無理をせずに手をゆるめるんだ。',
        '島の裏手の深みにもいるよ。砂州が出てるうちに渡っておくといい。'], c)],
      fish3: (h, n, c) => [`あと${KAN[n - h]}尾だね。`, hint(['日が傾くとメバルが浮いてくる。夕暮れはよく食うよ。', '魚の群れのそばで潜ると、大きいのが混じってることがある。'], c)],
    },
    report: { kurodai: ['おお、二尾ともあげたのか。浦のクロダイを狙ってあげられるなら、もう一人前だよ。', '約束の礼だ。網にかかった沢蟹の殻と、沖の岩場で拾った蒼い石。鍛冶に使えるんだろう？'],
      fish3: ['いい腕だね。礼はいつものやつだよ。'] },
    done: () => '潮が動いてるうちが釣り時さ。止まると、魚も口を使わない。',
    plain: () => ['や、狩人さんか。おれは磯吉。この岬の下の岩場で竿を出してる。', '潮が動いてるうちが釣り時さ。止まると、魚も口を使わない。'],
  },
  mi332: {
    intro: (c) => ['ここからは浦がよう見える。わしはもう四十年、この岬で潮を見張っておる。',
      '潮は十一分ほどで満ちては引く。引けば沖の島まで砂州が乾いて、歩いて渡れるようになる。',
      c.kills > 0 ? '砂州の付け根の干潟の主……お前さん、一度は仕留めたそうじゃな。じゃが潮が引けば、あれはまた砂から出てくる。' : 'じゃが引き潮の干潟には気をつけろ。砂州の付け根の砂の下に、小屋ほどもある蟹が潜っておる。'],
    again: () => ['干潟の主のこと、考えてくれたか。'],
    ask: { crab: '干潟の主、大潮招きを討ってくれんか。あれがおるうちは、浜の者が貝も掘れんのじゃ。',
      crab2: 'もう一度討ってくれたら、浜の者から預かった甲羅と大鋏を渡そう。籠手を打つには、大鋏が二つ要るからのう。' },
    repeat: (c) => (c.tide ? [c.tide, 'あれは潮が引くたび、また砂から出てくる。'] : ['あれは潮が引くたび、また砂から出てくる。']),
    wait: {
      crab: (h, n, c) => [c.tide || '引き潮になれば、砂州の付け根に出てくる。', hint([
        '正面の甲羅と、構えた大鋏は刃を弾く。横か後ろへ回れ。',
        '大鋏を振り上げたら、叩きつけてくる。砂に刺さった大鋏は、しばらく抜けん。そこを斬れ。',
        '満ち潮で砂に潜っても、受けた傷は抱えたままじゃ。次の引き潮で続きをやればええ。'], c)],
      crab2: (h, n, c) => [c.tide || '引き潮になれば、砂州の付け根に出てくる。', '横走りのあとは脚を滑らせる。そこへ溜めた一太刀を入れれば裏返るぞ。'],
    },
    report: { crab: ['……見ておったぞ。あの大鋏を、よう凌いだものじゃ。', 'これを持っていけ。潮読みの貝じゃ。耳に当てれば、潮の満ち引きが手に取るようにわかる。'],
      crab2: ['また討ったか。約束の甲羅と大鋏じゃ、持っていけ。'] },
    done: (c) => c.tide || '貝の音を聞いてみい。潮が引くのがわかるじゃろう。',
    plain: (c) => ['ここからは浦がよう見える。わしはもう四十年、この岬で潮を見張っておる。', '潮は十一分ほどで満ちては引く。引けば沖の島まで砂州が乾いて、歩いて渡れるようになる。'].concat(c.tide ? [c.tide] : []),
  },
};
export function talk332(s, who, c = {}, on = null) {
  const L = LINES332[who];
  if (!L) return { mode: 'plain', lines: [], r: null };
  const met = !!s && s.met.includes(who);
  const t = takenOf332(s, who);
  if (t) {
    const p = progress332(s, t, c.pearls);
    if (p.ready) return { mode: 'report', lines: L.report[t.id].slice(), r: t };
    return { mode: 'wait', lines: L.wait[t.id](p.have, p.need, c), r: t };
  }
  const o = offerFor332(s, who, on);
  if (o) return { mode: 'offer', lines: (o.repeat ? (L.repeat ? L.repeat(c) : []) : met ? L.again(c) : L.intro(c)).concat([L.ask[o.id]]), r: o };
  if (s && s.done.some((id) => { const r = reqById332(id); return !!r && r.who === who; })) return { mode: 'done', lines: [L.done(c)], r: null };
  return { mode: 'plain', lines: L.plain(c), r: null };
}
