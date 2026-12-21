import { AREA227 } from './area227-data.js';
import { ARENA } from './valley-data.js';
const OBJ230 = {
  ravine: { text: '湯の沢の裂け目<br><small style="letter-spacing:0">上れば湯気の立つ湯の沢、下れば淵の砂利浜</small>', target: null },
  marsh: { text: '湯の沢<br><small style="letter-spacing:0">湯守の小屋の焚き火で休める。裂け目を下れば淵へ戻る</small>', target: null },
};
export function pastBasin230(x, z) {
  if (!AREA227.on || !Number.isFinite(x) || !Number.isFinite(z)) return null;
  if (Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius + 1) return null;
  if (!(z > ARENA.centre[1] + 6)) return null;
  return z < AREA227.entry[1] - 2 ? OBJ230.ravine : OBJ230.marsh;
}
