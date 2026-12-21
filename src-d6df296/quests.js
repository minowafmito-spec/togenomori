import { ITEMS, addItem } from './rules.js';
import { OIKAKU260, QUEST260 } from './oikaku260-data.js';
export const QUEST181 = { maxActive: 3, maxN: 99 };
export const CAP_LINE = '今は手一杯だろう。片づいたら、また声をかけてくれ。';
export const QUESTS = [
  { id: 'q.gatherer.meat', giver: 'gatherer', giverName: '薬草採り', title: 'ウリ坊の肉', kind: 'deliver', item: 'pigletMeat', n: 2, needs: [],
    track: '幼獣の肉', goal: '幼獣の肉×2を渡す', reward: { items: { chippedTusk: 1 } },
    offer: ['ところで狩人さん、ひとつ頼まれてくれないかい。', '広場のまわりのウリ坊がね、薬草の根を掘り返しちまうんだ。肉を二つ持ってきてくれたら、礼をするよ。', 'ただし気をつけな。子を傷つけると、親のトゲオイノシシがすっ飛んでくる。'],
    remind: ['ウリ坊の肉、あと{n}つだよ。広場の東の藪にいる。親が近くにいないときを狙いな。'],
    complete: ['ありがとう、これで畑も静かになる。', 'お礼にこれを。広場で拾った欠けた牙さ。鍛冶屋は大鉈に使うって言ってたよ。'],
    after: ['畑は無事だよ。また寄っておくれ。'] },
  { id: 'q.peddler.pelt', giver: 'peddler', giverName: '行商人', title: '狼の毛皮', kind: 'deliver', item: 'wolfPelt', n: 3, needs: [],
    track: '狼の毛皮', goal: '狼の毛皮×3を渡す', reward: { items: { ore: 3 } },
    offer: ['狩人さん、商いの話だ。谷へ下る斜面に狼の群れが出る。', '毛皮を三枚持ってきてくれれば、蒼鉄鉱を三つ渡そう。掘るより早いだろう？', '狼は囲んでくる。一匹が低く唸ったら、それが飛びかかる合図だ。'],
    remind: ['狼の毛皮、あと{n}枚だ。谷へ下る草地で群れが回っている。'],
    complete: ['いい毛並みだ。高く売れる。', '約束の蒼鉄鉱だ。三つ、確かに。'],
    after: ['また毛皮が余ったら顔を出しな。'] },
  { id: 'q.ferry.crab', giver: 'ferryman', giverName: '渡し場の猟師', title: '裏返しの沢蟹', kind: 'hunt', target: 'crab', cond: 'flipped', n: 3, needs: [],
    track: '裏返した沢蟹', goal: '沢蟹を裏返してから仕留める×3', reward: { unlock: 'q.ferry.crab' }, learn: '蒼鉄鉈「瀬」の鍛え直し',
    offer: ['浅瀬の沢蟹が増えすぎて、渡る者が挟まれる。', 'あいつらは正面の甲羅が硬い。だが強く溜めて斬れば、ひっくり返る。', '裏返してから仕留めたのを三匹。数えておくから、頼めるか。'],
    remind: ['裏返して仕留めた沢蟹は{done}匹だ。あと{n}匹。正面は弾かれる。溜めて斬れ。'],
    complete: ['助かった。これで浅瀬も渡りやすくなる。', '礼に、昔の鍛冶屋から聞いた技を教えよう。蒼鉄の鉈の背に、沢蟹の甲殻を重ねて打つんだ。', '拠点の鍛冶台で、蒼鉄鉈「瀬」を鍛え直せるはずだ。'],
    after: ['瀬の刃は軽い。速さで勝負する刃だ。'] },
  { id: 'q.angler.skin', giver: 'angler', giverName: '釣り人', title: '淵ノ子の粘皮', kind: 'deliver', item: 'juvenileSkin', n: 3, needs: [],
    track: '淵ノ子の粘皮', goal: '淵ノ子の粘皮×3を渡す', reward: { items: { nushiFang: 1 } },
    offer: ['ねえ狩人さん、淵ノ子の粘皮、三枚集めてくれない？', 'じいちゃんが言うには、あれを塗ると釣り糸が水を弾くんだって。', 'お礼に、ずっと前に砂利浜で拾ったでっかい牙をあげる！'],
    remind: ['粘皮、あと{n}枚だよ。奥の淵の手前、浅い水の中でじっとしてるんだ。'],
    complete: ['わあ、ぬるぬる！ ありがとう！', 'はい、約束の牙。淵ヌシのだって、じいちゃんが言ってた。'],
    after: ['崖の上の狒々、まだいる？ 石が降ってこないといいな。'],
    after0: ['粘皮を塗った糸、ほんとに水を弾くんだよ。ありがとう、狩人さん。'] },
  { id: 'q.lookout.hihi', giver: 'lookout', giverName: '高台の見張り', title: '棚の大狒々', kind: 'hunt', target: 'hihi', n: 1, show: 'hihiFang', hihi: true, needs: [],
    track: '大狒々', goal: '大狒々を仕留め、犬歯を見せる', reward: { items: { ore: 2 }, unlock: 'q.lookout.hihi' }, learn: '狒牙鉈「礫」の鍛え方',
    offer: ['この先の岩棚に、でかい狒々が居ついた。', '通る者に石を投げてくる。釣りの子も困っている。', '仕留めたら、証に犬歯を一本見せてくれ。親父が残した刃の打ち方を教えよう。'],
    remind: ['大狒々は岩棚の奥だ。胸を叩いたら跳んでくる。岩を担いだら投げてくる。'],
    remindShow: ['仕留めたのなら、証の犬歯を一本見せてくれ。'],
    complete: ['……本当にやったのか。その犬歯、確かに。', '約束だ。狒々の牙と剛毛を刃に打ち込む、親父の鍛え方だ。', '拠点の鍛冶台で、狒牙鉈「礫」を打てる。重いが、どの刃より遠くまで届く。'],
    after: ['棚が静かになった。谷がよく見える。'] },
  { id: 'q.elder.brow', giver: 'elder', giverName: '古老の狩人', title: '割れた額骨', kind: 'deliver', item: 'hihiBrow', n: 1, hihi: true, needs: ['q.lookout.hihi'],
    track: '大狒々の額骨', goal: '大狒々の額骨×1を渡す', reward: { unlock: 'q.elder.brow' }, learn: '淵牙鉈「澱」の鍛え直し',
    offer: ['狒々を仕留めたそうじゃな。だが、額の骨は持っておるまい。', 'あやつは岩を高く掲げる。そのとき胸ががら空きになる。強く斬れば、岩は自分の頭に落ちる。', '額の割れた骨を一つ持ってこい。淵の牙の刃を、もう一段鍛える法を授けよう。'],
    remind: ['額骨は、岩を自分の頭に落とした狒々からしか取れん。掲げた岩の下、胸を溜めて斬れ。'],
    complete: ['うむ。見事に割れておる。', '淵牙鉈「澱」の峰に、この骨を噛ませて打て。刃が締まる。'],
    after: ['淵ヌシと狒々、両方の牙を持つ刃か。わしの若い頃にもおらなんだ。'] },
  { id: 'rv.gatherer.ember', giver: 'gatherer', giverName: '薬草採り', title: '熾り立つ主', kind: 'hunt', target: 'boar', cond: 'tempered', n: 1, show: 'emberCore',
    own: 'blaze', needs: ['q.gatherer.meat'], rv: true,
    track: '熾り立つ主', goal: '熾り立つイノシシを木に激突させて倒し、熾芯を見せる', reward: { items: { chippedTusk: 1 }, unlock: 'rv.gatherer.ember' },
    learn: '熾牙大鉈「焔」の打ち分け（劫火・轟）',
    offer: ['狩人さん、その大鉈、焔だろう？ ちょいと聞いておくれ。', '広場にまた主が出たんだよ。背中のトゲが熾火みたいに灯って、出てきた時から怒り狂ってる。昔の人は「熾り立つ主」って呼んでた。',
      'あいつは前脚で地面を掻いてから突っ込んでくる。その突進を木の幹にぶつけさせて倒すと、胸の奥に熾った芯が残るんだ。熾芯を見せておくれ。',
      'そうしたら、死んだ亭主が焔を打ち分けてたやり方を教えるよ。蹄掻きの最中に満溜めで当てれば突進が止まる刃と、陸の淵ヌシを乾かす刃。二通りあるんだ。'],
    remind: ['熾り立つ主は広場だよ。トゲが灯ってるからすぐわかる。蹄で地面を掻いたら突っ込んでくる合図さ。木の幹へ誘ってぶつけてから仕留めな。'],
    remindShow: ['仕留めたのかい？ なら熾芯を見せておくれ。木にぶつけて倒した主の胸にしか残らないよ。'],
    complete: ['ああ、まだ熾ってる……これが熾芯だよ。', '焔の峰にこれを二つ打ち込めば「劫火」。陸に上がった淵ヌシを斬るたびに肌が白く乾いて、すぐに伏せて喘ぎだす。',
      '熾芯一つに狒々の額骨と牙を重ねれば「轟」。蹄掻きや薙ぎ、跳びかかりの予兆の最中に満溜めで当てれば、イノシシの動きが止まる。転がって逃げるだけが手じゃないよ。',
      'お礼にもう一つ、欠けた牙もつけとくよ。拠点の鍛冶台で打っておいで。'],
    after: ['熾り立つ主はまた広場に来るよ。熾芯はいくつあっても困らないからね。'] },
  { id: 'rv.elder.dry', giver: 'elder', giverName: '古老の狩人', title: '涸れ淵', kind: 'hunt', target: 'nushi', cond: 'tired', n: 1, hihi: true,
    needs: ['q.elder.brow'], rv: true,
    track: '疲れた淵ヌシ', goal: '乾いて伏せた淵ヌシにとどめを刺す', reward: { items: { ore: 3 }, unlock: 'rv.elder.dry' },
    learn: '淵牙鉈「澱」の打ち分け（漣・沈）',
    offer: ['額骨の刃、よう鍛えたな。次は淵じゃ。', '淵ヌシは水を離れると肌が白く乾く。乾き切れば砂利に伏せて喘ぐ。その疲れた淵ヌシに、とどめを刺してこい。',
      '伏せたまま果てた淵ヌシからは、涸れた鱗が剥がれる。わしが若い頃、それで澱を二通りに打ち分けた。'],
    remind: ['淵ヌシを砂利浜に引き上げよ。肌が白く乾いて伏せたところで、頭にとどめじゃ。水に戻られたら乾きは初めからぞ。'],
    complete: ['うむ、疲れ果てたところを仕留めたか。', '澱の打ち分けを授けよう。涸鱗二枚と淵の牙で長く打てば「漣」。大口を開けた噛みつきが届かぬ外から、頭に刃が届く。',
      '狒々の犬歯と銀鬣で重く打てば「沈」。伏せた淵ヌシの頭、岩を落とした狒々の頭、急所に深く沈む。', '蒼鉄も持っていけ。拠点の鍛冶台で打つがよい。'],
    after: ['涸れた淵は静かなものよ。だが雨が来れば、また満ちる。'] },
  { id: 'rv.ferry.silver', giver: 'ferryman', giverName: '渡し場の猟師', title: '浅瀬に降る石', kind: 'hunt', target: 'hihi', cond: 'silver', n: 1, show: 'silverMane', hihi: true,
    needs: ['q.ferry.crab', 'q.lookout.hihi'], rv: true,
    track: '銀鬣の大狒々', goal: '銀鬣の大狒々を仕留め、銀鬣を見せる', reward: { unlock: 'rv.ferry.silver' },
    learn: '蒼鉄鉈「瀬」の打ち分け（早瀬・穿）',
    offer: ['浅瀬にまた石が降る。棚の狒々の中に、背の毛が銀に光るやつが出た。', '銀鬣は出てきた時から怒っている。胸を叩くのも腕を引くのも短い。浅瀬まで下りて、石を続けざまに投げてくる。',
      '仕留めて、銀の鬣を一房見せてくれ。瀬の刃の打ち分けを教える。'],
    remind: ['銀鬣の大狒々は岩棚から浅瀬へ下りてくる。遠くからでも銀の毛でわかる。胸を叩いたら跳んでくる。片腕を引いたら薙ぎ払いだ。'],
    remindShow: ['仕留めたなら、銀の鬣を一房見せてくれ。'],
    complete: ['……銀の鬣だ。確かに。', '瀬の打ち分けを教えよう。銀鬣を巻いて軽く打てば「早瀬」。溜めがひときわ速い。突進をかわした直後や、怒った狒々が岩を投げ終えた隙に満溜めを二度入れられる。',
      '涸鱗と角を芯に重ねて打てば「穿」。尾が上がったら横へ回って尾を斬れ。硬い尾にも沢蟹の正面にも通る。狒々の腕払いにも弾かれにくい。'],
    after: ['浅瀬の石が止んだ。渡しも楽になる。'] },
];
const BY_ID = Object.fromEntries(QUESTS.map((q) => [q.id, q]));
export const questById = (id) => (typeof id === 'string' && Object.hasOwn(BY_ID, id) ? BY_ID[id] : null);
const BY_GIVER = {};
for (const q of QUESTS) (Object.hasOwn(BY_GIVER, q.giver) ? BY_GIVER[q.giver] : (BY_GIVER[q.giver] = [])).push(q);
if (OIKAKU260.on && Object.hasOwn(BY_GIVER, QUEST260.giver)) { BY_ID[QUEST260.id] = QUEST260; BY_GIVER[QUEST260.giver].push(QUEST260); }
const NONE = Object.freeze([]);
export const questsOf = (npcId) => (typeof npcId === 'string' && Object.hasOwn(BY_GIVER, npcId) ? BY_GIVER[npcId] : NONE);
export function questFor(npcId, Q, opts = {}) {
  const list = questsOf(npcId);
  if (!Q) return list[0] || null;
  for (let i = 0; i < list.length; i++) if (isActive(Q, list[i].id)) return list[i];
  for (let i = 0; i < list.length; i++) if (isAvailable(Q, list[i].id, opts)) return list[i];
  return null;
}
export const questTeaching = (key) => QUESTS.find((q) => q.reward.unlock === key) || null;
export function createQuestState() { return { active: [], done: [], heard: [] }; }
const activeOf = (Q, id) => { for (let i = 0; i < Q.active.length; i++) if (Q.active[i].id === id) return Q.active[i]; return null; };
export const isActive = (Q, id) => !!activeOf(Q, id);
export const isDone = (Q, id) => Q.done.includes(id);
export function isAvailable(Q, id, opts = {}) {
  const q = questById(id);
  if (!q || isDone(Q, id) || isActive(Q, id)) return false;
  if (q.hihi && !(opts && opts.hihi)) return false;
  if (q.own && !(opts && Array.isArray(opts.owned) && opts.owned.includes(q.own))) return false;
  return q.needs.every((n) => isDone(Q, n));
}
export function offerFor(Q, npcId, opts = {}) {
  const q = questFor(npcId, Q, opts);
  return q && isAvailable(Q, q.id, opts) ? q : null;
}
export const questTaken = (Q, id) => !!Q && (isActive(Q, id) || isDone(Q, id));
export function variantDue(Q, kind, n) {
  const id = kind === 'tempered' ? 'rv.gatherer.ember' : kind === 'silver' ? 'rv.ferry.silver' : '';
  if (!id || !Q) return false;
  if (isActive(Q, id)) return true;
  const k = Math.floor(Number(n));
  return isDone(Q, id) && Number.isFinite(k) && k > 0 && k % 2 === 0;
}
export function accept(Q, id, opts = {}) {
  if (!isAvailable(Q, id, opts)) return { ok: false, why: 'unavailable' };
  if (Q.active.length >= QUEST181.maxActive) return { ok: false, why: 'cap' };
  Q.active.push({ id, n: 0 });
  if (!Q.heard.includes(id)) Q.heard.push(id);
  return { ok: true };
}
export function decline(Q, id) {
  if (!questById(id)) return false;
  if (!Q.heard.includes(id)) Q.heard.push(id);
  return true;
}
export function walkAway(Q, id, reachedOffer) {
  if (reachedOffer) return decline(Q, id);
  return false;
}
export function onKill(Q, kind, info = {}) {
  const out = [];
  for (const a of Q.active) {
    const q = questById(a.id);
    if (!q || q.kind !== 'hunt' || q.target !== kind || a.n >= q.n) continue;
    if (q.cond && !(info && info[q.cond])) continue;
    a.n = Math.min(QUEST181.maxN, a.n + 1);
    out.push({ id: a.id, have: a.n, need: q.n });
  }
  return out;
}
export function progress(Q, inv, id) {
  const q = questById(id), a = activeOf(Q, id);
  if (!q) return { have: 0, need: 0, ready: false, missing: '' };
  if (q.kind === 'deliver') {
    const have = Math.max(0, Math.floor(Number(inv?.[q.item]) || 0));
    return { have, need: q.n, ready: !!a && have >= q.n, missing: '' };
  }
  const have = a ? a.n : 0, shown = !q.show || (Number(inv?.[q.show]) || 0) >= 1;
  return { have, need: q.n, ready: !!a && have >= q.n && shown, missing: a && have >= q.n && !shown ? q.show : '' };
}
export function signature(Q, inv) {
  let s = Q.active.length * 7 + Q.done.length * 131;
  for (let i = 0; i < Q.active.length; i++) {
    const a = Q.active[i], q = questById(a.id);
    if (!q) continue;
    let h;
    if (q.kind === 'deliver') h = Math.min(q.n, Math.max(0, Math.floor(Number(inv?.[q.item]) || 0)));
    else h = a.n + (q.show && (Number(inv?.[q.show]) || 0) >= 1 ? 50 : 0);
    s = (s * 31 + h * 3 + i + QUESTS.indexOf(q) * 17) % 1000000007;
  }
  return s;
}
export function turnIn(Q, inv, id) {
  const q = questById(id), a = activeOf(Q, id);
  if (!q || !a || !progress(Q, inv, id).ready) return { ok: false, quest: q, items: [], unlock: '' };
  if (q.kind === 'deliver' && !q.keep) inv[q.item] = Math.max(0, (inv[q.item] || 0) - q.n);
  Q.active.splice(Q.active.indexOf(a), 1);
  if (!Q.done.includes(id)) Q.done.push(id);
  const items = Object.entries(q.reward.items || {});
  for (const [it, n] of items) addItem(inv, it, n);
  return { ok: true, quest: q, items, unlock: q.reward.unlock || '' };
}
export function unlocksFrom(done) {
  const out = new Set();
  if (Array.isArray(done)) for (const id of done) { const q = questById(id); if (q && q.reward.unlock) out.add(q.reward.unlock); }
  return out;
}
const fill = (lines, vals) => lines.map((l) => l.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? String(vals[k]) : m)));
export const rewardText = (q) => [
  ...Object.entries(q.reward.items || {}).map(([it, n]) => `${ITEMS[it].name}×${n}`),
  ...(q.reward.unlock ? [`${q.learn}を教わる`] : []),
].join('・');
export function talkFor(Q, inv, npcId, opts = {}) {
  const normal = opts.normal || [];
  const q = questFor(npcId, Q, opts);
  if (!q) {
    const list = questsOf(npcId);
    let last = null;
    for (let i = 0; i < list.length; i++) if (isDone(Q, list[i].id) && (!list[i].hihi || opts.hihi)) last = list[i];
    if (!last) return { mode: 'plain', lines: normal, quest: null, offerAt: -1 };
    return { mode: 'after', lines: last.after0 && !opts.hihi ? last.after0 : last.after, quest: last, offerAt: -1 };
  }
  if (q.hihi && !opts.hihi) return { mode: 'plain', lines: normal, quest: null, offerAt: -1 };
  if (isActive(Q, q.id)) {
    const p = progress(Q, inv, q.id);
    if (p.ready) return { mode: 'report', lines: q.complete, quest: q, offerAt: -1 };
    if (p.missing && q.remindShow) return { mode: 'remind', lines: q.remindShow, quest: q, offerAt: -1 };
    return { mode: 'remind', lines: fill(q.remind, { n: Math.max(0, p.need - p.have), done: p.have }), quest: q, offerAt: -1 };
  }
  if (!isAvailable(Q, q.id, opts)) return { mode: 'plain', lines: normal, quest: null, offerAt: -1 };
  const first = !Q.heard.includes(q.id), lead = first ? normal : [];
  if (Q.active.length >= QUEST181.maxActive) return { mode: 'busy', lines: [...lead, ...q.offer, CAP_LINE], quest: q, offerAt: lead.length };
  return { mode: 'offer', lines: [...lead, ...q.offer], quest: q, offerAt: lead.length };
}
export function trackerRows(Q, inv) {
  return Q.active.map((a) => {
    const q = questById(a.id);
    if (!q) return null;
    const p = progress(Q, inv, a.id);
    const label = p.missing ? ITEMS[p.missing].name : q.track;
    return { id: q.id, title: q.title, label, have: p.missing ? 0 : Math.min(p.have, p.need), need: p.missing ? 1 : p.need, ready: p.ready, giverName: q.giverName, giver: q.giver };
  }).filter(Boolean);
}
export function cleanQuests(raw) {
  const out = createQuestState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const ids = (list) => {
    const r = [];
    if (Array.isArray(list)) for (const id of list) if (questById(id) && !r.includes(id)) r.push(id);
    return r;
  };
  out.done = ids(raw.done);
  out.heard = ids(raw.heard);
  if (Array.isArray(raw.active)) {
    for (const a of raw.active) {
      if (out.active.length >= QUEST181.maxActive) break;
      const id = a && typeof a === 'object' ? a.id : a;
      const q = questById(id);
      if (!q || out.done.includes(id) || out.active.some((x) => x.id === id)) continue;
      const n = Math.floor(Number(a && typeof a === 'object' ? a.n : 0));
      out.active.push({ id, n: Number.isFinite(n) ? Math.min(QUEST181.maxN, Math.max(0, n)) : 0 });
    }
  }
  return out;
}
export function refillZones(zones, freed = []) {
  freed.length = 0;
  if (!Array.isArray(zones)) return freed;
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (!z || !z.made || !z.pk || !Array.isArray(z.pk.members)) continue;
    const M = z.pk.members;
    let lost = false;
    for (let k = 0; k < M.length; k++) if (!M[k].alive || M[k].gone) { lost = true; break; }
    if (!lost) continue;
    for (let k = 0; k < M.length; k++) if (M[k].alive || M[k].dropped) M[k].gone = true;
    freed.push(z.pk);
    z.pk = null; z.made = false;
  }
  return freed;
}
