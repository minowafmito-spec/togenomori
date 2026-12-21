export const NEAR_SHADE = {
  bark: { fade: [9.0, 16.0], k: 0.95, up: 0.6, view: 0.8, clamp: [0.45, 1.45], sheen: 1.2, sky: [-0.05, 0.6] },
  rock: { fade: [9.0, 16.0], k: 0.8, up: 0.7, view: 0.7, clamp: [0.5, 1.4], sheen: 1.0, sky: [0.0, 0.7] },
};
export const NEAR_ROOT = {
  fade: [10.0, 16.0], mossH: 0.55, mossK: 0.85, mossSun: 0.35, soilH: 0.12, soilK: 0.8, soilCol: [0.055, 0.042, 0.03],
  splashH: 0.4, splashCell: 0.02, splashDens: [0.55, 0.0],
};
export const NEAR_RAIN = {
  bark: { fissDark: 0.3, fissGloss: 0.45, streak: [22, 0.7], streakDark: 0.22 },
  rock: { crackDark: 0.35, crackGloss: 0.5, footRise: 2.5 },
};
export const ND40 = {
  fadeB: [4.5, 7.5], fadeR: [4.5, 7.0], fadeBOld: [3.5, 6.0], fadeROld: [3.5, 5.5],
};
export function makeNearUniforms(THREE, wetUniform) {
  return {
    uNDNew: { value: 1 },
    uNDFadeB: { value: new THREE.Vector2(...ND40.fadeB) },
    uNDFadeR: { value: new THREE.Vector2(...ND40.fadeR) },
    uNDWet: wetUniform || { value: 0 },
  };
}
export const ND40_DECL = 'uniform float uNDNew; uniform vec2 uNDFadeB; uniform vec2 uNDFadeR; uniform float uNDWet;\n';
const f4 = (v) => v.toFixed(4);
const v3 = (a) => `vec3(${a.map(f4).join(', ')})`;
export const BARK71 = {
  key: 1,
  fade: [5.0, 8.0], pomPx: [2.5, 6.0], steps: 8, shSteps: 6, shadowK: 0.85, shadowSoft: 0.12, mossGloss: 0.4,
  species: {
    'Bark Pine': { depth: 0.034, plateCol: [0.19, 0.09, 0.05], plateK: 0.6, flakeCol: [0.34, 0.13, 0.06], flakeK: 0.6 },
    'Bark Sapling': { depth: 0.01 },
    'Bark Beech': { depth: 0.0025, scar: { cell: [0.42, 0.75], share: 0.25, eye: [0.026, 0.013], brow: [0.09, 0.4], dark: 0.3 } },
    'Bark Broadleaf': { k: 1.0, cell: [0.06, 0.3], jit: 0.9, fissW: 0.009, depth: 0.028, shoulder: 1.8, tilt: 0.14, tone: 0.24,
      crest: 0.3, crestTint: [1.0, 0.99, 0.95], fissCol: [0.34, 0.3, 0.26], fissAO: 0.5, shadow: 0.35,
      layer: 0, layerH: 0, layerFace: [1, 1, 1], layerLip: 0,
      grain: [110, 7], grain2: [36, 2.5], grainH: 0.0006, grain2H: 0.0016, grainK: 0.12, moss: 0.9, lich: 0.8,
      calm: 0.8, calmBump: 0.8, calmCol: [0.17, 0.148, 0.12] },
    other: { depth: 0.024 },
  },
  lich: { cell: 0.16, r: [0.012, 0.04], dens: [0.08, 0.2], h: [0.5, 4.0], col: [0.27, 0.29, 0.23], center: 0.9, rim: 1.08,
    orangeShare: 0.15, orange: [0.42, 0.24, 0.05], relief: 0.0008 },
  rock: {
    fade: [6.0, 9.0], decamo: 1.0, sideMossLift: 1.8, stoneTint: [1.0, 0.98, 0.94], edge: 0.22,
    lichCell: 0.13, lichDens: 0.42,
    litter: { cell: 0.022, share: 0.55, up: [0.55, 0.85], cave: 0.6, k: 0.85,
      cols: [[0.11, 0.06, 0.025], [0.2, 0.1, 0.03], [0.05, 0.035, 0.022], [0.16, 0.13, 0.06]] },
    contact: { h: 0.16, dark: 0.5, ao: 0.45, rough: 0.25 },
  },
};
export const B71_U = { uB71: { value: 1 } };if (typeof window !== 'undefined') {
  window.__bark71 = (m) => {
    if (m === undefined) m = B71_U.uB71.value ? 0 : 1;
    B71_U.uB71.value = m ? 1 : 0;
    return B71_U.uB71.value;
  };
}
export const B71_DECL = `uniform float uB71;
float b71Rosette(vec3 p, float cell, vec2 rr, float dens, float fp, out vec3 col, out vec3 g) {
  vec3 c = p / cell, ci = floor(c);
  vec3 o = (0.25 + 0.5 * ndHash3(ci + 17.0)) * cell;
  vec3 d = p - (ci * cell + o);
  float r = mix(rr.x, rr.y, ndH(ci + 23.0));
  float on = step(1.0 - dens, ndH(ci + 29.0));
  float dl = length(d);
  // lobed edge: a hashed wobble on the direction
  vec3 dn = d / max(dl, 1e-5);
  float lob = 0.85 + 0.15 * sin(dot(dn, vec3(13.0, 11.0, 17.0)) * (3.0 + 3.0 * ndH(ci + 31.0)) + ndH(ci + 37.0) * 6.28);
  float e = dl / (r * lob) + (ndNoiseD(p * 70.0 + 13.0).x - 0.5) * 0.9 + (ndNoiseD(p * 210.0 + 5.0).x - 0.5) * 0.35; // (BARK315) a crust with a torn edge, not a disc
  float aa = smoothstep(1.5, 3.5, r / fp);
  float ew = clamp(fp / r * 1.5, 0.04, 0.4);
  float cov = on * (1.0 - smoothstep(1.0 - ew, 1.0, e)) * aa;
  float orange = step(1.0 - ${f4(BARK71.lich.orangeShare)}, ndH(ci + 41.0));
  vec3 base = mix(${v3(BARK71.lich.col)}, ${v3(BARK71.lich.orange)}, orange) * (0.85 + 0.3 * ndH(ci + 43.0));
  float rim = smoothstep(0.55, 0.9, e);
  float ctr = 1.0 - smoothstep(0.0, 0.45, e);
  col = base * mix(1.0, ${f4(BARK71.lich.center)}, ctr * (1.0 - orange)) * (1.0 + rim * ${f4(BARK71.lich.rim - 1)});
  // a low dome: the gradient points outward (height falls toward the edge)
  g = -dn * (${f4(BARK71.lich.relief * 2)} * e / r) * cov * step(e, 1.0);
  return cov;
}
`;
export function barkPomGLSL(B) {
  const n = B.steps, m = B.shSteps;
  return `
              float b71X = ndV.x, b71Sgn = 1.0;
              {
                float pK = uB71 * fAA * (1.0 - smoothstep(${f4(B.fade[0])}, ${f4(B.fade[1])}, bNearDist)) * smoothstep(${f4(B.pomPx[0])}, ${f4(B.pomPx[1])}, shW / ndFp);
                if (pK > 0.01) {
                  vec3 pN = normalize(vNormal);
                  vec3 pE = normalize(vViewPosition);
                  pN *= dot(pN, pE) < 0.0 ? -1.0 : 1.0;
                  vec3 pB = vB71M * ndV.yzw;
                  pB -= pN * dot(pB, pN);
                  float pBl = length(pB);
                  if (pBl > 1e-4) {
                    pB /= pBl;
                    float pEn = max(dot(pE, pN), 0.18);
                    float pVs = -dot(pE, pB) / pEn;
                    float pD = b71D;
                    float dA = 0.0;
                    float u0 = 1.0 - clamp(ndV.x / shW, 0.0, 1.0);
                    float fA = -pD * u0 * u0;
                    float dHit = 0.0;
                    if (fA < 0.0) {
                      dHit = pD;
                      for (int i = 1; i <= ${n}; i++) {
                        float d = pD * float(i) / ${n}.0;
                        float u = 1.0 - clamp(abs(ndV.x + d * pVs) / shW, 0.0, 1.0);
                        float fv = d - pD * u * u;
                        if (fv >= 0.0) { dHit = mix(dA, d, fA / min(fA - fv, -1e-7)); break; }
                        dA = d; fA = fv;
                      }
                    }
                    float sHit = ndV.x + dHit * pVs;
                    b71X = mix(ndV.x, abs(sHit), pK);
                    b71Sgn = mix(1.0, sHit < 0.0 ? -1.0 : 1.0, pK);
                    #if NUM_DIR_LIGHTS > 0
                    {
                      vec3 pL = directionalLights[0].direction;
                      float pLn = dot(pL, pN);
                      float uH = 1.0 - clamp(abs(sHit) / shW, 0.0, 1.0);
                      float dH = pD * uH * uH;
                      if (pLn > 0.03 && dH > pD * 0.02) {
                        float pLs = dot(pL, pB) / pLn;
                        float occ = -1.0;
                        for (int i = 1; i <= ${m}; i++) {
                          float r = dH * float(i) / ${m}.0;
                          float u = 1.0 - clamp(abs(sHit + r * pLs) / shW, 0.0, 1.0);
                          occ = max(occ, (dH - r) - pD * u * u);
                        }
                        b71Shadow = smoothstep(0.0, pD * ${f4(B.shadowSoft)}, occ) * pK * ${f4(B.shadowK)};
                      }
                    }
                    #endif
                  }
                }
              }`;
}
export function beechScarGLSL(S) {
  return `
            // (big pass 71, BARK71 beech) eye-shaped branch scars with the drooping "moustache" arcs above
            {
              float scAA = uB71 * ndK;
              if (scAA > 0.0) {
                vec2 scCell = vec2(${f4(S.cell[0])}, ${f4(S.cell[1])});
                vec2 cyl = vec2(atan(vBarkPos.z, vBarkPos.x) * max(length(vBarkPos.xz) * vBarkScl, 0.05), ndP.y);
                vec2 cc = cyl / scCell;
                vec2 ci = floor(cc);
                float on = step(1.0 - ${f4(S.share)}, ndH(vec3(ci, 71.0)));
                vec2 d = (fract(cc) - 0.5 - (ndHash3(vec3(ci, 73.0)).xy - 0.5) * 0.4) * scCell;
                float sz = 0.7 + 0.6 * ndH(vec3(ci, 79.0));
                vec2 eye = vec2(${f4(S.eye[0])}, ${f4(S.eye[1])}) * sz;
                float e = length(d / eye);
                float aa = smoothstep(1.5, 3.5, eye.y / ndFp) * scAA * on;
                float ew = clamp(ndFp / eye.y, 0.08, 0.5);
                float rimE = smoothstep(0.55 - ew, 0.75, e) * (1.0 - smoothstep(1.0 - ew, 1.0, e));
                float inE = 1.0 - smoothstep(0.55 - ew, 0.65, e);
                // the brows: two arcs drooping outward from above the eye
                float bx = abs(d.x) / (${f4(S.brow[0])} * sz);
                float by = d.y - eye.y * 1.6 + bx * bx * ${f4(S.brow[1])} * eye.x * 3.0 * sz;
                float bw = max(0.0025 * sz, ndFp * 0.8);
                float brow = (1.0 - smoothstep(bw * 0.5, bw, abs(by))) * (1.0 - smoothstep(0.7, 1.0, bx)) * step(eye.x * 0.6 / (${f4(S.brow[0])} * sz), bx) * (0.0025 * sz / bw);
                float sk = max(rimE, brow * 0.8) * aa;
                diffuseColor.rgb *= 1.0 - sk * ${f4(S.dark)};
                diffuseColor.rgb *= mix(1.0, 0.8, inE * aa);
                barkAO *= 1.0 - sk * 0.3;
              }
            }`;
}
export function rockB71GLSL(R, L) {
  const lt = R.litter, ct = R.contact;
  return `
          // (big pass 71, BARK71.rock) coherent stone: the image's green blotches off the bare sides, worn fracture
          // edges catching the light, lichen rosettes, soil and leaf bits in the up-facing hollows, a damp dark contact band
          float b71Rk = uB71 * (1.0 - smoothstep(${f4(R.fade[0])}, ${f4(R.fade[1])}, length(vViewPosition)));
          float b71RockAO = 1.0, b71RockR = 0.0;
          if (b71Rk > 0.0) {
            float ndS = vRockScl;
            float bFp = max(max(length(ndOx), length(ndOy)) * ndS, 1e-5);
            vec3 bP = vRockPos * ndS + vRockSeed;
            float bY = vRockPos.y * ndS;
            float bBare = (1.0 - moss) * (1.0 - foot * 0.5);
            vec3 bG = vec3(0.0);
            // decamo: green-over-luminance of the bare stone pulled to a neutral warm grey of the same value
            {
              vec3 c = diffuseColor.rgb;
              float l = dot(c, vec3(0.3, 0.59, 0.11));
              // yellow-green chroma (the moss / algae tones: blue low, red near green), not the grey or the brown
              float green = clamp(((c.g - c.b) - abs(c.r - c.g) * 0.8 - 0.04 * l) / max(l, 0.02) * 2.5, 0.0, 1.0);
              float side = 1.0 - smoothstep(0.35, 0.75, gUp);
              // the moss blots on the steep sides too (the moss stays on the tops): grey stone of a lighter value there
              float dk = green * (1.0 - foot * 0.5) * mix(1.0 - moss, 1.0, side) * max(side, 0.75) * ${f4(R.decamo)} * b71Rk;
              diffuseColor.rgb = mix(c, vec3(l) * ${v3(R.stoneTint)} * mix(1.0, ${f4(R.sideMossLift)}, moss * side), dk);
            }
            // worn convex edges lifted (pale, a little smoother)
            diffuseColor.rgb *= 1.0 + hWear * bBare * ${f4(R.edge)} * b71Rk;
            b71RockR -= hWear * bBare * 0.08 * b71Rk;
            // lichen rosettes on bare stone (more on the sides and tops, none in the contact band)
            {
              vec3 lc, lg;
              float lv = b71Rosette(bP, ${f4(R.lichCell)}, vec2(${f4(L.r[0])}, ${f4(L.r[1])}), ${f4(R.lichDens)}, bFp, lc, lg);
              lv *= bBare * smoothstep(${f4(ct.h)}, ${f4(ct.h * 2.5)}, bY) * b71Rk;
              diffuseColor.rgb = mix(diffuseColor.rgb, lc * mix(1.0, rockAO, 0.5), lv * 0.9);
              bG += lg * b71Rk * bBare;
              b71RockR += lv * 0.04;
            }
            // litter: soil and leaf bits gathered in the up-facing hollows
            {
              float lUp = smoothstep(${f4(lt.up[0])}, ${f4(lt.up[1])}, gUp);
              float pn = ndNoiseD(bP * 5.0 + 3.0).x;
              float lPatch = smoothstep(0.66, 0.82, pn * 0.55 + hCave * ${f4(lt.cave)} + (1.0 - rockAO) * 0.7 + lUp * 0.1) * lUp * ${f4(lt.k)};
              if (lPatch > 0.01) {
                vec3 cc = bP / ${f4(lt.cell)}; vec3 ci = floor(cc);
                vec3 lh = ndHash3(ci + 91.0);
                float on = step(1.0 - ${f4(lt.share)}, lh.x);
                float ld = length((fract(cc) - 0.5) * vec3(1.0, 1.0, 1.0) * mix(vec3(1.0, 1.6, 1.0), vec3(1.6, 1.0, 1.0), lh.y));
                float aa = smoothstep(1.2, 3.0, ${f4(lt.cell)} / bFp);
                float leaf = on * (1.0 - smoothstep(0.3, 0.45, ld)) * aa;
                float pick = lh.z * 4.0;
                vec3 col = pick < 1.0 ? ${v3(lt.cols[0])} : pick < 2.0 ? ${v3(lt.cols[1])} : pick < 3.0 ? ${v3(lt.cols[2])} : ${v3(lt.cols[3])};
                vec3 soil = ${v3(lt.cols[2])} * (0.8 + 0.4 * pn);
                vec3 lcol = mix(soil, col * (0.85 + 0.3 * ndH(ci + 97.0)), mix(0.5, leaf, aa));
                diffuseColor.rgb = mix(diffuseColor.rgb, lcol, lPatch * b71Rk);
                b71RockAO *= 1.0 - lPatch * 0.2 * b71Rk;
                b71RockR += (0.95 - roughnessFactor) * lPatch * b71Rk;
              }
            }
            // contact: the damp dark band where the stone meets the ground
            {
              float cn = ndNoiseD(bP * 9.0 + 7.0).x;
              float cb = 1.0 - smoothstep(0.0, ${f4(ct.h)}, bY + (cn - 0.5) * ${f4(ct.h * 0.6)});
              diffuseColor.rgb *= 1.0 - cb * ${f4(ct.dark)} * b71Rk;
              b71RockAO *= 1.0 - cb * ${f4(ct.ao)} * b71Rk;
              b71RockR -= cb * ${f4(ct.rough)} * b71Rk;
            }
            // rain: the moss on the top glossier
            b71RockR -= moss * uNDWet * ${f4(BARK71.mossGloss)} * b71Rk;
            roughnessFactor = clamp(roughnessFactor + b71RockR, 0.2, 1.0);
            rockAO *= b71RockAO;
            ndGx += dot(bG, ndOx) * ndS; ndGy += dot(bG, ndOy) * ndS;
          }`;
}
export function shadeReliefGLSL(S, occ) {
  return `
  // (big pass 40, NEAR_SHADE) the sky / bounce light follows the relief; a faint sky sheen on the up-turned facets
  {
    float nsW = uNDNew * (1.0 - smoothstep(${f4(S.fade[0])}, ${f4(S.fade[1])}, length(vViewPosition)));
    if (nsW > 0.0) {
      vec3 nsV = normalize(vViewPosition);
      vec3 nsUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      vec3 nsN0 = normalize(vNormal);
      nsN0 *= dot(nsN0, normal) < 0.0 ? -1.0 : 1.0;
      vec3 nsL = normalize(nsUp * ${f4(S.up)} + nsV * ${f4(S.view)});
      float nsD = dot(normal, nsL) - dot(nsN0, nsL);
      float nsRel = clamp(1.0 + nsD * ${f4(S.k)}, ${f4(S.clamp[0])}, ${f4(S.clamp[1])});
      reflectedLight.indirectDiffuse *= mix(1.0, nsRel, nsW);
      #if NUM_HEMI_LIGHTS > 0
      {
        vec3 nsR = reflect(-nsV, normal);
        float nsSky = smoothstep(${f4(S.sky[0])}, ${f4(S.sky[1])}, dot(nsR, nsUp));
        float nsF = 0.04 + 0.96 * pow(1.0 - clamp(dot(normal, nsV), 0.0, 1.0), 5.0);
        float nsG = clamp(1.0 - material.roughness, 0.0, 1.0);
        reflectedLight.indirectSpecular += hemisphereLights[0].skyColor * (nsSky * nsF * nsG * nsG * ${f4(S.sheen)} * nsW * clamp(${occ}, 0.0, 1.0));
      }
      #endif
    }
  }
`;
}
export function barkRootGLSL(R, mossDark, mossLit, sunAway, withRoot = true) {
  return (withRoot ? `
          // (big pass 40, NEAR_ROOT) the trunk's foot: moss on the up-facing flare and low on the trunk, a ragged
          // soil line, soil splash specks above it; each fine feature fades by its size in pixels
          {
            float rtW = uNDNew * (1.0 - smoothstep(${f4(R.fade[0])}, ${f4(R.fade[1])}, bNearDist));
            float rtY = vBarkPos.y * vBarkScl;
            if (rtW > 0.0 && rtY < ${f4(Math.max(R.mossH, R.splashH) + 0.3)}) {
              vec3 rtP = vBarkPos * vBarkScl + vec3(vBarkRoot.x, 0.0, vBarkRoot.y) * 0.37;
              float rtFp = max(max(length(ndOx), length(ndOy)) * vBarkScl, 1e-5);
              vec3 rtWN = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
              float rtUp = smoothstep(0.08, 0.6, rtWN.y);
              float rtNorth = smoothstep(-0.3, 0.6, dot(normalize(rtWN.xz + vec2(1e-4)), vec2(${f4(sunAway[0])}, ${f4(sunAway[1])})));
              float rtN1 = barkN(rtP * vec3(3.0, 1.2, 3.0) + 211.0);
              float rtAA = 1.0 - smoothstep(0.3, 0.7, rtFp * 20.0);
              float rtN2 = mix(0.5, barkN(rtP * 20.0 + 213.0), rtAA);
              // moss: up-facing flare and the lowest band, ragged top
              float rtMossBand = 1.0 - smoothstep(${f4(R.mossH * 0.5)}, ${f4(R.mossH)}, rtY + (rtN1 - 0.5) * ${f4(R.mossH * 0.8)});
              float rtMoss = smoothstep(0.5, 0.62, rtN1 * 0.55 + rtN2 * 0.2 + rtUp * 0.45 + rtMossBand * 0.25) * max(rtMossBand, rtUp * 0.6);
              // soil line and splash
              float rtSoil = 1.0 - smoothstep(${f4(R.soilH * 0.35)}, ${f4(R.soilH)}, rtY + (rtN1 - 0.5) * ${f4(R.soilH * 0.9)} + (rtN2 - 0.5) * ${f4(R.soilH * 0.6)});
              vec3 rtSc = rtP / ${f4(R.splashCell)}; vec3 rtSi = floor(rtSc);
              float rtDens = mix(${f4(R.splashDens[0])}, ${f4(R.splashDens[1])}, smoothstep(0.0, ${f4(R.splashH)}, rtY));
              float rtSr = 0.2 + 0.25 * ndH(rtSi + 7.0);
              float rtSd = length(fract(rtSc) - (0.3 + 0.4 * ndHash3(rtSi + 11.0))) / rtSr;
              float rtSpAA = smoothstep(1.5, 3.0, ${f4(R.splashCell * 2)} * rtSr / rtFp);
              float rtSpl = step(1.0 - rtDens, ndH(rtSi + 3.0)) * (1.0 - smoothstep(0.7, 1.0, rtSd)) * rtSpAA;
              rtMoss *= (1.0 - rtSoil * 0.8) * mix(${f4(R.mossSun)}, 1.0, max(rtNorth, rtUp)) * ${f4(R.mossK)} * rtW;
              vec3 rtMC = mix(${v3(mossDark)}, ${v3(mossLit)}, smoothstep(0.2, 0.8, rtN1 * 0.5 + rtN2 * 0.5));
              diffuseColor.rgb = mix(diffuseColor.rgb, rtMC, rtMoss);
              float rtDK = max(rtSoil * ${f4(R.soilK)}, rtSpl * 0.8) * rtW * (1.0 - rtMoss * 0.7);
              diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(R.soilCol)} * (0.8 + 0.4 * rtN2), rtDK);
              barkAO *= 1.0 - rtSoil * 0.25 * rtW;
              ndSoil = rtDK; ndRootMoss = rtMoss;
            }
          }` : '') + `
          // (big pass 40, NEAR_RAIN) water held in the fissures and run-off streaks down the trunk
          if (uNDWet * uNDNew > 0.001) {
            float rnK = uNDWet * uNDNew * (1.0 - smoothstep(${f4(R.fade[0])}, ${f4(R.fade[1])}, bNearDist));
            vec3 rnP = vBarkPos * vBarkScl + vec3(vBarkRoot.x, 0.0, vBarkRoot.y) * 0.53;
            float rnFp = max(max(length(ndOx), length(ndOy)) * vBarkScl, 1e-5);
            float rnAA = 1.0 - smoothstep(0.3, 0.6, rnFp * ${f4(NEAR_RAIN.bark.streak[0])});
            float rnS = smoothstep(0.55, 0.75, barkN(rnP * vec3(${f4(NEAR_RAIN.bark.streak[0])}, ${f4(NEAR_RAIN.bark.streak[1])}, ${f4(NEAR_RAIN.bark.streak[0])}) + 231.0)) * rnAA;
            ndWetK = rnK * max(ndFissW, rnS * 0.7);
            diffuseColor.rgb *= 1.0 - rnK * (ndFissW * ${f4(NEAR_RAIN.bark.fissDark)} + rnS * ${f4(NEAR_RAIN.bark.streakDark)});
          }
`;
}
