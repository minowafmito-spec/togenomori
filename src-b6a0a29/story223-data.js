export const STORY223 = {
  on: typeof location === 'undefined' || !/[?&]story223=0\b/.test(location.search),
};
export const STORY223_PAGES = [
  { id: 'oni', guard: 'oni', book: 'onikuma', name: '鬼熊', mark: '書付　一', title: '肩の矢', where: '獣道の森、鬼熊の寝ぐら', at: [42.4, 78.1], guardR: 18,
    parts: [['props', 'Stump', 0.85, 0.75, 0.9, 0.95, { col: 0.5 }], ['props', 'Rock', -0.3, 0.1, 2.2, 0.55, { col: 0.5 }], ['props', 'Rock', -0.38, 0.05, 0.4, 0.11, { weight: 1 }]],
    clue: '獣道の森、鬼熊の寝ぐらで切り株の脇の石を探そう。',
    tube: { at: [-0.3, 0.1], yaw: 0.5, dy: 0, tilt: 0.04 }, stake: { at: [-1.25, 0.85] },
    lines: [
      '朽ちた切り株のわきの石の上に、油紙で包んだ竹筒が置いてある。色の抜けた赤い紐。中に、源蔵の字の紙が一枚。',
      '「三年前、肩に矢を受けたまま逃げた若熊がいた。あの矢は俺のだ」',
      '「その熊が今では並の熊の倍になり、俺の背より高い所に爪を立てる。傷を負わせた獣ほど、大きくなって戻ってくる気がしてならない」',
      '「この寝ぐらには、もう矢を向けない」'] },
  { id: 'apex', guard: 'apex', book: 'apex', name: '大口真神', mark: '書付　二', title: '祠の番', where: '杉の窪地の祠', at: [-51.5, 85.4], guardR: 13,
    parts: [['props', 'Stones', 0, 0.35, 0.4, 0.5, { col: 0.42 }]],
    clue: '杉の窪地で大口真神が守る祠の脇に、石が積んである。',
    tube: { at: [0.02, 0.32], yaw: 1.9, dy: 0, tilt: -0.05 }, stake: { at: [-0.9, 0.5] },
    lines: [
      '祠のわきに積んだ石の上に、油紙の包み。赤い紐がほどけかけている。',
      '「婆さまの話では、この祠は山の神の使いを祀ったものだという。日照りの年、村は供え物をやめ、まわりの杉を伐って炭に焼いた」',
      '「その秋から、白く大きな狼がここに座るようになった。俺を見ても吠えず、ただ祠と俺のあいだから動かなかった」',
      '「あれは祟りではない。番をしているのだ。誰かが約束を思い出すまで」'] },
  { id: 'serpent', guard: 'serpent', book: 'serpent', name: '大蛇', mark: '書付　三', title: '干上がった湖', where: '森の湖、大蛇の上がり場', at: [-34.6, 66.2], guardR: 26,
    parts: [['props', 'Rock', 0.35, 0.3, 1.2, 0.5, { col: 0.48, tz: 0.08 }], ['props', 'Rock', 0.21, 0.18, 2.7, 0.11, { weight: 1 }]],
    clue: '森の湖で大蛇が上がる岸をたどり、平たい石を探そう。',
    tube: { at: [0.3, 0.22], yaw: -0.4, dy: 0, tilt: 0.06 }, stake: { at: [-0.95, 0.55] },
    lines: [
      '岸の平たい石の上に、竹筒が置いてある。重しの小石の下で、赤い紐が泥をかぶっている。',
      '「日照りの夏、この湖は底が見えるほど干上がった。村の者は泥をさらって、最後の一尾まで魚を獲った」',
      '「水が戻った年から、岸の葦をなぎ倒して何かが這い上がるようになった。抜け殻を見た。俺の胴より太い」',
      '「湖は覚えている。取られた分を、取り返しに来る」'] },
  { id: 'eagle', guard: 'eagle', book: 'eagle', name: '大熊鷹', mark: '書付　四', title: '崖の巣', where: '谷の入口の崖、大熊鷹の巣の下', at: [32.6, 115.4], guardR: 16,
    parts: [['props', 'Rock', 0.3, 0.75, 0.3, 0.62, { col: 0.6 }], ['props', 'Rock', -0.75, 0.55, 2.5, 0.3, { col: 0.32 }], ['props', 'Rock', 0.22, 0.8, 1.1, 0.11, { weight: 1 }]],
    clue: '谷の入口で大熊鷹が巣をかけた崖のふもとに、大小の岩が並ぶ。',
    tube: { at: [0.25, 0.7], yaw: 1.3, dy: 0, tilt: 0.05 }, stake: { at: [0.95, 0.15] },
    lines: [
      '崖の根の岩の上に、油紙の包みが小石で押さえてある。風に、赤い紐だけが揺れている。',
      '「親父の代には、この崖の巣で並の熊鷹が雛を育てていた。雛を獲って里に売る者がいて、俺も手を貸したことがある」',
      '「残った一羽が、今は翼を広げると大人五人ぶんもある。あれの影が森を渡るたび、獣はみな身を伏せる」',
      '「空から、ずっと見ていたのだろう。誰が何を持っていったか」'] },
];
export const STORY223_END = {
  npc: 'elder',
  lines: [
    '……それは源蔵の書付じゃな。四枚とも、大物の寝ぐらで見つけてきたのか。',
    'あいつが淵へ下りた晩、わしの小屋の戸口に、最後の一枚と山刀が置いてあった。',
    'わしには、とうとう使えなんだ。獲る分だけ獲れる者に、と書いてあったからの。',
    '持っていけ。おぬしなら、使いどころを間違えまい。'],
  page: {
    title: '終いの頁',
    lines: [
      '「四つの寝ぐらを回った。どの獣も、俺たちが山から取りすぎた分だけ大きくなっていた」',
      '「山を鎮めるのは刃ではない。取ったものを返し、取る分を決めることだ」',
      '「淵の子の皮を返しに行く。兄者、山刀を置いていく。獲る分だけ獲れる者に渡してくれ」'],
  },
};
export const STORY223_GIFT = { name: '源蔵の山刀', text: '源蔵が最後に古老へ託した山刀。刃は研ぎ減って薄く、柄の革だけが新しく巻き直してある。' };
export const STORY223_TIES = [
  { id: 'p0', npc: 'peddler', min: { any: 1 }, lines: [
    '源蔵って狩人を知ってるかい。大物の寝ぐらを見て回っては、油紙の包みを置いていったそうだ。',
    '書付だとさ。物好きな人だよ。もっとも、主のいる寝ぐらに取りに行く物好きは、まだいないがね。'] },
  { id: 'g2', npc: 'gatherer', min: { pages: 1 }, lines: [
    '源蔵さんの書付、拾ったの？　……おばあちゃんが言ってた。ひどい日照りの年に、村が祠のお供えをやめたって。',
    '森の獣が大きくなったのは、それからなんだって。本当かどうかは、わからないけど。'] },
  { id: 'f2', npc: 'ferryman', min: { pages: 2 }, lines: [
    '大物の寝ぐらを回っているのか。源蔵さんも、終いのころは同じことをしていた。',
    '獲りに行くんじゃない、見に行くんだ、と言っていたよ。妙な狩人だった。'] },
  { id: 'e4', npc: 'elder', min: { pages: 3 }, notAll: true, lines: [
    '……あいつの書付を読んだか。',
    '獣を恨むなと書いてあったろう。恨まれておるのはわしらのほうだと、あいつはよう言うておった。'] },
];
export const pageById = (id) => STORY223_PAGES.find((p) => p.id === id) || null;
const GUARDS = STORY223_PAGES.map((p) => p.guard);
export function story223State(src) {
  const s = { pages: [], beat: [], heard: [], end: 0 };
  if (!src || typeof src !== 'object' || Array.isArray(src)) return s;
  if (Array.isArray(src.pages)) for (const id of src.pages) if (pageById(id) && !s.pages.includes(id)) s.pages.push(id);
  if (Array.isArray(src.beat)) for (const id of src.beat) if (GUARDS.includes(id) && !s.beat.includes(id)) s.beat.push(id);
  if (Array.isArray(src.heard)) for (const id of src.heard) if ((STORY223_TIES.some((t) => t.id === id) || id === 'end') && !s.heard.includes(id)) s.heard.push(id);
  s.end = src.end && s.pages.length === STORY223_PAGES.length ? 1 : 0;
  return s;
}
export function cleanStory223(src) {
  const s = story223State(src);
  return s.pages.length || s.beat.length || s.heard.length || s.end ? s : null;
}
export const allPages = (s) => !!s && STORY223_PAGES.every((p) => s.pages.includes(p.id));
export function pageOpen(page, g, beaten) {
  if (!page) return false;
  if (!g) return true;
  if (g.fighting) return false;
  if (beaten || !g.alive) return true;
  const x = Number(g.x), z = Number(g.z);
  if (!Number.isFinite(x + z)) return true;
  return Math.hypot(x - page.at[0], z - page.at[1]) > page.guardR;
}
export function guardBeaten(g, half = 0.5) {
  if (!g) return false;
  if (!g.alive) return true;
  const hp = Number(g.hp), mx = Number(g.maxHp);
  return Number.isFinite(hp) && Number.isFinite(mx) && mx > 0 && hp <= mx * half;
}
export function progress223(s, cloths, clothsAll) {
  const st = s || story223State(null);
  const c = Number.isFinite(cloths) ? cloths : 0;
  return { pages: st.pages.length, cloths: c, beaten: st.beat.length, all: allPages(st) && !!clothsAll };
}
export function tieHolds223(t, P) {
  if (!t || !P) return false;
  const m = t.min || {};
  if (m.pages && P.pages < m.pages) return false;
  if (m.cloths && P.cloths < m.cloths) return false;
  if (m.any && P.pages + P.cloths + P.beaten < m.any) return false;
  if (t.notAll && P.all) return false;
  return true;
}
export function tieFor223(s, npcId, P) {
  if (!s || !P) return null;
  if (npcId === STORY223_END.npc && P.all && !s.end) return { id: 'end', lines: STORY223_END.lines, end: true };
  for (const t of STORY223_TIES) if (t.npc === npcId && !s.heard.includes(t.id) && tieHolds223(t, P)) return t;
  return null;
}
export function journal223(s, j, gift = STORY223_GIFT) {
  const st = s || story223State(null);
  const base = j || { items: [], found: 0, total: 0, gift: null, end: null };
  const pages = STORY223_PAGES.map((p, i) => ({ n: base.items.length + i + 1, id: 'p223:' + p.id, mark: p.mark, title: p.title, where: p.where, lines: p.lines, found: st.pages.includes(p.id),
    hint: `${p.clue}赤い布が目印。主を退けるか、留守のうちに竹筒を調べよう。` }));
  const top = [];
  if (st.end) top.push({ gift: gift || STORY223_GIFT, end: { who: STORY223_END.page.title, lines: STORY223_END.page.lines } });
  if (base.gift) {
    const ready = !st.end && base.found === base.total && allPages(st);
    const cloth = ready ? { ...base.gift, text: base.gift.text + '　書付がそろった。谷の奥、淵のほとりの古老の狩人に見せよう。' } : base.gift;
    top.push({ gift: cloth, end: base.end });
  }
  return { ...base, items: base.items.concat(pages), top, pages: { found: st.pages.length, total: STORY223_PAGES.length } };
}
