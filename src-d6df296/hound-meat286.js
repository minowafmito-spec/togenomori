import { drops269 } from './hound269-data.js';
import { drops272 } from './hound272-data.js';
import { COOK286 } from './cook286-data.js';
export function houndDrops286(bayed, use272, fang, cook = COOK286, rand = Math.random) {
  const ids = use272 ? drops272(bayed, fang, rand) : drops269(bayed);
  if (cook.on) for (let i = 0; i < cook.drop.boar; i++) ids.push('boarMeat286');
  return ids;
}
