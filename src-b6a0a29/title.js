export const TITLE_CAM = {
  dissolve: 2.2,
  fadeIn: 2.5,
  blend: 1.2,
  blendNear: 16,
  settle: { back: 2.6, up: 1.4 },
  clear: { ground: 0.8, fern: 0.6, collider: 0.75 },
  clearReach: 1.5,
  focusAhead: 9,
  amb: 0.6,
  embersNear: 26,
  beastLook: 0.75,
  beastEase: 1.2,
  shots: [
    { name: 'camp', len: 10, fov: 44, from: [9.6, 1.15, -2.0], to: [4.1, 1.0, -2.7],
      lookFrom: [1.5, 0.7, -1.5], lookTo: [-5.6, 1.1, -3.4] },
    { name: 'path', len: 11, fov: 50, path: [23, 33.5], x: 0.25, y: [1.45, 1.9], lookAhead: 12, lookY: [2.4, 3.3] },
    { name: 'clearing', len: 11, fov: 32, from: [-9.6, 2.2, 46.4], to: [-6.6, 2.5, 45.0], look: 'beast',
      lookAt: [0, 0.9, 60] },
    { name: 'ancient', len: 12, fov: 46, from: [0.6, 1.2, 75.6], to: [5.6, 7.2, 76.4],
      lookFrom: [5, 2.0, 86], lookTo: [5, 12.5, 86] },
  ],
};
const lerp = (a, b, u) => a + (b - a) * u;
export const titleEase = (u) => { const c = Math.min(1, Math.max(0, u)); return c + (c * c * (3 - 2 * c) - c) * 0.35; };
export function titlePose(shot, u, heightAt, pathX, out = { pos: [0, 0, 0], look: [0, 0, 0] }) {
  const e = titleEase(u);
  if (shot.path) {
    const z = lerp(shot.path[0], shot.path[1], e), x = pathX(z) + (shot.x || 0);
    out.pos[0] = x; out.pos[2] = z; out.pos[1] = heightAt(x, z) + lerp(shot.y[0], shot.y[1], e);
    const lz = z + shot.lookAhead, lx = pathX(lz);
    out.look[0] = lx; out.look[2] = lz; out.look[1] = heightAt(lx, lz) + lerp(shot.lookY[0], shot.lookY[1], e);
    return out;
  }
  for (let i = 0; i < 3; i += 2) out.pos[i] = lerp(shot.from[i], shot.to[i], e);
  out.pos[1] = heightAt(out.pos[0], out.pos[2]) + lerp(shot.from[1], shot.to[1], e);
  const lf = shot.look === 'beast' ? shot.lookAt : shot.lookFrom, lt = shot.look === 'beast' ? shot.lookAt : shot.lookTo;
  for (let i = 0; i < 3; i += 2) out.look[i] = lerp(lf[i], lt[i], e);
  out.look[1] = heightAt(out.look[0], out.look[2]) + lerp(lf[1], lt[1], e);
  return out;
}
export const yawOf = (dx, dz) => Math.atan2(-dx, -dz);
