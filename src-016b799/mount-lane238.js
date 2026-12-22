export function ageLane238(s, lane, dt, released) {
  lane.cool = Math.max(0, lane.cool - dt);
  lane.look = Math.max(0, lane.look - dt);
  s.laneT = Math.max(0, s.laneT - dt);
  if (s.laneT > 0) return;
  s.laneSide = 0;
  s.laneOn = false;
  if (released) lane.on = false;
}
