export const flag363 = (search) => !/[?&]touch363=0\b/.test(search || '');
export const TOUCH363 = { on: flag363(typeof location !== 'undefined' ? location.search : ''),
  drag: { start: 10, lock: 70 },
  kitEvery: 0.25,
};
const USE = '光るボタン';
const WATER = /もぐ|潜|泳|水面|ひとかき|浮く|浮き上|海の底|上がる/;
const HORSE = /常歩|速歩|馬/;
export function word363(key, line = '') {
  const k = String(key).trim();
  switch (k) {
    case 'F': return USE;
    case 'T': return '縄'; case 'R': return '跳ぶ'; case 'J': case '左クリック': return '斬'; case '左クリック長押し': return '斬を長押し';
    case 'Space': return WATER.test(line) ? '浮く' : '回避';
    case 'C': return HORSE.test(line) ? '常歩' : WATER.test(line) ? '潜る' : 'かがむ';
    case 'Shift': return '端まで倒す'; case 'W': return '上へ倒す'; case 'S': return '下へ倒す'; case 'A': return '左'; case 'D': return '右'; case 'WASD': return 'スティック';
    case 'Y': return '弓'; case 'U': return '灯'; case 'V': return '罠'; case 'K': return '行け'; case 'L': return '待て'; case 'N': return '呼ぶ'; case 'B': return '口笛';
    case 'G': case 'X': return '画面下のボタン'; case 'Enter': return '食べる';
    case 'M': return '地図'; case 'I': return '持ち物'; case 'O': return '設定'; case 'H': return '操作'; case 'Esc': return '≡';
    case 'Tab': case '中クリック': return 'ロック';
    case 'Q': case 'E': case '←': case '→': case '右ドラッグ': case 'マウス': return '画面の右側をなぞる';
    case 'ホイール': return '';
    default: return /^[0-9]$/.test(k) ? '' : k;
  }
}
const K = (s) => '(?<![A-Za-z0-9])' + s + '(?![A-Za-z0-9])';
const R = (s, to) => [new RegExp(s, 'g'), to];
const RULES = [
  R('クリック／ ?Enter で', 'タップで'),
  R('アイコンをクリックで(.{0,14}?)（獣をクリックで全部）／ ?' + K('F'), 'アイコンをタップで$1（獣をタップで全部）'),
  R('アイコンをクリックで(.{0,14}?)／ ?' + K('F'), 'アイコンをタップで$1'),
  R(K('K') + ' ?行け ?・ ?' + K('L') + ' ?待て ?・ ?' + K('N') + ' ?呼ぶ', '「行け」「待て」「呼ぶ」で指図する'),
  R('数字キーで作る・V / Esc で閉じる', '行を押すと作る'),
  R('（' + K('C') + ' でかがむ）', ''), R('（' + K('Y') + ' で弓）', ''),
  R('幹へ W、または R で', '幹へ向かって倒すか、「跳ぶ」で'),
  R('W を離して', 'スティックを離して'),
  R('W・S で上下、A・D で', 'スティックの上下で昇り降り、左右で'),
  R('持ち替え、(長押しで|長く押して)', '持ち替え、「斬」を$1'),
  R('左クリック長押し', '「斬」を長押し'), R('左クリック', '「斬」'), R('Tab・中クリック', '「ロック」のボタン'), R('中クリック', '「ロック」'),
  R('右ドラッグ', '画面の右側をなぞる'), R('クリック', 'タップ'),
  R(K('WASD') + ' ?で', 'スティックで'), R(K('WASD'), 'スティック'),
  R(K('W') + ' ?で', 'スティックを上へ倒して'), R(K('W') + ' ', '上へ倒して'),
  R(K('A') + ' ?[/／・]? ?' + K('D') + ' ?で', '左右で'), R(K('A') + ' ?[/／・]? ?' + K('D') + ' ?', '左右で'),
  R(K('S') + ' ?で', '下へ倒して'), R(K('S') + ' ', '下へ倒して'),
  R(K('Shift') + ' ?(?:で|を押すと|を押している間(?:は)?)', '端まで倒すと'), R(K('Shift') + ' ?', '端まで倒すと'),
  R(K('C') + ' ?でかがむと', '「かがむ」を押すと'), R(K('C') + ' ?でかがむ', '「かがむ」を押す'),
  R(K('T') + ' ?で縄を', '「縄」を'), R(K('T'), '「縄」'), R(K('R'), '「跳ぶ」'), R(K('J'), '「斬」'),
  R(K('B') + ' ?の?口笛で', '「口笛」で'), R(K('B') + ' ?長押し', '「口笛」長押し'), R(K('B'), '「口笛」'),
  R(K('K'), '「行け」'), R(K('L'), '「待て」'), R(K('N'), '「呼ぶ」'), R(K('Y'), '「弓」'), R(K('U'), '「灯」'), R(K('V'), '「罠」'),
  R(K('Enter') + ' ?で(.{0,16}?)食べる', '「食べる」のボタンで$1食べる'), R(K('Enter') + ' ?で', 'タップで'),
  R(K('[GX]'), '画面下のボタン'),
  R(K('M') + ' ?地図', '「地図」'), R(K('M'), '「地図」'), R(K('I') + ' ?持ち物', '「持ち物」'), R(K('I'), '「持ち物」'), R(K('O') + ' ?設定', '≡の設定'), R(K('O'), '≡の設定'), R(K('H'), '≡の「操作」'),
  R(K('Esc'), '≡'), R(K('Tab'), '「ロック」'),
  R(K('F') + ' ?(?=乗る|降りる|拾う|話す|釣る|休む)', USE + 'で'), R(K('F'), USE),
];
const FIRST = [
  R('口笛（' + K('B') + '）', '「口笛」'), R('待て（' + K('L') + '）、呼ぶ（' + K('N') + '）', '「待て」「呼ぶ」'),
  R('「Space 回避」', '「回避」'), R(' ?と H 操作', ''), R(' ?[(（]Esc[)）]', ''), R('Esc で再開', ''),
  R(K('C') + ' ?で常歩', '「常歩」でゆっくり歩く　'),
];
const ANY = /[A-Z]|クリック|ドラッグ|数字キー/;
const GAP = /([\u3041-\u30ff\u4e00-\u9fff\u3001\u3002\u300c\u300d\uff08\uff09\uff0f\u2261]) +(?=[\u300c\u300d\u3041-\u30ff\u4e00-\u9fff\uff08\uff0f])/g;
const memo = new Map();
export function say363(text) {
  if (typeof text !== 'string' || !ANY.test(text)) return text;
  const was = memo.get(text);
  if (was !== undefined) return was;
  let s = text;
  for (const [re, to] of FIRST) s = s.replace(re, to);
  if (WATER.test(s)) s = s.replace(new RegExp(K('C') + ' ?(?=を|で)', 'g'), '「潜る」').replace(new RegExp(K('Space') + ' ?', 'g'), '「浮く」');
  else if (HORSE.test(s)) s = s.replace(new RegExp(K('C') + ' ?', 'g'), '「常歩」');
  s = s.replace(new RegExp(K('Space') + ' ?', 'g'), '「回避」').replace(new RegExp(K('C') + ' ?(?=を)', 'g'), '「かがむ」');
  for (const [re, to] of RULES) s = s.replace(re, to);
  if (s !== text) s = s.replace(GAP, '$1').replace(/\u3000{2,}/g, '\u3000').replace(/\u3000+$/, '');
  if (memo.size > 600) memo.clear();
  memo.set(text, s);
  return s;
}
const CODE363 = { G: 'KeyG', X: 'KeyX', V: 'KeyV', C: 'KeyC', B: 'KeyB', M: 'KeyM', I: 'KeyI', Y: 'KeyY', U: 'KeyU', K: 'KeyK', L: 'KeyL', N: 'KeyN', H: 'KeyH', O: 'KeyO', Enter: 'Enter', Esc: 'Escape' };
export const code363 = (key) => CODE363[key] || (/^[1-9]$/.test(key) ? 'Digit' + key : '');
const pmemo = new Map();
export function prompt363(html) {
  if (typeof html !== 'string' || !html) return html;
  const was = pmemo.get(html);
  if (was !== undefined) return was;
  const src = html.replace(/<kbd>F<\/kbd>／<kbd>左クリック<\/kbd> ?長押しで巻く/g, '「巻く」を長押し').replace(/<kbd>A<\/kbd>\s*<kbd>D<\/kbd>/g, '<kbd>AD</kbd>');
  const part = src.split(/<kbd[^>]*>([^<]*)<\/kbd>/);
  let out = say363(part[0]);
  for (let i = 1; i < part.length; i += 2) {
    const k = part[i].trim(), rest = part[i + 1] || '', m = /^([\s／・]*(?:動くと)?)([^\u3000<]*)([\s\S]*)$/.exec(rest), code = CODE363[k];
    if (code) out = out.replace(/\u3000+$/, '') + '<button type="button" data-k363="' + code + '">' + (m[2].trim() || word363(k)) + '</button>' + m[3];
    else if (k === 'Shift') out += '端まで倒すと' + rest.trimStart();
    else if (k === 'W') out += '上へ倒して' + rest.trimStart();
    else if (k === 'AD') out += '左右で' + rest.trimStart();
    else if (k === 'S') out += '下へ倒して' + rest.trimStart();
    else if (k === 'T' || k === 'R' || k === 'Space') out += '「' + word363(k, html) + '」' + rest.trimStart();
    else out += rest.trimStart();
  }
  if (pmemo.size > 300) pmemo.clear();
  pmemo.set(html, out);
  return out;
}
const USE363 = [['を置く', '置く'], ['を回収', '回収'], ['降りて', '降りる'], ['に乗る', '乗る'], ['引き上げる', '引く'], ['夜支度', '夜支度'], ['手当て', '手当て'], ['掲示板', '見る'], ['削る', '削る'], ['を外す', '外す'], ['を取る', '取る'], ['待つ', '待つ'], ['眺める', '眺める'], ['飲む', '飲む']];
export const use363 = (prompt) => { for (const [a, w] of USE363) if (prompt.includes(a)) return w; return '調べる'; };
export function kit363(s) {
  const out = [], put = (id, label, code, on = false) => out.push({ id, label, code, on: !!on });
  if (s.riding) put('walk', '常歩', 'KeyC', s.walking);
  if (!s.riding && !s.aboard && !s.swim) {
    if (s.bow) put('bow', s.bowHeld ? '鉈' : '弓', 'KeyY', s.bowHeld);
    if (s.crouchable) put('crouch', s.crouch ? '立つ' : 'かがむ', 'KeyC', s.crouch);
    if (s.light) put('light', '灯', 'KeyU', s.lit);
    if (s.trap) put('trap', '罠', 'KeyV', s.placing);
  }
  if (s.dog) { put('dogGo', '行け', 'KeyK'); put('dogStay', '待て', 'KeyL'); put('dogCome', '呼ぶ', 'KeyN'); }
  if (s.horse && !s.riding && !s.aboard) put('horse', '口笛', 'KeyB');
  if (s.food) put('eat', '食べる', 'Enter');
  return out;
}
export const HELP363 = [
  ['移動', '画面の左半分に指を置いて倒す。端まで倒すと走る'],
  ['見回す', '画面の右半分をなぞる。「斬」や「縄」を押したままでもなぞれる'],
  ['斬る', '「斬」を押して離す。長く押すほど溜まり、重い一撃になる'],
  ['避ける', '「回避」。転がっている間は当たらない'],
  ['跳ぶ・登る', '「跳ぶ」。崖や岩や木へ向かって倒し続けると登る。登っている間は「回避」で手を離す'],
  ['鉤縄', '「縄」を押している間は狙い、離すと投げる。崖の縁では縄で降りる'],
  ['狙い続ける', '「ロック」で獣を画面にとらえ続ける。もう一度押すか、大きくなぞると外れる'],
  ['拾う・話す・調べる', '近づくと右下に出る光るボタン。落ちた素材は、上に出る印を押しても拾える'],
  ['道具', '左上の「道具」を開くと、持っている物のボタンが並ぶ（かがむ・弓・灯・罠・犬・口笛・携行食）'],
  ['弓', '「弓」で持ち替え、「斬」を長押しで引き絞り、そのままなぞって狙い、離して射る'],
  ['泳ぐ', '深い水では泳ぐ。「潜る」と「浮く」は押している間だけ'],
  ['馬', '光るボタンで乗る・降りる。端まで倒すと駆け足。「口笛」で呼ぶ'],
  ['丸木舟', '光るボタンで乗る・降りる。上へ倒して漕ぎ、左右で向きを変え、下へ倒して止める'],
  ['料理', '焚き火や燻し棚のそばで、画面の下に出るボタン'],
  ['地図・休む', '左上の「地図」。道沿いの焚き火で光るボタンを押すと、記録して体力が戻る'],
  ['一時停止', '左上の「≡」（設定・操作・遊びやすさ）'],
];
