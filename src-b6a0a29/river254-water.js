import * as THREE from 'three';
import { RIVER254, chuteSurf254, waterAttr254 } from './river254.js';
import { OIKAKU262, raceWater262 } from './oikaku260-data.js';
const f3 = (v) => Number(v).toFixed(3);
export function bakeWater254(g) {
  if (!RIVER254.on || !g || !g.attributes || !g.attributes.position) return false;
  const P = g.attributes.position, n = P.count, aR = new Float32Array(n * 4), N = g.attributes.normal;
  const e = 0.25;
  let bent = 0;
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), z = P.getZ(i);
    if (!(z > 140 && z < 200)) { aR[i * 4 + 1] = 99; waterAttr254(x, z, aR, i * 4); continue; }
    const dy = chuteSurf254(x, z);
    if (dy !== 0) {
      P.setY(i, P.getY(i) + dy); bent++;
      if (N) {
        const gx = (chuteSurf254(x + e, z) - chuteSurf254(x - e, z)) / (2 * e), gz = (chuteSurf254(x, z + e) - chuteSurf254(x, z - e)) / (2 * e);
        const l = Math.hypot(gx, 1, gz);
        if (Number.isFinite(l) && l > 0) N.setXYZ(i, -gx / l, 1 / l, -gz / l);
      }
    }
    waterAttr254(x, z, aR, i * 4);
  }
  const AW = g.attributes.aW;
  if (OIKAKU262.on && AW) {
    for (let i = 0; i < n; i++) {
      const rw = raceWater262(P.getX(i), P.getZ(i), AW.getX(i));
      if (!(rw > 0)) continue;
      const v = aR[i * 4];
      aR[i * 4] = Math.max(v, v + (OIKAKU262.water.v - v) * rw);
      aR[i * 4 + 3] = rw;
      RIVER254.n.race262 = (RIVER254.n.race262 || 0) + 1;
    }
  }
  for (let i = 0; i < aR.length; i++) if (!Number.isFinite(aR[i])) aR[i] = 0;
  g.setAttribute('aR', new THREE.BufferAttribute(aR, 4));
  P.needsUpdate = true;
  if (N) N.needsUpdate = true;
  g.computeBoundingBox(); g.computeBoundingSphere();
  RIVER254.n.bent = (RIVER254.n.bent || 0) + bent;
  return true;
}
export function patchWater254(sh) {
  if (!RIVER254.on || !sh) return false;
  const fs = sh.fragmentShader, at = fs.indexOf('diffuseColor.rgb = mix(wc,');
  if (at < 0 || fs.indexOf('vec2 w4G') < 0 || fs.indexOf('float ph1 =') < 0 || sh.vertexShader.indexOf('vW = aW;') < 0) return false;
  const F = RIVER254.ford, W2 = OIKAKU262.water;
  const race = OIKAKU262.on ? `
    float rw4 = clamp(vR.w, 0.0, 1.0);
    if (rw4 > 0.002) { U4 = vec2(${f3(W2.u[0])}, ${f3(W2.u[1])}); P4 = vec2(-U4.y, U4.x); d4 = q - vec2(${f3(W2.c[0])}, ${f3(W2.c[1])}); }
    float al = dot(d4, U4), ac = dot(d4, P4);
    float shal4 = max(1.0 - smoothstep(0.26, 0.62, depth), rw4 * ${f3(W2.white)});` : `
    float al = dot(d4, U4), ac = dot(d4, P4);
    float shal4 = 1.0 - smoothstep(0.26, 0.62, depth);`;
  const raceWhite = OIKAKU262.on ? `
    if (rw4 > 0.002) {
      float gw4 = v1n(q * 0.9 + vec2(0.0, -tt4 * 0.8) + 61.0);
      float gR4 = mix(smoothstep(0.32, 0.78, v1n(vec2(ac * 2.2 + gw4 * 1.7, (al - tt4 * 1.9) * 1.6) + 83.0)), 0.5, far4);
      white4 = mix(white4, amp4 * smoothstep(0.25, 0.95, sw4) * gR4 * (0.55 + 0.45 * gw4) * ${f3(W2.white)}, rw4);
      wc = mix(wc, vec3(${W2.pale.map(f3).join(', ')}), ${f3(W2.paleK)} * rw4 * (0.6 + 0.4 * gw4));
    }` : '';
  sh.vertexShader = sh.vertexShader.replace('attribute vec4 aW;', 'attribute vec4 aW;\nattribute vec4 aR;\nvarying vec4 vR;').replace('vW = aW;', 'vW = aW;\nvR = aR;');
  const block = `// RIVER254 the riffle's standing waves, white water, streaks and foam lines; the chutes' tongue and hydraulic
  {
    float v4 = vR.x, rk4 = smoothstep(0.95, 1.6, v4) * (1.0 - c184D), mv4 = smoothstep(0.7, 1.3, v4) * (1.0 - c184D);
    float tt4 = mod(t, 600.0), far4 = smoothstep(0.03, 0.12, px), fine4 = 1.0 - smoothstep(0.012, 0.05, px);
    vec2 U4 = vec2(${f3(F.u[0])}, ${f3(F.u[1])}), P4 = vec2(-U4.y, U4.x), d4 = q - vec2(${f3(F.c[0])}, ${f3(F.c[1])});${race}
    // the white water's grain: bubbles and holes a hand across, churned down the current (q seen along the flow)
    vec2 gq4 = vec2(ac * 7.0, (al - tt4 * 1.6) * 5.5);
    float grain4 = smoothstep(0.4, 0.62, v1n(gq4 + 17.0)) * (0.45 + 0.55 * smoothstep(0.3, 0.6, v1n(gq4 * 2.3 + vec2(41.0, -tt4 * 3.0))));
    grain4 = mix(grain4, 0.3, far4);
    // standing waves: crests across the flow, in trains over the stones, held in place (breathing a little)
    float pat4 = smoothstep(0.28, 0.68, v1n(vec2(ac * 0.5, al * 0.22) + 211.0));
    float wl4 = 1.05 + 0.3 * v1n(vec2(ac * 0.2, al * 0.1) + 7.0);
    float wph = (al + (v1n(vec2(ac * 0.45, al * 0.14) + 5.0) - 0.5) * 1.6) * 6.2832 / wl4 + 0.35 * sin(tt4 * 1.7 + ac * 0.9);
    float amp4 = rk4 * pat4 * (0.4 + 0.6 * shal4);
    w4G += U4 * cos(wph) * (6.2832 / wl4) * 0.06 * amp4 * (1.0 - 0.6 * far4);
    float sw4 = sin(wph);
    wc *= 1.0 - 0.18 * amp4 * (0.5 - 0.5 * sw4);
    // white broken water only on the crests over the shallow gravel
    float white4 = amp4 * shal4 * smoothstep(0.55, 0.95, sw4) * grain4 * 1.3;${raceWhite}
    // streaks along the flow, carried at the current's speed (two phases blended: no stretching forever)
    float T4 = 2.4, pA = fract(tt4 / T4), pB = fract(tt4 / T4 + 0.5), bw4 = abs(1.0 - 2.0 * pA);
    vec3 sA = w4nd(vec2(ac * 2.4, (al - pA * T4 * v4) * 0.3) + 301.0), sB = w4nd(vec2(ac * 2.4, (al - pB * T4 * v4) * 0.3) + 331.0);
    vec3 s4 = mix(sA, sB, bw4);
    float st4 = clamp(0.5 + (s4.x - 0.5) * 1.5, 0.0, 1.0);
    w4G += (P4 * s4.y * 2.4 + U4 * s4.z * 0.3) * 0.02 * mv4 * (1.0 - far4);
    wc *= 1.0 + (st4 - 0.5) * 0.3 * mv4;
    // thin broken foam lines riding the current, wandering across it, in patches
    float wa4 = (v1n(vec2(ac * 0.6, (al - pA * T4 * v4) * 0.25) + 401.0) - 0.5) * 0.9;
    vec3 lA = w4nd(vec2((ac + wa4) * 1.1, (al - pA * T4 * v4) * 0.16) + 77.0), lB = w4nd(vec2((ac + wa4) * 1.1, (al - pB * T4 * v4) * 0.16) + 97.0);
    float ln4 = mix(lA.x, lB.x, bw4), lm4 = smoothstep(0.62, 0.82, v1n(vec2(ac * 0.5, (al - pA * T4 * v4) * 0.4) + 501.0));
    float line4 = (1.0 - smoothstep(0.0, 0.022 + px * 1.4, abs(ln4 - 0.5))) * lm4 * mv4 * (0.4 + 0.6 * grain4) * (1.0 - smoothstep(0.04, 0.12, px));
    // the chutes: the glassy tongue above the lip, the white hydraulic at its foot, its foam trailing off
    float sv4 = vR.y, cw4 = clamp(vR.z, 0.0, 1.0);
    float tongue4 = cw4 * smoothstep(-3.2, -1.6, sv4) * (1.0 - smoothstep(0.25, 0.8, sv4));
    vec3 bo4 = w4nd(q * 3.2 + vec2(tt4 * 0.9, -tt4 * 0.7) + 151.0);
    float boil4 = bo4.x * 0.55 + v1n(q * 8.0 - vec2(tt4 * 1.4, tt4 * 0.6) + 9.0) * 0.45;
    float hyd4 = cw4 * smoothstep(0.55, 0.9, sv4) * (1.0 - smoothstep(1.5, 2.6, sv4));
    float trail4 = cw4 * smoothstep(1.8, 2.6, sv4) * (1.0 - smoothstep(2.6, 10.0, sv4));
    float hf4 = hyd4 * mix(smoothstep(0.36, 0.6, boil4) * (0.5 + 0.5 * grain4), 0.5, far4);
    float tf4 = trail4 * smoothstep(0.55, 0.8, v1n(vec2(ac * 1.6, (al - tt4 * 1.1) * 0.8) + 61.0)) * grain4;    w4G = w4G * (1.0 - 0.85 * tongue4) + bo4.yz * 2.4 * 0.04 * hyd4 * (1.0 - far4);
    v1H *= 1.0 - 0.85 * tongue4;
    wc *= 1.0 - 0.25 * tongue4;
    float add4 = max(max(white4, line4 * 0.5), max(hf4 * 0.95, tf4 * 0.6)) * (1.0 - tongue4);
    foam = clamp(max(foam * (1.0 - 0.9 * tongue4), add4), 0.0, 1.0);
  }
  `;
  sh.fragmentShader = fs.slice(0, at) + block + fs.slice(at);
  sh.fragmentShader = sh.fragmentShader.replace('varying vec4 vW; varying vec3 vWp;', 'varying vec4 vW; varying vec3 vWp; varying vec4 vR;');
  return true;
}
