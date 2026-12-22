import { FREE218 } from './free218.js';
import { AREA227, AREA227_RESTS, AREA227_FORGES } from './area227-data.js';
import { WIDE281 } from './wide281.js';
import { DESERT291 } from './desert291.js';
import { SOUTH361 } from './south361.js';
import { RIDGE373 } from './ridge373.js';
import { WAY386 } from './way386.js';
export const FIELD218_PLACES = {
  rests: [
    { id: 'brook', name: '沢の渡り', at: [-2.6, 24.6], spot: [-1.2, 25.4], face: [1.6, 37] },
    { id: 'path', name: '森の小道', at: [-4.4, 46.1], spot: [-3.0, 46.5], face: [0, 60] },
    { id: 'vale', name: '谷の入口', at: [10.7, 108.9], spot: [9.3, 109.6], face: [5, 118] },
    { id: 'ford', name: '渡し場', at: [-0.6, 147.2], spot: [1.0, 147.8], face: [4, 153] },
    { id: 'ledge', name: '高台', at: [17.9, 195.4], spot: [16.8, 196.3], face: [16.3, 212] },
    { id: 'pool', name: '淵の手前', at: [17.6, 252.6], spot: [18.9, 253.0], face: [6, 266] },
    { id: 'lake', name: '湖のほとり', at: [-38.7, 34.3], spot: [-37.3, 33.7], face: [-40, 47], free: true },
    { id: 'glade', name: '倒木の空き地', at: [51.5, 35.0], spot: [50.1, 35.5], face: [44.5, 37.3], free: true },
  ].filter((r) => !r.free || FREE218.on).concat(AREA227.on ? AREA227_RESTS : [])
    .concat(WIDE281.on ? [WIDE281.rest] : [])
    .concat(DESERT291.on ? DESERT291.rests : [])
    .concat(SOUTH361.on ? SOUTH361.rests : [])
    .concat(RIDGE373.on ? [RIDGE373.rest] : [])
    .concat(WAY386.on ? [WAY386.rest] : []),
  forges: [
    { id: 'clearing', name: '古木の野鍛冶', at: [7.4, 95], forge: [5.4, 95.6], face: [8, 104] },
    { id: 'ford', name: '渡し場の野鍛冶', at: [11.2, 149.4], forge: [13.2, 148.0], face: [4, 153] },
  ].concat(AREA227.on ? AREA227_FORGES : []),
};
export const restKey = (id) => 'r:' + id;
export const forgeKey = (id) => 'f:' + id;
export const restById = (key) => {
  if (typeof key !== 'string' || !key.startsWith('r:')) return null;
  const id = key.slice(2);
  return FIELD218_PLACES.rests.find((r) => r.id === id) || null;
};
export function yawsToward(x, z, lx, lz) {
  const dx = lx - x, dz = lz - z;
  const camYaw = Math.atan2(-dx, -dz), facing = Math.atan2(dx, dz);
  return { camYaw: Number.isFinite(camYaw) ? camYaw : 0, facing: Number.isFinite(facing) ? facing : 0 };
}
export function restSpawn(state) {
  const r = state ? restById(state.rest) : null;
  if (!r) return null;
  const [x, z] = r.spot, y = yawsToward(x, z, r.face[0], r.face[1]);
  return { id: r.id, name: r.name, x, z, yaw: y.camYaw, facing: y.facing };
}
