import { PHONE362 } from './phone362.js';
const qs = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const SHADOW299 = { on: !qs || qs.get('shadow299') !== '0', box: 42, mapK: 1.25, edge: 0.1, pullMax: 30, oldBox: 32, oldAhead: 10, biasFar: 110 };
if (PHONE362.on) Object.assign(SHADOW299, PHONE362.sun);
const KEY = 'return mix( 1.0, shadow, shadowIntensity );';
export function patchShadow299(chunks) {
  if (!SHADOW299.on || !chunks) return false;
  const s = chunks.shadowmap_pars_fragment;
  if (typeof s !== 'string') return false;
  if (s.includes('e299')) return true;
  const g = s.indexOf('float getShadow('), i = g < 0 ? -1 : s.indexOf(KEY, g);
  if (i < 0) return false;
  chunks.shadowmap_pars_fragment = s.slice(0, i)
    + 'vec2 e299 = min( shadowCoord.xy, 1.0 - shadowCoord.xy );\n\t\treturn mix( 1.0, shadow, shadowIntensity * smoothstep( 0.0, ' + SHADOW299.edge.toFixed(3) + ', min( e299.x, e299.y ) ) );'
    + s.slice(i + KEY.length);
  if (PHONE362.on) {
    const t = chunks.shadowmap_pars_fragment, a = t.indexOf('#if defined( SHADOWMAP_TYPE_PCF )', g), b = t.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a);
    if (a > 0 && b > a) chunks.shadowmap_pars_fragment = t.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
			vec2 t4 = vec2( 1.0 ) / shadowMapSize, u4 = shadowCoord.xy * shadowMapSize + 0.5, f4 = fract( u4 ), b4 = ( floor( u4 ) - 0.5 ) * t4;
			shadow = mix( mix( texture2DCompare( shadowMap, b4, shadowCoord.z ), texture2DCompare( shadowMap, b4 + vec2( t4.x, 0.0 ), shadowCoord.z ), f4.x ),
				mix( texture2DCompare( shadowMap, b4 + vec2( 0.0, t4.y ), shadowCoord.z ), texture2DCompare( shadowMap, b4 + t4, shadowCoord.z ), f4.x ), f4.y );
		` + t.slice(b);
  }
  return true;
}
export function pull299(y) {
  if (!SHADOW299.on || !(y > 0.02) || !(y <= 1)) return 0;
  return Math.min(SHADOW299.pullMax, Math.max(0, SHADOW299.box - SHADOW299.oldBox) * Math.sqrt(1 - y * y) / y);
}
export function bias299(far) { return -0.0003 * (SHADOW299.on && far > SHADOW299.biasFar ? SHADOW299.biasFar / far : 1); }
