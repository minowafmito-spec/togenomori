const Q219 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const WILD219 = {
  on: !(Q219 && Q219.get('wild219') === '0'),
  extraLive: 15,
  duskAt: 0.4,
};
export const WILD219_ZONES = [
  { kind: 'tanuki', centre: [-30, 72], radius: 3, count: 1 },
  { kind: 'tanuki', centre: [36, 28], radius: 3, count: 1 },
  { kind: 'tanuki', centre: [-52, 30], radius: 3, count: 1 },
  { kind: 'badger', centre: [12, 80], radius: 3, count: 1 },
  { kind: 'badger', centre: [-20, 88], radius: 3, count: 1 },
  { kind: 'owl', centre: [-46, 66], radius: 8, count: 1 },
  { kind: 'owl', centre: [20, 72], radius: 8, count: 1 },
  { kind: 'owl', centre: [-20, 22], radius: 8, count: 1 },
  { kind: 'heron', centre: [-40, 59.2], radius: 3, count: 1, homeR: 4 },
  { kind: 'duck', centre: [-40, 48], radius: 5, count: 5 },
  { kind: 'macaque', centre: [-12, 150], radius: 5, count: 4 },
  { kind: 'heron', centre: [-6, 166], radius: 4, count: 1, homeR: 4 },
  { kind: 'tanuki', centre: [-6, 214], radius: 3, count: 1 },
  { kind: 'badger', centre: [18, 206], radius: 3, count: 1 },
  { kind: 'macaque', centre: [14, 226], radius: 5, count: 3 },
];
