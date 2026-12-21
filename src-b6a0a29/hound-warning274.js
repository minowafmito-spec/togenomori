const bearings = ['正面', '右前', '右', '右後ろ', '背後', '左後ろ', '左', '左前'];
function bearing(dx, dz, fx, fz) {
  if (dx * dx + dz * dz < 0.01) return '足元';
  const angle = Math.atan2(fx * dz - fz * dx, fx * dx + fz * dz);
  return bearings[(8 + Math.round(angle * 4 / Math.PI)) % 8];
}
function attack(state) {
  switch (state) {
    case 'chargeTell': case 'feint98': case 'charging': return '突進';
    case 'backstep': case 'goreTell': case 'gore': return '突き';
    case 'sweepTell': case 'sweep': return '薙ぎ';
    case 'kickTell': case 'kick': return '蹴り';
    case 'scoopTell': case 'scoop': return 'かち上げ';
    default: return '';
  }
}
export function houndWarning274(h, fx, fz, forest, bed, lastHit = '') {
  let text = '';
  if (forest?.alive && forest.root.visible && !forest.attackHit) {
    const move = attack(forest.state);
    if (move) text = bearing(forest.pos.x - h.x, forest.pos.z - h.z, fx, fz) + '・森の猪が' + move;
  }
  if (bed.state === 'tellH' || (bed.state === 'chargeH' && !bed.hitOnce)) {
    if (text) text += '<br>';
    text += bearing(bed.x - h.x, bed.z - h.z, fx, fz) + '・寝屋の猪が突進';
  }
  return text && lastHit ? text + '<br>' + lastHit : text || lastHit;
}
