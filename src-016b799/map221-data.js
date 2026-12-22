import { FISH_PAGES223 } from './fish223-data.js';
import { COOK286 } from './cook286-data.js';
import { AREA227, AREA227_PAGES, AREA227_MARKS, AREA227_NEAR_MARKS, AREA227_PLACES } from './area227-data.js';
import { BEAST233, BEAST233_PAGES, BEAST233_MARKS, BEAST233_NEAR_MARKS, BEAST233_PLACES } from './beast233-data.js';
import { OIKAKU260_MARKS } from './oikaku260-data.js';
import { TRAP264_MARKS } from './trap264-data.js';
import { HOUND269_MARKS } from './hound269-data.js';
import { LORD326_PAGES, LORD326_MARKS } from './lord326-data.js';
import { CRAB331, CRAB331_PAGES, CRAB331_MARKS, CRAB331_PLACE } from './crab331-data.js';
import { SEAFIN335 } from './seafin335-data.js';
import { SEAFIN336, SEAFIN336_PAGES, WHERE336 } from './seafin336-data.js';
import { DESERT283_PAGES } from './desert283-data.js';
import { WILD236_PAGES, WILD236_MARKS } from './wild236-data.js';
import { BOAT248_MARKS } from './boat248.js';
import { RIVER253_MARKS } from './river253.js';
import { FIX256_MARKS } from './fix256.js';
import { ROCK244_MARKS } from './rock244.js';
import { WIDE281 } from './wide281.js';
import { DESERT291 } from './desert291.js';
import { SEA329 } from './sea329.js';
import { SOUTH361 } from './south361.js';
import { EDGE362 } from './coast361.js';
import { RIDGE373 } from './ridge373.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const MAP221 = {
  on: !(Q && Q.get('map221') === '0'),
  world: { x0: -72, x1: 68, z0: -34, z1: AREA227.on ? 434 : 302 },
  cell: 4,
  reveal: 22,
  tick: 0.5,
  tellTick: 0.2,
  seeR: { critter: 24, boss: 32 },
  saveAfter: { cells: 14, s: 20 },
  px: 4,
  zoom: [0.5, 2.2],
};
export const FOG_NX = Math.ceil((MAP221.world.x1 - MAP221.world.x0) / MAP221.cell);
export const FOG_NZ = Math.ceil((MAP221.world.z1 - MAP221.world.z0) / MAP221.cell);
MAP221.wide = WIDE281.on ? { x0: 56, x1: 360, z0: -122, z1: 122 } : null;
MAP221.view = MAP221.wide ? { x0: MAP221.world.x0, x1: MAP221.wide.x1, z0: Math.min(MAP221.world.z0, MAP221.wide.z0), z1: MAP221.world.z1 } : MAP221.world;
export const FOG_N0 = FOG_NX * FOG_NZ;
export const FOG_WX = MAP221.wide ? Math.ceil((MAP221.wide.x1 - MAP221.wide.x0) / MAP221.cell) : 0;
export const FOG_WZ = MAP221.wide ? Math.ceil((MAP221.wide.z1 - MAP221.wide.z0) / MAP221.cell) : 0;
MAP221.far = DESERT291.on && MAP221.wide ? { x0: 56, x1: 728, z0: -458, z1: 122 } : null;
if (MAP221.far) MAP221.view = { x0: MAP221.world.x0, x1: MAP221.far.x1, z0: Math.min(MAP221.world.z0, MAP221.far.z0), z1: MAP221.world.z1 };
if (MAP221.far) MAP221.px = 3;
MAP221.sea = SEA329.on && MAP221.far ? { x0: -360, x1: -72, z0: -186, z1: 446 } : null;
if (MAP221.sea) { const V = MAP221.view, A = MAP221.sea; MAP221.view = { x0: A.x0, x1: V.x1, z0: Math.min(V.z0, A.z0), z1: Math.max(V.z1, A.z1) }; MAP221.px = 2.5; }
MAP221.south = SOUTH361.on && MAP221.sea ? { x0: -140, x1: 56, z0: -482, z1: -34 } : null;
MAP221.strip = MAP221.south ? { x0: 56, x1: MAP221.far.x1, z0: -482, z1: MAP221.far.z0 } : null;
if (MAP221.south) { const V = MAP221.view; MAP221.view = { x0: V.x0, x1: V.x1, z0: Math.min(V.z0, MAP221.south.z0), z1: V.z1 }; }
MAP221.ridge = RIDGE373.on && MAP221.strip ? { x0: 68, x1: MAP221.far.x1, z0: 122, z1: 158 } : null;
MAP221.openR = 14;
export const FOG_N1 = FOG_N0 + FOG_WX * FOG_WZ;
export const FOG_FX = MAP221.far ? Math.ceil((MAP221.far.x1 - MAP221.far.x0) / MAP221.cell) : 0;
export const FOG_FZ = MAP221.far ? Math.ceil((MAP221.far.z1 - MAP221.far.z0) / MAP221.cell) : 0;
export const FOG_N2 = FOG_N1 + FOG_FX * FOG_FZ;
export const FOG_SX = MAP221.sea ? Math.ceil((MAP221.sea.x1 - MAP221.sea.x0) / MAP221.cell) : 0;
export const FOG_SZ = MAP221.sea ? Math.ceil((MAP221.sea.z1 - MAP221.sea.z0) / MAP221.cell) : 0;
export const FOG_N3 = FOG_N2 + FOG_SX * FOG_SZ;
export const FOG_UX = MAP221.south ? Math.ceil((MAP221.south.x1 - MAP221.south.x0) / MAP221.cell) : 0;
export const FOG_UZ = MAP221.south ? Math.ceil((MAP221.south.z1 - MAP221.south.z0) / MAP221.cell) : 0;
export const FOG_N4 = FOG_N3 + FOG_UX * FOG_UZ;
export const FOG_PX = MAP221.strip ? Math.ceil((MAP221.strip.x1 - MAP221.strip.x0) / MAP221.cell) : 0;
export const FOG_PZ = MAP221.strip ? Math.ceil((MAP221.strip.z1 - MAP221.strip.z0) / MAP221.cell) : 0;
export const FOG_N5 = FOG_N4 + FOG_PX * FOG_PZ;
export const FOG_RX = MAP221.ridge ? Math.ceil((MAP221.ridge.x1 - MAP221.ridge.x0) / MAP221.cell) : 0;
export const FOG_RZ = MAP221.ridge ? Math.ceil((MAP221.ridge.z1 - MAP221.ridge.z0) / MAP221.cell) : 0;
export const FOG_N = FOG_N5 + FOG_RX * FOG_RZ;
const FOG_BYTES = Math.ceil(FOG_N / 8);
const MAX_COORD = 2048, MAX_COUNT = 9999;
export const fogNew = () => new Uint8Array(FOG_BYTES);
export function fogCell(x, z) {
  if (!Number.isFinite(x + z)) return -1;
  const W = MAP221.world, i = Math.floor((x - W.x0) / MAP221.cell), j = Math.floor((z - W.z0) / MAP221.cell);
  if (i >= 0 && j >= 0 && i < FOG_NX && j < FOG_NZ) return j * FOG_NX + i;
  const G = MAP221.sea;
  if (G && x < G.x1) {
    const a3 = Math.floor((x - G.x0) / MAP221.cell), b3 = Math.floor((z - G.z0) / MAP221.cell);
    return a3 < 0 || b3 < 0 || a3 >= FOG_SX || b3 >= FOG_SZ ? fogSouth(x, z) : FOG_N2 + b3 * FOG_SX + a3;
  }
  const D = MAP221.wide;
  if (!D) return -1;
  const a = Math.floor((x - D.x0) / MAP221.cell), b = Math.floor((z - D.z0) / MAP221.cell);
  if (!(a < 0 || b < 0 || a >= FOG_WX || b >= FOG_WZ)) return FOG_N0 + b * FOG_WX + a;
  const E = MAP221.far;
  if (!E) return -1;
  const a2 = Math.floor((x - E.x0) / MAP221.cell), b2 = Math.floor((z - E.z0) / MAP221.cell);
  return a2 < 0 || b2 < 0 || a2 >= FOG_FX || b2 >= FOG_FZ ? fogSouth(x, z) : FOG_N1 + b2 * FOG_FX + a2;
}
function fogSouth(x, z) {
  const U = MAP221.south;
  if (!U) return -1;
  const C = MAP221.cell, a = Math.floor((x - U.x0) / C), b = Math.floor((z - U.z0) / C);
  if (!(a < 0 || b < 0 || a >= FOG_UX || b >= FOG_UZ)) return FOG_N3 + b * FOG_UX + a;
  const P = MAP221.strip, a2 = Math.floor((x - P.x0) / C), b2 = Math.floor((z - P.z0) / C);
  if (!(a2 < 0 || b2 < 0 || a2 >= FOG_PX || b2 >= FOG_PZ)) return FOG_N4 + b2 * FOG_PX + a2;
  const R = MAP221.ridge;
  if (!R) return -1;
  const a3 = Math.floor((x - R.x0) / C), b3 = Math.floor((z - R.z0) / C);
  return a3 < 0 || b3 < 0 || a3 >= FOG_RX || b3 >= FOG_RZ ? -1 : FOG_N5 + b3 * FOG_RX + a3;
}
export const fogHas = (bits, k) => k >= 0 && k < FOG_N && (bits[k >> 3] & (1 << (k & 7))) !== 0;
function revealIn(bits, W, nx, nz, base, x, z, r) {
  const C = MAP221.cell;
  const i0 = Math.max(0, Math.floor((x - r - W.x0) / C)), i1 = Math.min(nx - 1, Math.floor((x + r - W.x0) / C));
  const j0 = Math.max(0, Math.floor((z - r - W.z0) / C)), j1 = Math.min(nz - 1, Math.floor((z + r - W.z0) / C));
  let n = 0;
  const r2 = r * r;
  for (let j = j0; j <= j1; j++) {
    const cz = W.z0 + (j + 0.5) * C - z;
    for (let i = i0; i <= i1; i++) {
      const cx = W.x0 + (i + 0.5) * C - x;
      if (cx * cx + cz * cz > r2) continue;
      const k = base + j * nx + i, b = 1 << (k & 7);
      if (!(bits[k >> 3] & b)) { bits[k >> 3] |= b; n++; }
    }
  }
  return n;
}
export function fogReveal(bits, x, z, r = MAP221.reveal) {
  if (!bits || !Number.isFinite(x + z + r) || !(r > 0)) return 0;
  let n = revealIn(bits, MAP221.world, FOG_NX, FOG_NZ, 0, x, z, r);
  const D = MAP221.wide;
  if (D && x + r > D.x0 && z + r > D.z0 && z - r < D.z1) n += revealIn(bits, D, FOG_WX, FOG_WZ, FOG_N0, x, z, r);
  const E = MAP221.far;
  if (E && x + r > E.x0 && z + r > E.z0 && z - r < E.z1) n += revealIn(bits, E, FOG_FX, FOG_FZ, FOG_N1, x, z, r);
  const G = MAP221.sea;
  if (G && x - r < G.x1) n += revealIn(bits, G, FOG_SX, FOG_SZ, FOG_N2, x, z, r);
  const U = MAP221.south;
  if (U && x - r < U.x1 && z - r < U.z1) n += revealIn(bits, U, FOG_UX, FOG_UZ, FOG_N3, x, z, r);
  const P = MAP221.strip;
  if (P && x + r > P.x0 && z - r < P.z1) n += revealIn(bits, P, FOG_PX, FOG_PZ, FOG_N4, x, z, r);
  const R = MAP221.ridge;
  if (R && x + r > R.x0 && z + r > R.z0 && z - r < R.z1) n += revealIn(bits, R, FOG_RX, FOG_RZ, FOG_N5, x, z, r);
  return n;
}
export function fogCount(bits) {
  let n = 0;
  for (let k = 0; k < FOG_N; k++) if (bits[k >> 3] & (1 << (k & 7))) n++;
  return n;
}
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function fogEncode(bits) {
  let s = '';
  for (let i = 0; i < FOG_BYTES; i += 3) {
    const a = bits[i] | 0, b = i + 1 < FOG_BYTES ? bits[i + 1] : 0, c = i + 2 < FOG_BYTES ? bits[i + 2] : 0, v = (a << 16) | (b << 8) | c;
    s += B64[(v >> 18) & 63] + B64[(v >> 12) & 63] + B64[(v >> 6) & 63] + B64[v & 63];
  }
  return s;
}
export function fogDecode(s) {
  const bits = fogNew();
  if (typeof s !== 'string') return bits;
  for (let q = 0, i = 0; q < s.length && i < FOG_BYTES; q += 4, i += 3) {
    let v = 0;
    for (let t = 0; t < 4; t++) { const c = B64.indexOf(s[q + t] || 'A'); v = (v << 6) | (c < 0 ? 0 : c); }
    bits[i] = (v >> 16) & 255;
    if (i + 1 < FOG_BYTES) bits[i + 1] = (v >> 8) & 255;
    if (i + 2 < FOG_BYTES) bits[i + 2] = v & 255;
  }
  for (let k = FOG_N; k < FOG_BYTES * 8; k++) bits[k >> 3] &= ~(1 << (k & 7));
  return bits;
}
export const FOG_CHARS = Math.ceil(FOG_BYTES / 3) * 4;
export const PLACES221 = [
  { id: 'camp', name: '拠点', at: [0, -1], text: '鍛冶台と焚き火のある狩人の拠点。素材を持ち帰り、刃を鍛える。' },
  { id: 'gate', name: '赤布の門', at: [1.5, 17], text: '拠点の北の門。くぐった先が狩り場の森。' },
  { id: 'clearing', name: 'イノシシの広場', at: [0, 60], text: '森の道の先の開けた広場。トゲオイノシシのぬた場がある。' },
  { id: 'lake', name: '森の湖', at: [-40, 48], text: '森の小道から踏み跡をたどった先の湖。深みには入れない。' },
  { id: 'glade', name: '倒木の空き地', at: [45, 37], text: '森の外れ。大きな倒木が横たわる空き地。' },
  { id: 'hollow', name: '杉の窪地', at: [-44, 79], text: '湖の奥、杉の古木が輪になった窪地。苔むした祠がある。' },
  { id: 'northeast', name: '獣道の森', at: [41, 72], text: '道を外れた森の奥。獣道が多く、人の気配がない。' },
  { id: 'ancient', name: '古木', at: [5, 86], text: '広場の奥に立つ大きな古木。その先で道は渓谷へ下る。' },
  { id: 'vale', name: '谷の下り', at: [4, 126], text: '森の縁から渓谷へ下る草の斜面。' },
  { id: 'ford', name: '渡し場', at: [4, 153], text: '川に突き当たる砂利浜。道は浅瀬と高台に分かれる。' },
  { id: 'shallows', name: '浅瀬', at: [-9, 176], text: '川を歩いて渡る広い浅瀬と、向こう岸の砂利の州。' },
  { id: 'ledge', name: '高台', at: [17, 188], text: '崖をのぼる岩棚の道。濡れずに奥へ行ける。' },
  { id: 'terrace', name: '岩棚', at: [27, 208], text: '高台の道の奥の広い岩棚。' },
  { id: 'depths', name: '淵', at: [1, 274], text: '崖に囲まれた丸い淵。南に広い砂利浜がある。' },
];
if (AREA227.on) PLACES221.push(...AREA227_PLACES);
if (BEAST233.on) PLACES221.push(...BEAST233_PLACES);
if (WIDE281.on) PLACES221.push(WIDE281.place);
if (DESERT291.on) PLACES221.push(...DESERT291.places);
if (MAP221.sea) PLACES221.push(...SEA329.places);
if (MAP221.sea && CRAB331.on) PLACES221.push(CRAB331_PLACE);
export const BOOK221 = [
  { id: 'boar', name: 'トゲオイノシシ', shape: 'boar', boss: true, kill: 'boar', home: [0, 60],
    desc: '背に熾火のトゲを生やした大猪。森の広場のぬた場を根城にし、怒ると突進で木までなぎ倒す。',
    where: '森の広場（イノシシの広場）。谷の下りや浅瀬の奥にもうろつく。',
    drops: ['hide', 'tusk', 'spine', 'chippedTusk', ...(COOK286.on ? ['boarMeat286'] : [])],
    dropNote: COOK286.on ? `猪肉は一頭から${COOK286.drop.boar}つ。焚き火で作る炙り肉は息の戻りを早める。拠点で作る燻し干し肉は獣に匂いが届きにくくなる。` : '',
    tells: [['chargeTell', 'トゲが根元から赤く燃え、前脚で三度土を掻いたら突進。地面に走る筋の上から外れる'],
      ['feint98', '突進の構えのまま止まることもある。焦って転がると次の突進に捕まる'],
      ['sweepTell', '頭を片側へ引き、目が光ったら牙の薙ぎ払い。振り向いた側の逆へ'],
      ['goreTell', '間近で跳び下がり、頭を落として一度だけ土を掻いたら突き上げ'],
      ['scoopTell', '頭を低く横へ向け、前脚で二度土を掻いたら横からのすくい上げ'],
      ['rage', '半分まで削ると立ち上がって吼え、それからは動きが速くなる']],
    alias: { charging: 'chargeTell' } },
  { id: 'nushi', name: '淵ヌシ', shape: 'newt', boss: true, kill: 'nushi', home: [1, 279],
    desc: '谷の淵の底に棲む、人の背丈の三倍はある大山椒魚。水の中では重く速いが、陸では肌が乾いて鈍る。',
    where: '渓谷の奥、崖に囲まれた淵。南の砂利浜で戦う。',
    drops: ['nushiHide', 'nushiFang', 'dryScale'],
    tells: [['biteTell', '頭を引いて横へ向け、口を開けたら前を大きく薙ぐ噛みつき'],
      ['tailTell', '横や後ろに立つと尾を持ち上げて鳴らし、背面を払う'],
      ['lungeTell', '正面の離れた所で平たく伏せ、喉をふくらませたら一直線の突進'],
      ['spitTell', '深みへ戻って頭を上げ、頬をふくらませたら水を吐く'],
      ['tired', '陸で肌が乾ききると、頭を砂利に落としてあえぐ。斬りどき']],
    alias: {} },
  { id: 'hihi', name: '大狒々', shape: 'ape', boss: true, kill: 'hihi', home: [27, 208],
    desc: '渓谷の岩棚に居ついた巨大な狒々。岩を投げ、胸を叩いて跳びかかる。',
    where: '高台の道の奥、川を見下ろす岩棚。浅瀬を渡る者にも岩を投げてくる。',
    drops: ['hihiPelt', 'hihiFang', 'hihiBrow', 'silverMane'],
    tells: [['liftTell', '屈んで岩を両手で持ち上げたら、叩きつけか投げ。胸ががら空き'],
      ['sweepTell', '片腕を腰の後ろへ引き、牙をむいて吠えたら大振りの薙ぎ払い'],
      ['leapTell', '胸を張って両腕を広げ、二度胸を叩いて屈んだら跳びかかり'],
      ['threat', '後ろ脚で立って四度胸を叩き吠える。この間は隙だらけ']],
    alias: {} },
  { id: 'onikuma', name: '鬼熊', shape: 'bear', boss: true, kill: 'onikuma', home: [42, 70], sign: 'oni',
    desc: '森の熊の二倍はある年経た大熊。灰の混じった毛に古傷が走り、肩に折れた矢が残っている。',
    where: '道を外れた森の奥、獣道の森を縄張りに歩き回る。ときどき渓谷への道の入口まで下りてくる。',
    drops: ['oniClaw', 'oniFur', 'oldArrowhead'],
    tells: [['swipeTell', '前脚を振り上げて引き、唸ったら二度の引っかき（怒ると三度目が重い）'],
      ['grabTell', '空振りのあと正面にいると半身を起こして腕を広げ、つかみかかる。捕まったら転がって振りほどく'],
      ['rearTell', '後ろ脚で立ち上がり吼えたら、前へのしかかり。横か後ろは安全'],
      ['chargeTell', '頭を下げ、前脚で地面を掻いて鼻を鳴らしたらまっすぐの突進。走り出しで横へ']],
    alias: { charge: 'chargeTell' } },
  { id: 'apex', name: '大口真神', shape: 'wolf', boss: true, kill: 'apex', home: [-46, 82], sign: 'apex',
    desc: '狼の主。背は人の倍あり、白い鬣をなびかせる。杉の窪地の祠のそばで眠っている。',
    where: '森の湖の奥、杉の古木が輪になった窪地。',
    drops: ['makamiMane', 'makamiFang', 'makamiClaw'],
    tells: [['pounceTell', '低く伏せたら、遠くから跳んでくる。着地の輪から出る'],
      ['comboTell', '前脚を高く振り上げたら三度来る。爪、爪、噛みつき'],
      ['howlTell', '座って天を仰いだら遠吠え。近くにいると吹き飛ばされる。喉ががら空き'],
      ['dashTell', '頭を低くして地を掻いたら、回り込んで横から噛みつく']],
    alias: { combo: 'comboTell', dashTurn: 'dashTell' } },
  { id: 'serpent', name: '大蛇', shape: 'snake', boss: true, kill: 'serpent', home: [-34, 58], sign: 'serpent',
    desc: '森の湖の主。人の胴ほどの太さの大蛇で、鹿を丸呑みにする。夕暮れには葦原の岸で日を浴びる。',
    where: '森の湖。葦のなぎ倒された岸から上がってくる。',
    drops: ['orochiScale', 'orochiFang', 'orochiShed'],
    tells: [['strikeTell', '鎌首を引いてS字に構え、口を開いたら飛びかかる。噛んだあとの頭が隙'],
      ['grabTell', '空振りの直後に頭を鳴らしたら巻きつき。捕まったら転がって振りほどく'],
      ['sweepTell', '尾を持ち上げて鳴らしたら薙ぎ払い。弧の外へ'],
      ['diveIn', '水に潜ったら航跡を見る。水面が泡立った所から飛び出す']],
    alias: { under: 'diveIn', burstTell: 'diveIn' } },
  { id: 'eagle', name: '大熊鷹', shape: 'raptor', boss: true, kill: 'eagle', home: [29.5, 111.8], sign: 'eagle',
    desc: '翼を広げると九メートルにもなる山の大鷹。焦げ茶の背に縞の胸、黒い冠羽。鹿をつかんで空から落とす。',
    where: '谷の入口の岩場。崖の上の岩棚に枝を積んだ巣がある。',
    drops: ['washiPlume', 'washiTalon', 'washiCrest'],
    tells: [['diveTell', '空で止まって翼をたたんだら急降下。地面の影が大きくなる所に落ちてくる。外れたら爪が地面に刺さって隙'],
      ['skimTell', '地面に暗い帯が走ったら、低く飛んで爪でさらう。帯から横へ外れる'],
      ['buffetTell', '地上で翼を高く振り上げて屈んだら、二度の羽ばたきの突風。正面から外れる'],
      ['beakTell', '首を引いて冠羽を立て、嘴を鳴らしたら突き。突いたあとの頭が隙'],
      ['grabTell', '急降下の空振りのあと正面にいると翼を跳ね上げてつかみにくる。持ち上げられたら転がる操作を連打'],
      ['rest', '何度か空から襲ったあと地に降りて息をつく。翼と頭を斬る好機。翼を斬り続けると地に落ちて飛べなくなる']],
    alias: { wingBreak: 'rest', diveRec: 'diveTell' } },
  { id: 'wolf', name: '狼', shape: 'wolf', kill: 'wolf', drops: ['wolfPelt'],
    desc: '群れで狩る灰色の狼。獲物を囲み、一頭ずつ身を低くして唸ってから噛みつく。', where: '谷の下りの斜面。巣のそばに群れでいる。' },
  { id: 'piglet', name: 'ウリ坊', shape: 'small', kill: 'piglet', drops: ['pigletMeat'],
    desc: 'トゲオイノシシの子。害はないが、傷つけると親が怒って駆けつける。', where: '森の広場のわきのやぶ。' },
  { id: 'crab', name: '沢ガニ', shape: 'crab', kill: 'crab', drops: ['crabShell'],
    desc: '硬い甲羅を正面に向けて横歩きする。両のはさみを上げたら挟みにくる。溜め斬りで裏返る。', where: '渓谷の浅瀬の砂利。' },
  { id: 'serow', name: 'カモシカ', shape: 'deer', kill: 'serow', drops: ['serowHorn'],
    desc: 'じっとこちらを見ている。近づきすぎると頭を下げ、一度だけ頭突きで突っこんでくる。', where: '高台の道を下りた砂利の岸。' },
  { id: 'juvenile', name: '淵ノ子', shape: 'newt', kill: 'juvenile', drops: ['juvenileSkin'],
    desc: '淵ヌシの子。浅い水にじっと伏せていて、水を鳴らす足音に寄ってくる。', where: '淵の手前の浅瀬。' },
  { id: 'deer', name: '鹿', shape: 'deer', kill: 'deer', drops: ['deerHide', 'deerAntler'],
    desc: '小さな群れで草を食む。人に気づくと警戒の声を上げ、群れごと跳ねて逃げる。', where: '森のあちこち、湖のほとり、渡し場の上の草地。' },
  { id: 'hare', name: '野兎', shape: 'hare', kill: 'hare', drops: ['hareFur'],
    desc: '近づくと地面に伏せて固まり、それからジグザグに駆け出す。一撃で仕留められる。', where: '森の草地や谷の斜面。' },
  { id: 'fox', name: '狐', shape: 'fox', kill: 'fox', drops: ['foxPelt'],
    desc: '好奇心が強く、ゆっくり歩く者のあとを離れてついてくる。走り寄ると消える。', where: '森の外れの草地、渓谷の州。' },
  { id: 'pheasant', name: '雉', shape: 'bird', kill: 'pheasant', drops: ['pheasantFeather'],
    desc: '地面をついばみ、近づくと歩いて離れ、間近で羽音を立てて飛び立つ。', where: '森の道沿いのやぶ、谷の草地。' },
  { id: 'bear', name: '熊', shape: 'bear', kill: 'bear', drops: ['bearPelt', 'bearClaw'],
    desc: '鼻を鳴らし、地面を叩いて警告する。下がれば見逃してくれる。近づくと屈んで突進してくる。', where: '森の奥、渓谷の浅瀬の向こう岸。' },
  { id: 'tanuki', name: '狸', shape: 'small', kill: 'tanuki', drops: ['tanukiPelt'],
    desc: '昼は寝ていて夕暮れに出てくる。打たれると死んだふりをして、それから逃げる。', where: '森の外れ、渓谷の州。' },
  { id: 'badger', name: '穴熊', shape: 'small', kill: 'badger', drops: ['badgerPelt'],
    desc: '土を掘っている。近くに居座ると唸って、低く短い突進をしてくる。', where: '森の奥、高台の岩棚のわき。' },
  { id: 'macaque', name: '猿', shape: 'ape', kill: 'macaque', drops: ['macaqueFur'],
    desc: '渓谷の猿の群れ。一頭ずつ立ち上がって小石を投げ、それから皆で跳ねて逃げる。', where: '渡し場の近くと高台の道沿いの崖。' },
  { id: 'heron', name: '青鷺', shape: 'heron', drops: [],
    desc: '浅い水をゆっくり歩き、魚を突く。近づくとしわがれた声で鳴いて飛び去る。', where: '森の湖の浅い岸、渓谷の浅瀬。' },
  { id: 'duck', name: '鴨', shape: 'duck', drops: [],
    desc: '湖の上に群れで浮いている。人が来ると泳いで離れ、水しぶきを上げて飛び立つ。', where: '森の湖の沖。' },
  { id: 'owl', name: '梟', shape: 'owl', drops: [],
    desc: '幹のそばの枝にとまっている。夕暮れになると首を回し、鳴きながら枝を移る。', where: '森の奥の木の上。' },
];
BOOK221.push(...AREA227_PAGES);
BOOK221.push(...BEAST233_PAGES);
BOOK221.push(...FISH_PAGES223);
BOOK221.push(...WILD236_PAGES);
BOOK221.push(...DESERT283_PAGES, ...LORD326_PAGES);
BOOK221.push(...CRAB331_PAGES);
if (SEAFIN335.on && COOK286.on && !CRAB331_PAGES[0].drops.includes(SEAFIN335.meat.id)) {
  CRAB331_PAGES[0].drops.push(SEAFIN335.meat.id);
  CRAB331_PAGES[0].dropNote = `大潮招きの身は一匹から${SEAFIN335.meat.n}つ（大鋏を割って倒せば${SEAFIN335.meat.broken}つ）。焚き火で焼くと潮招きの浜焼き：潜ったときの息が${SEAFIN335.breath}秒長く続く。浜の焚き火は海女の汐のそば。`;
}
BOOK221.push(...SEAFIN336_PAGES);
if (SEAFIN336.on && SEA329.on) for (const [id, w] of WHERE336) { const p = BOOK221.find((b) => b.id === id); if (p && !p.where.includes(w)) p.where += w; }
const where362 = (list) => { for (const [id, w] of list) { const p = BOOK221.find((b) => b.id === id); if (p && !p.where.includes(w)) p.where += w; } };
if (SEAFIN336.on && SEA329.on && SOUTH361.on) where362(SOUTH361.shore.where);
if (EDGE362.on && DESERT291.on) where362(EDGE362.where.filter(([id]) => id === 'heron' || (SEAFIN336.on && SEA329.on)));
export const BOOK_IDS = BOOK221.map((b) => b.id);
export const bookById = (id) => BOOK221.find((b) => b.id === id) || null;
export const bookByKill = (kind) => (typeof kind === 'string' ? BOOK221.find((b) => b.kill === kind) || null : null);
export function tellIdOf(page, state) {
  if (!page || !page.tells || typeof state !== 'string' || !state) return null;
  const a = page.alias && Object.hasOwn(page.alias, state) ? page.alias[state] : state;
  for (let i = 0; i < page.tells.length; i++) if (page.tells[i][0] === a) return a;
  return null;
}
export const MARKS221 = {
  'oni:trail': { page: 'onikuma', label: '大きな足跡', text: '熊の二倍はある足跡が森の奥へ続いていた。' },
  'oni:claw': { page: 'onikuma', label: '高く裂けた樹皮', text: '人の背よりはるか上で樹皮が裂けていた。鬼熊の縄張り。' },
  'oni:carcass': { page: 'onikuma', label: '食い荒らされた鹿', text: 'まだ新しい鹿の亡骸。持ち主は近くにいる。' },
  'serpent:shed': { page: 'serpent', label: '巨大な抜け殻', text: '人の胴ほどの太さの抜け殻。湖に何か大きなものが棲んでいる。' },
  'serpent:swath': { page: 'serpent', label: 'なぎ倒された葦', text: '太いものが水から這い上がった跡。ここから上がってくる。' },
  'eagle:feather': { page: 'eagle', label: '大きな風切羽', text: '腕ほどの長さの風切羽。とてつもなく大きな鳥がこの上を飛ぶ。' },
  'eagle:carcass': { page: 'eagle', label: '空から落ちた鹿', text: '岩に叩きつけられた鹿。谷の入口の崖に何かが巣くっている。' },
  'eagle:shadow': { page: 'eagle', label: '森をよぎる影', text: '大きな翼の影が森の上を通り、谷の入口の崖へ戻っていった。' },
  'eagle:eyrie': { page: 'eagle', label: '崖の上の巣', text: '谷の入口の崖の上に、太い枝を積んだ大きな巣。下の岩が白く汚れている。' },
  'apex:hollow': { page: 'apex', label: '苔むした祠', text: '杉の輪の奥の祠。狼ではない大きな足跡と、鹿の骨が散っていた。' },
  'nushi:pool': { page: 'nushi', label: '腹を引きずった跡', text: '淵の砂利浜に、太い腹を引きずった跡があった。' },
  'hihi:lair': { page: 'hihi', label: '散らばった岩', text: '岩棚に割れた岩と大きな毛が散らばっていた。' },
  'boar:wallow': { page: 'boar', label: 'ぬた場', text: '広場の泥のぬた場。木の幹に泥とトゲの擦り跡がある。' },
};
Object.assign(MARKS221, AREA227_MARKS);
Object.assign(MARKS221, BEAST233_MARKS);
Object.assign(MARKS221, TRAP264_MARKS);
Object.assign(MARKS221, HOUND269_MARKS);
Object.assign(MARKS221, OIKAKU260_MARKS);
Object.assign(MARKS221, WILD236_MARKS);
Object.assign(MARKS221, LORD326_MARKS);
Object.assign(MARKS221, CRAB331_MARKS);
Object.assign(MARKS221, BOAT248_MARKS);
Object.assign(MARKS221, RIVER253_MARKS);
Object.assign(MARKS221, ROCK244_MARKS);
Object.assign(MARKS221, FIX256_MARKS);
export const MARK_IDS = Object.keys(MARKS221);
export const NEAR_MARKS221 = [
  ['apex:hollow', -48, 85, 20],
  ['eagle:eyrie', 33.2, 121.6, 24],
  ['nushi:pool', 1, 268, 22],
  ['hihi:lair', 27, 208, 16],
  ['boar:wallow', -4.5, 62.5, 14],
];
if (AREA227.on) NEAR_MARKS221.push(...AREA227_NEAR_MARKS);
if (BEAST233.on) NEAR_MARKS221.push(...BEAST233_NEAR_MARKS);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const KILL_IDS = BOOK221.map((b) => b.id);
function clean(src) {
  const out = { fog: '', marks: [], seen: [], kills: {}, tells: {} };
  if (!isObj(src)) return out;
  if (typeof src.fog === 'string' && /^[A-Za-z0-9_-]*$/.test(src.fog)) {
    const bits = fogDecode(src.fog.slice(0, FOG_CHARS));
    if (fogCount(bits) > 0) out.fog = fogEncode(bits);
  }
  if (Array.isArray(src.marks)) {
    for (const m of src.marks) {
      if (out.marks.length >= MARK_IDS.length) break;
      if (!Array.isArray(m) || typeof m[0] !== 'string' || !MARK_IDS.includes(m[0]) || out.marks.some((q) => q[0] === m[0])) continue;
      const x = Number(m[1]), z = Number(m[2]);
      if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > MAX_COORD || Math.abs(z) > MAX_COORD) continue;
      out.marks.push([m[0], Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
    }
  }
  if (Array.isArray(src.seen)) for (const id of src.seen) if (typeof id === 'string' && BOOK_IDS.includes(id) && !out.seen.includes(id)) out.seen.push(id);
  if (isObj(src.kills)) {
    for (const id of KILL_IDS) {
      if (!Object.hasOwn(src.kills, id)) continue;
      const n = Math.floor(Number(src.kills[id]));
      if (Number.isFinite(n) && n > 0) out.kills[id] = Math.min(MAX_COUNT, n);
    }
  }
  if (isObj(src.tells)) {
    for (const b of BOOK221) {
      if (!b.tells || !Object.hasOwn(src.tells, b.id) || !Array.isArray(src.tells[b.id])) continue;
      const list = [];
      for (const t of src.tells[b.id]) if (typeof t === 'string' && b.tells.some((q) => q[0] === t) && !list.includes(t)) list.push(t);
      if (list.length) out.tells[b.id] = list;
    }
  }
  return out;
}
export function cleanMap221(src) {
  const c = clean(src);
  return c.fog || c.marks.length || c.seen.length || Object.keys(c.kills).length || Object.keys(c.tells).length ? c : null;
}
export function mapState221(src) {
  const c = clean(src);
  return { fog: fogDecode(c.fog), marks: c.marks, seen: c.seen, kills: c.kills, tells: c.tells };
}
export function mapSave221(st) {
  if (!st) return null;
  return cleanMap221({ fog: st.fog instanceof Uint8Array ? fogEncode(st.fog) : st.fog, marks: st.marks, seen: st.seen, kills: st.kills, tells: st.tells });
}
export function bookKills(st, id, ext) {
  const own = st && st.kills && Number.isFinite(st.kills[id]) ? st.kills[id] : 0;
  const more = ext && ext[id] && Number.isFinite(ext[id]) ? ext[id] : 0;
  return Math.max(own, more);
}
export function bookStanding(st, page, ext) {
  if (!page) return 0;
  if (bookKills(st, page.id, ext) > 0) return 3;
  if (st && st.seen && st.seen.includes(page.id)) return 2;
  if (st && st.marks && st.marks.some((m) => MARKS221[m[0]] && MARKS221[m[0]].page === page.id)) return 1;
  return 0;
}
