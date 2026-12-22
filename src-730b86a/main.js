import './net370.js';
import * as THREE from 'three';
import { loadAssets, part } from './assets.js';
import { buildWorld, LAYOUT, heightAt, CAM_FOLIAGE, SIGN74, brook65At, resolveCircle, walkBounds218, lakeDepthAt218, WADE65 } from './world.js';
import { Hunter, WEAPON_FEEL, GATHER, GRIME, FORGE58_POSE, GORE72, CARVE81, FLOW100, SLASH102 } from './hunter.js';
import { Beast, BEAST_SCALE, JOLT, DEATH, RUSH, CHARGE89, FELL91, RAGE, LIFE, WOUNDS, FLEE, SEP, REMATCH98, capsulePush, capsuleClear } from './beast.js';
import { buildTrailSigns } from './signs.js';
import { Particles, BladeTrail, Shockwaves, HitFlash, BloodDecals, BloodTrail, BLOOD_TRAIL, GroundScars, SLASH, KILL, IMPACT, TRAIL61, TRAIL220, impactStop, makeChargeWarning, makeChargeRing, floatText, dustRing } from './fx.js';
import { sfx, sfxGain, unlockAudio, setVolume, setAmbienceLevel, hush363 } from './audio.js';
import { TITLE_CAM, titlePose, titleEase, yawOf } from './title.js';
import { createCraftUI, CRAFT76 } from './craft.js';
SLASH.audio = sfxGain;
import {
  ITEMS, WEAPONS, BEAST, swingDamage, hitstopFor, rollDrops, createInventory, addItem, canCraft, craft, beastHpFor,
  createLevels, maxLevel, weaponPower, weaponName, nextReforgeRecipe, canReforge, reforge,
} from './rules.js';
import { serialize, deserialize, defaultState, SAVE_KEY } from './save.js';
import { QUALITY, makeResolutionGovernor } from './quality.js';
import { install253, warm253, unwarm253, batchMats253 } from './perf253-view.js';
import { install226 } from './perf226.js';
import { SHADER236, install236, instance236 } from './shader236.js';
import { SETTINGS, saveSettings, RES_OPTIONS, SHADOW_OPTIONS, TEX_OPTIONS, HELP_OPTIONS, volume01 } from './settings.js';
import { SET345, PREY345, holder345, lockR345, lockRank345, aimPrey345, aimK345, keep345, EASE345, fogFor345, fogSet345 } from './set345.js';
import { SET338 } from './set338.js'; import { createSet338 } from './set338-ui.js';
import { TOUCH363, prompt363, use363 } from './touch363.js';
import { createTouch363 } from './touch363-ui.js';
import { Birds } from './birds.js';
import { makePost } from './post.js';
import { makeSky353 } from './sky353.js';
import { air360 } from './cliff360.js';
import { AIR359, lensFrame359 } from './air359.js';
import { PHONE362 } from './phone362.js';
import { LITE378, TEXT378, makeSlow378 } from './lite378.js';
import { build362, frame362, install362, walk362, load362, pump362, wake362, ready362 } from './phone362-view.js';
import { makeCull359, buildWood359 } from './cull359.js';
import { makeRange355 } from './range355.js';
import { bakePan358 } from './pan358.js';
import { RIPPLE358, ripples358 } from './ripple358.js';
import { WEATHER, weatherForHunt, makeWeather, wetMaterials, makeRain, WX_UNIFORMS, WX_WORLD } from './weather.js';
import { buildValley } from './valley.js';
import { LEDGE387, top387, step387, under387 } from './ledge387.js';
import { rockSeg236, inRock236, ROCK236, rockOut387 } from './valley.js';
import { CAM236, spheresSeg236, ease236, logSpheres236 } from './cam236.js';
import { SWIM238, swimInfo238 } from './swim238.js';
import { DIVE330, LIVE330, diveLens330 } from './dive330.js';
import { createDive330 } from './dive330-view.js';
import { joinDive330 } from './dive330-join.js';
import { createLife330 } from './dive330-life.js';
import { cleanDive330 } from './dive330-data.js';
import { waterAt238, swimFx238 } from './world.js';
import { createNushi } from './nushi.js';
import { createHunt170 } from './hunt170.js';
import { createHihi } from './hihi.js';
import { createHunt182, HIHI_ICONS } from './hunt182.js';
import { createOni220, ONI_ICONS, hidden220 } from './oni220.js';
import { ONI_ITEMS } from './rules.js';
import { valleyOpen } from './valley-data.js';
import { valleyWall238 } from './valley-data.js';
import { desertFrame281 } from './wide281-view.js';
import { desertOpen281 } from './wide281.js';
import { OUT297, outerSave297, outerLoad297, outerReset297, RIDGES302, ridgeTop302 } from './land297-run.js';
import { createOuter297 } from './land297-view.js';
import { SEA329, TIDE329, inSea329, seaK329, tideSet329 } from './sea329.js';
import { createSea329 } from './sea329-view.js';
import { SOUTH361, inSouth361, climb361 } from './south361.js';
import { createSouth361 } from './south361-view.js';
import { on348 } from './head348.js';
import { seaSound329 } from './sea329-audio.js';
import { createBoat329, pair329 } from './boat329-view.js';
import { SPRING302, shade302, springDepth302 } from './spring302.js';
import { createSpring302 } from './spring302-view.js';
import { CARAVAN305 } from './desert305-data.js';
import { createCaravan305, clothKit305 } from './desert305.js';
import { TRAIL307 } from './trail307-data.js';
import { createTrail307 } from './trail307.js';
import { createHide314 } from './hide314.js';
import { SPIRE316 } from './spire316.js';
import { createSpire316 } from './spire316-view.js';
import { createKeep319 } from './keep319-view.js';
import { createShrine311 } from './shrine311.js';
import { OUTER298, line298 } from './outer298.js';
import { createPlay298 } from './outer298-play.js';
import { createMap298, pagedTab298 } from './outer298-map.js';
import { DESERT291, desertOpen291, rimDes291 } from './desert291.js';
import { FREE218, free218Blocked, free218Bounds, rimRise218 } from './free218.js';
import { VERT238, setEnv238, vertCam238, readout238 } from './vert238.js';
import { REACH240, measureTops240, flood240, maskLines240, maskSteep240, dropSteep240, reachNear240, reachTop240, bankHint240, lensBad240, lensPick240, readout240 } from './reach240.js';
import { buildLimbs247 } from './rope247-view.js';
import { supportH238, probeLedge238 } from './vert238.js';
import { valleyGrid, valleyWaterLevel } from './valley-data.js';
import { CLIMB294, treedState294, treedStep294, boltTo294, readout294 } from './climb294.js';
import { VRC238, jolt295 } from './vert238.js';
import { SHADOW299, patchShadow299, pull299, bias299 } from './shadow299.js';
import { seeFrame299 } from './see299.js';
import { atHome299, forest299 } from './home299.js';
import { wedgeState299, unwedge299, turnKeys299, WEDGE299 } from './wedge299.js';
import { SIGHT299, sight299 } from './sight299.js';
import { STEADY299, state299, keep299, hold299, level299, tilt299 } from './steady299.js';
import { valleySteep294 } from './valley-data.js';
import { WILD165 } from './beast.js';
import { AREA227, area227Grid } from './area227-data.js';
let valley = null;
import { makeCritters, CRITTER_ICONS } from './critters.js';
import { CRITTER_ITEMS } from './rules.js';
import { HIHI_ITEMS } from './rules.js';
import { createTally } from './rules.js';
import { tallyKill, BRANCH_ITEMS } from './rules.js';
import { TEMPER203, temperedDue, temperedHp, boarKillInfo, boarEmberCores } from './branch203.js';
import { hudOwner223, fighter223, setSignHold225 } from './boss223.js';
import { CRAFT219, hidden219 } from './craft219.js';
import { createApex220, APEX220_ICONS } from './apex220.js';
import { hidden220 as hiddenApex220 } from './apex220-data.js';
import { createSerpent221 } from './serpent221.js';
import { SERPENT_ICONS, SERPENT_IDS, hiddenSerpent221 } from './serpent221-data.js';
import { SERPENT_ITEMS } from './rules.js';
import { createEagle222 } from './eagle222.js';
import { EAGLE_ICONS, EAGLE_IDS, hiddenEagle222 } from './eagle222-data.js';
import { createTraits223 } from './trait223.js';
import { REVISIT234, OLD234, oldDue234, oldHp234, oldTusks234, weather234, hiddenRevisit234 } from './revisit234-data.js';
import { REVISIT258, bladeMul258 } from './revisit258-data.js';
import { EAGLE_ITEMS } from './rules.js';
import { createQuestState, onKill as questOnKill } from './quests.js';
import { createQuestUI } from './quest-ui.js';
import { createField218, FIELD218 } from './field218.js';
import { createInv218 } from './inv218.js';
import { restSpawn } from './field218-data.js';
import { createStory218, STORY218 } from './story218.js';
import { storyState } from './story218-data.js';
import { createStory223 } from './story223.js';
import { createArea227 } from './area227.js';
import { card340, cardMesh340 } from './area229.js';
import { buildFar340 } from './far340.js';
import { ridgeOpen373, ridgeSide373 } from './ridge373.js';
import { buildRidge373 } from './ridge373-view.js';
import { bank386, reach386 } from './way386.js';
import { AREA227_ICONS, AREA227_ITEMS, GAMA_IDS, hiddenArea227, area227State } from './area227-data.js';
import { createTrap264 } from './trap264.js';
import { TRAP264, TRAP264_IDS, TRAP264_ICONS, trap264State } from './trap264-data.js';
import { createHound269 } from './hound269.js';
import { HOUND269, hound269State, genzoLines269 } from './hound269-data.js';
import { HOUND274, fPick274 } from './hound274-data.js';
import { createBow275 } from './bow275.js';
import { BOW276 } from './bow276-data.js';
import { createDesert285 } from './desert285.js';
import { createCook286, cookTab286 } from './cook286.js';
import { COOK286, cook286State, COOK286_ICONS, LIVE286, fxKind286 } from './cook286-data.js';
import { createLord326 } from './lord326.js';
import { LORD326, LORD326_ICONS, LORD326_IDS } from './lord326-data.js';
import { createCrab331 } from './crab331.js';
import { CRAB331, CRAB331_ICONS, CRAB331_IDS, clean331, hiddenCrab331 } from './crab331-data.js';
import { createUra332 } from './ura332.js';
import { URA332, cleanUra332 } from './ura332-data.js';
import { SEAFIN335, breath335 } from './seafin335-data.js';
import { createBay335 } from './seafin335-bay.js';
import { SEAFIN336 } from './seafin336-data.js';
import { createLife336 } from './seafin336.js';
import { createPrints344 } from './sand344.js';
import { createDesert283 } from './desert283.js';
import { DESERT283, desert283State, DESERT283_ICONS } from './desert283-data.js';
import { createNight279 } from './night279.js';
import { NIGHT280 } from './night280-data.js';
import { makeMirror284 } from './night284-mirror.js';
import { NIGHT279, night279State, nightPreset279, NIGHT279_IDS, NIGHT279_ICONS } from './night279-data.js';
import { BOW275, bow275State, yaheiLines275 } from './bow275-data.js';
import { TRAP265, gonrokuLines265 } from './trap265-data.js';
import { loadTrap265 } from './trap265-view.js';
import { createOikaku260 } from './oikaku260.js';
import { hiddenOikaku260, OIKAKU260, OIKAKU261, oikaku260State } from './oikaku260-data.js';
import { createBeast233 } from './beast233.js';
import { BEAST233_ICONS, BEAST233_ITEMS, STAG_IDS, hiddenBeast233, beast233State } from './beast233-data.js';
import { createWild236 } from './wild236.js';
import { WILD236_ICONS, WILD236_IDS, hiddenWild236 } from './wild236-data.js';
import { hiddenGenzo226, genzoGrant226 } from './genzo226.js';
import { STORY223, story223State } from './story223-data.js';
import { createMap221 } from './map221.js';
import { MAP221 } from './map221-data.js';
import { createFish223, fishTab223 } from './fish223.js';
import { FISH227, critterThreat227, fishUse227, pickF227, fPrompt227 } from './fish227.js';
import { fx233Init, fx233Release, fx233CritterHit } from './fx233.js';
import { float234 } from './fx234.js';
import { UX232, lensInCrown232 } from './ux232.js';
import { QAFIX235, tickFirstHunt235, capsuleOnLine235, rockLift235 } from './qafix235.js';
import { ARMOR229, ARMOR as ARMOR229_DEF, createArmor229 as armorState229, cleanArmor229 } from './armor229-data.js';
import { createArmor229UI } from './armor229.js';
import { QUEST231, QUEST231_IDS, createQuest231 as quest231State, cleanQuest231, hiddenQuest231 } from './quest231-data.js';
import { createQuest231UI } from './quest231.js';
import { QUEST232 } from './quest232-data.js';
import { createQuest232 } from './quest232.js';
import { createMount238 } from './mount238.js';
import { MOUNT238 } from './mount238-data.js';
import { LOOK242, terrainSeg242 } from './look242.js';
import { ROPE241, ropeCam241, ropeLook241, readout241, hintAnchor241, findRappel241, anchor241 } from './rope241.js';
import { ROPE243, TEACH243, teach243, teachLoad243, teachSave243, readout243, points243 } from './rope243.js';
import { buildPlaces243 } from './rope243-view.js';
import { ROCK244, ROCK244_MARKS, onLookout244, readout244 } from './rock244.js';
import { loadRock244 } from './rock244-view.js';
import { CRAG245, CRAG245_MARK, rise245, flag245, onTop245, cragState245, cragSave245, viewState245, viewStep245, viewYaw245, nestItem245, teachNow245, readout245 } from './crag245.js';
import { loadCrag245, seatCrag245, dressCrag245, foam245 } from './crag245-view.js';
import { createRope241View } from './rope241-view.js';
import { EDGE362 } from './coast361.js';
import { ROPE247, readout247, swimText247 } from './rope247.js';
import { LAND247 } from './rope247-land.js';
import { TREE295 } from './tree295-data.js';
import { TREE327, perch327 } from './tree327.js';
import { createReach295 } from './tree295-rig.js';
import { LIMB249, ALOFT249, partAt249, limbState249, findOf249, findItem249, viewOf249, camChest249, readout249 } from './limb249.js';
import { loadLimb249, buildLimb249 } from './limb249-view.js';
import { HORSE241, fight241 } from './horse241.js';
import { HORSE247 } from './horse247.js';
import { FIX252, ROPE252, frame252, fishSpot252, readout252 } from './fix252.js';
import { FIX256, readout256, limbNear256 } from './fix256.js';
import { BOAT248, cleanBoat248 } from './boat248.js';
import { createBoat248 } from './boat248-view.js';
import { RIVER253 } from './river253.js';
import { createRiver253, pairBoats253 } from './river253-view.js';
import { createSea303, pairSea303 } from './sea303-view.js';
import { MOVE239, info239 } from './move239.js';
const $ = (id) => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({ antialias: QUALITY.level === 'high' || PHONE362.on });
const sky353 = makeSky353(renderer, { low: QUALITY.level === 'low', mid: !!QUALITY.mid338 });
const range355 = makeRange355(renderer, { low: QUALITY.level === 'low', mid: !!QUALITY.mid338 });
range355.warm();
bakePan358(renderer, QUALITY.level === 'low');
if (RIPPLE358.on) ripples358(QUALITY.level === 'low');
const resGov = makeResolutionGovernor(renderer);
const slow378 = LITE378.flag && !PHONE362.on && !/[?&]q=/.test(location.search) && (Number(SETTINGS.slow378) || 0) < LITE378.slow.told ? makeSlow378(LITE378.slow) : null;
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = QUALITY.softShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
install226(renderer);
install236(renderer.getContext());
window.__shader236 = SHADER236;
const LIGHT = {
  exposure: 1.04, exposureOld: 1.1, sun: 4.4, hemi: 0.5, hemiDeep: 0.12, hemiGround: 0x3a3020, shadowBox: 32, shadowAhead: 10, fogFar: 85, fogFarDeep: 12,
  shaftCamp: 0.2, shaftOpen: 0.22, shaftDeep: 1,
};
if (patchShadow299(THREE.ShaderChunk)) { LIGHT.shadowBox = SHADOW299.box; LIGHT.shadowAhead = 0; QUALITY.shadowMap = Math.round(QUALITY.shadowMap * SHADOW299.mapK); }
else SHADOW299.on = false;
document.body.prepend(renderer.domElement);
const post = makePost(renderer, { before: () => { sky353.tick(); range355.tick(); }, enabled: QUALITY.level !== 'low', msaa: QUALITY.level === 'high' && !QUALITY.mid338, ao: QUALITY.level === 'high' && !QUALITY.mid338 });
renderer.toneMappingExposure = post.enabled && !post.gradeOld ? LIGHT.exposure : LIGHT.exposureOld;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fb6b8);
scene.fog = new THREE.Fog(0x9fb6b8, 28, 85);
const FOG_CAMP = new THREE.Color(0x86a0a0), FOG_FOREST = new THREE.Color(0x6f8c8a);
const SUN_CAMP = new THREE.Color(0xfff0d8), SUN_FOREST = new THREE.Color(0xffe2b0);
const SUN_OFFSET = new THREE.Vector3(24, 26, 13);
const SHADOW_FWD = new THREE.Vector3();
const sky = new THREE.Mesh(new THREE.SphereGeometry(250, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  uniforms: { uHorizon: { value: new THREE.Color() }, uZenith: { value: new THREE.Color(0x4f7aa8) },
    uSun: { value: SUN_OFFSET.clone().normalize() }, uTime: { value: 0 } },
  vertexShader: `varying vec3 vDir;
    void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
  fragmentShader: `uniform vec3 uHorizon, uZenith, uSun; uniform float uTime; varying vec3 vDir;
    float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
    void main() {
      vec3 d = normalize(vDir);
      float up = max(d.y, 0.0);
      // (round-5: 0.02-0.55 left the gaps between crowns, 10-30 deg up, at the pale horizon colour: white sky)
      vec3 col = mix(uHorizon, uZenith, smoothstep(0.0, 0.3, up));
      vec2 cp = d.xz / (up + 0.12) * 1.4 + vec2(uTime * 0.012, uTime * 0.004);
      float c = smoothstep(0.48, 0.78, fbm(cp)) * smoothstep(0.03, 0.25, up);
      vec3 cloud = mix(vec3(0.56, 0.6, 0.64), vec3(0.82, 0.82, 0.8), smoothstep(0.5, 0.9, fbm(cp + 4.0)));
      col = mix(col, cloud, c * 0.8);
      float s = max(dot(d, uSun), 0.0);
      col += vec3(1.0, 0.85, 0.6) * (pow(s, 12.0) * 0.18 + pow(s, 200.0) * 0.6) * (1.0 - c * 0.6);
      gl_FragColor = vec4(col * 1.12, 1.0); // (1.3 blew the gaps between the crowns out to white) post.js tone-maps the sky with the scene now: lifted so it stays as clear as before
      #include <colorspace_fragment>
    }`,
}));
sky.renderOrder = -1;
sky.frustumCulled = false;
scene.add(sky);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 300);
const hemiLight = new THREE.HemisphereLight(0xd8e6ff, LIGHT.hemiGround, LIGHT.hemi);
scene.add(hemiLight);
const sun = new THREE.DirectionalLight(0xfff0d8, LIGHT.sun);
sun.castShadow = true;
sun.shadow.mapSize.set(QUALITY.shadowMap, QUALITY.shadowMap);
Object.assign(sun.shadow.camera, { left: -LIGHT.shadowBox, right: LIGHT.shadowBox, top: LIGHT.shadowBox, bottom: -LIGHT.shadowBox, near: 1, far: 110 });
sun.shadow.bias = -0.0003;
sun.shadow.normalBias = 0.03;
const SUN_AXIS_Z = SUN_OFFSET.clone().normalize();
const SUN_AXIS_X = new THREE.Vector3(0, 1, 0).cross(SUN_AXIS_Z).normalize();
const SUN_AXIS_Y = SUN_AXIS_Z.clone().cross(SUN_AXIS_X);
function setSun(dir, dist, far) {
  SUN_AXIS_Z.set(dir[0], dir[1], dir[2]).normalize();
  const pl299 = pull299(SUN_AXIS_Z.y); dist += pl299; far += 2 * pl299;
  SUN_OFFSET.copy(SUN_AXIS_Z).multiplyScalar(dist);
  SUN_AXIS_X.set(0, 1, 0).cross(SUN_AXIS_Z).normalize();
  SUN_AXIS_Y.copy(SUN_AXIS_Z).cross(SUN_AXIS_X);
  sky.material.uniforms.uSun.value.copy(SUN_AXIS_Z);
  if (Math.abs(sun.shadow.camera.far - far) > 0.01) { sun.shadow.camera.far = far; sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = bias299(far); }
}
const SHADOW_TEXEL = (2 * LIGHT.shadowBox) / QUALITY.shadowMap;
scene.add(sun, sun.target);
post.light = sun;
install253(renderer, { scene, camera, sun });
addEventListener('resize', () => {
  resGov.reset();
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});
const keys = new Set();
const mouse = { left: false, right: false };
let dodgeBuf = 0;
let ropeBuf241 = 0, ropeHeld241 = false;
let jumpBuf238 = 0;
const W299 = wedgeState299();
const sightH302 = (x, z) => { const g = heightAt(x, z); return x > OUT297.x0 && RIDGES302.length ? Math.max(g, ridgeTop302(x, z)) : g; };
const G299 = { s: 0, lift: 0, up: 0, by: false };
const T299 = { o: 0 };
const S299 = state299();
const cam = { yaw: Math.PI, pitch: 0.38, dist: 6, trauma: 0, fovPunch: 0, target: new THREE.Vector3(),
  occSwing: 0, occGoal: 0, userTurn: false, turnIdle: 9,
  turnAcc: 0 };
const FIX190 = { on: !/[?&]fix190=0/.test(location.search), mineSide: -1, mineAll: 3.6, rockPad: 0.3, bankMin: 4.0, npcTop: 1.85 };
const GROUND195M = { on: !/[?&]ground195=0/.test(location.search),
  mine: { side: 2.85, back: 0.55, height: 1.75, lookK: 0.5, veinY: 0.6, first: 0 },
  side: { zone: [72, 106], clear: 1.0, big: 0.9, min: 2.2 } };
const MINE198 = { on: !/[?&]mine198=0/.test(location.search),
  az: [40, 55, 70, 85, 100], dist: 3.0, height: 1.9, ray: 16, fan: [-38, -19, 0, 19, 38],
  side: 0.25, sideAz: 75, sideW: 60, pref: 0.03, minOpen: 0.3,
  lookK: 0.3, veinY: 0.6, lookUp: 0.15, inRate: 3.6, outRate: 3.2,
  lift: 3.0, chestY: 1.2, shadeRay: 25, shadeOnly: true };
const GROUND200M = { on: GROUND195M.on && !/[?&]ground200=0/.test(location.search), lens: 1.9 };
const FIX208M = { on: !/[?&]fix208=0/.test(location.search), lowExp: 0.4 };
const CAM204 = { on: !/[?&]cam204=0/.test(location.search),
  mine: { out: [12, 24, 36, 50], dist: [3.0, 2.5, 2.0], height: 1.8, maxRise: 0.8, alongMin: 9, side: 1,
    ray: 16, fan: [-30, -15, 0, 15, 30], wall: 0.35, sep: 9, sepW: 0.3, veinPad: 0.9, pref: 0.3,
    lookK: 0.5, veinY: 0.6, lookUp: 0.1, inRate: 3.2, outRate: 3.2 },
  rock: { need: 1.8, clearPad: 0.4, fightW: 0.05, maxSwing: 1.7, lockSwing: 0.9, steps: 12, min: 1.2, headY: 1.6, maxLift: 1.4, lift: 0.6, rate: 14, downRate: 5 } };
const CAM209 = { on: !/[?&]cam209=0/.test(location.search),
  fade: { fightW: 0.3, reach: 7, near: 3.5, beastGap: 1.5, k: 1.5, body: 0.9, hold: 1.25 },
  pin: { delay: 0.15, maxSwing: 3.0, steps: 20, swingRate: 6, swingMax: 3.2, lensMax: 3.5 } };
const cam209 = { pin: false, lowT: 0, pins: 0, ld: 9, fight: { on: false, x: 0, z: 0, body: 0 } };
const CAM213 = { on: !/[?&]cam213=0/.test(location.search),
  min: 1.45, hMin: 0.45, over: [0, 0.35, 0.7, 1], sideStep: 0.45, sideSteps: 5, sideH: 1.0, part: 0.6, maxUp: 2.4,
  rate: 40, downRate: 5, aRate: 9, aMax: 4.5, cut: 1.0, pinDelay: 0.05, pre: 1.3 };
const cam213 = { off: { a: { x: 0, v: 0 }, h: { x: 0, v: 0 }, v: { x: 0, v: 0 } }, side: 1, base: 9, prev: 9, pred: 9, n: 0, fails: 0, cuts: 0, up: false,
  dbg: { want: 0, blocked: 0, soft: 0, desired: 0, hard: 0, occ: 0, swing: 0, goal: 0, center: 0, pitch: 0 } };
const LIFT216M = { pitch: 0.55, dist: 3.8, rate: 6 };
const lift216 = { w: { x: 0, v: 0 }, peak: 0 };
const CAM217 = { on: !/[?&]cam217=0/.test(location.search),
  arm: 0.5, near: 4.5, far: 7, hold: 0.6, after: 0.7, headNdc: 0.68, hunterNdc: 0.8, headNdcY: 0.6, hunterNdcY: 0.9, rate: 14, maxRate: 3.2, wRate: 12,
  turnRate: 1.1, turnDead: 0.45, pitch: 0.1, turnFree: 0.12 };
const cam217 = { w: { x: 0, v: 0 }, sx: { x: 0, v: 0 }, sy: { x: 0, v: 0 }, hold: 0, brk: 0, acc: 0, free: false, live: false, n: 0, hits: 0, head: new THREE.Vector3() };
let uiOpen = false;
let set338 = null;
let touch363 = null;
let field218 = null, inv218 = null;
let story218 = null;
let fish223 = null;
let story223 = null;
const HUD = { obText: null, obT: 0, invT: 0, invKey: '', got: null, gotT: 0, helpT: 0, markOp: 0 };
const HELP_AUTO_S = 45;
const HUD108 = {
  on: new URLSearchParams(location.search).get('hud108') !== '0', firstS: 20, pinS: 14, learnS: 12,
  fresh: !SETTINGS.hints108, firstT: 0, open: false, openT: 0, fightT: 0,
  full: null, keyHide: null, hint: null, stFull: null, obDim: null,
};
const HINT108 = {
  release: '離して斬る',
  dodge: '<kbd>Space</kbd> 回避',
  swing: '<kbd>左クリック長押し</kbd><span class="tonly108">斬を長押しで</span> 溜め → 離して斬る',
};
if (HUD108.on) document.body.classList.add('hud108');
function toggleHelp108() {
  if (!FIX252.on) { HUD108.open = !HUD108.open; HUD108.openT = HUD108.open ? HUD108.pinS : 0; return; }
  if (HUD108.full && HUD108.brief) { HUD108.open = true; HUD108.openT = HUD108.pinS; HUD108.h252 = true; }
  else if (HUD108.full) { HUD108.open = false; HUD108.openT = 0; HUD108.h252 = true; FIX252.n.helpClose++; }
  else if ((SETTINGS.help || 'auto') === 'on') HUD108.h252 = false;
  else { HUD108.open = true; HUD108.openT = HUD108.pinS; HUD108.h252 = true; }
  if (HUD108.fresh && HUD108.firstT < HUD108.firstS) { HUD108.firstT = HUD108.firstS; saveSettings({ hints108: 1 }); }
}
addEventListener('keydown', (e) => {
  if (G.forging && FORGE58.on) {
    if (e.code === 'Tab' || e.code === 'Space') e.preventDefault();
    if (!e.repeat) skipForge();
    return;
  }
  if (e.code === 'Tab' && started && !uiOpen) { e.preventDefault(); if (!e.repeat) toggleLock(); return; }
  if (e.repeat) { return; }
  if (G.forging && e.code === 'Escape') { skipForge(); return; }
  if (G.c81 && G.c81.phase === 'carve' && e.code !== 'KeyF') skipCarve81('key');
  keys.add(e.code);
  if (e.code === 'Space') { dodgeBuf = 0.18; e.preventDefault(); }
  if (e.code === 'KeyR' && VERT238.on) jumpBuf238 = 0.15;
  if (FIX252.on && /^(KeyR|Space|KeyJ)$/.test(e.code) && boat248 && boat248.aboard && started && !uiOpen && !G.forging) boatSay252();
  if (e.code === 'KeyF') interact();
  if (HUD108.on && started && !uiOpen && (e.code === 'KeyH' || e.key === '?')) toggleHelp108();
  if (e.code === 'KeyI') { if (inv218) openInv218(); else HUD.invT = Math.max(HUD.invT, 3); }
  if (e.code === 'KeyM' && map221 && inv218) openInv218('p');
  if (e.code === 'KeyB' && mount238 && started && !uiOpen && !G.forging) mount238.whistle();
  if (e.code === 'KeyC' && mount238 && mount238.riding && started && !uiOpen && !G.forging) mount238.toggleWalk();
  if (e.code === 'KeyG' && started && !uiOpen && !G.forging && !(cook286 && cook286.key()) && fish223) fish223.cook();
  if (cook286 && started && !uiOpen && !G.forging) { if (e.code === 'KeyX') cook286.cycle(); else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.defaultPrevented) cook286.eatHunt(); }
  if (e.code === 'Escape' && FISH227.on && fish223 && fish223.busy && started && !uiOpen && !G.forging) { fish223.cancel(); return; }
  if (e.code === 'Escape' && set338 && set338.esc()) return;
  if (e.code === 'Escape') { if ($('settings').style.display === 'grid') closeSettings(); else closeCraft(); }
  if (e.code === 'KeyO') { if ($('settings').style.display === 'grid') closeSettings(); else openSettings(); }
  unlockAudio();
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'KeyT' && ROPE241.on) ropeBuf241 = 0.2; });
addEventListener('blur', () => { ropeHeld241 = false; ropeBuf241 = 0; });
addEventListener('blur', () => { keys.clear(); mouse.left = mouse.right = false; resetTouch(); });
renderer.domElement.addEventListener('mousedown', (e) => { if (e.button === 1) { e.preventDefault(); if (started && !uiOpen && !G.forging) toggleLock(); } });
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
renderer.domElement.addEventListener('pointerdown', (e) => {
  unlockAudio();
  if (G.forging && (e.pointerType === 'touch' || e.button === 0 || FORGE58.on)) { e.preventDefault(); skipForge(); return; }
  if (e.pointerType === 'touch') { touchDown(e); return; }
  if (set338 && set338.canvasDown(e)) return;
  if (e.button === 0 && valley && valley.dialogOpen && valley.dialogue.asking) return;
  if (e.button === 0 && valley && valley.dialogAdvance()) return;
  if (e.button === 0 && !(set338 && set338.locked()) && clickCarcass(e)) return;
  if (e.button === 0) mouse.left = true;
  if (e.button === 2) { mouse.right = true; renderer.domElement.setPointerCapture(e.pointerId); }
});
addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') return;
  if (e.button === 0) mouse.left = false;
  if (e.button === 2) mouse.right = false;
});
const touch = { on: false, move: new THREE.Vector2(), run: false };
const stick = { id: null, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0, acc: 0 };
const tap = { id: null, x: 0, y: 0, t: 0 };
const STICK_R = 60, STICK_DEAD = 8;
let atkId = null;
let use227 = null;
function setTouchUI(on) {
  if (touch.on === on) return;
  touch.on = on;
  document.body.classList.toggle('touch', on);
  if (touch363) touch363.apply(on);
  if (!on) resetTouch();
}
function resetTouch() {
  stick.id = look.id = null;
  touch.move.set(0, 0); touch.run = false;
  $('tStick').style.display = 'none';
  if (atkId !== null) { atkId = null; mouse.left = false; $('tAtk').classList.remove('on'); }
  use227 = null;
}
if (matchMedia('(pointer: coarse)').matches) setTouchUI(true);
addEventListener('touchstart', () => setTouchUI(true), { capture: true, passive: true });
const fingersDown = () => stick.id !== null || look.id !== null || atkId !== null;
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && !fingersDown()) setTouchUI(false);
  if (G.forging && FORGE58.on) { skipForge(); e.preventDefault(); e.stopPropagation(); }
}, true);
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY) && !fingersDown()) setTouchUI(false); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.clear(); mouse.left = mouse.right = false; resetTouch(); if (G.forging) finishForgeNow('hidden'); } });
addEventListener('pagehide', () => { if (G.forging) finishForgeNow('pagehide'); });
function touchDown(e) {
  setTouchUI(true);
  e.preventDefault();
  if (!started || uiOpen) return;
  if (stick.id === null || look.id === null) { tap.id = e.pointerId; tap.x = e.clientX; tap.y = e.clientY; tap.t = performance.now(); }
  if (e.clientX < innerWidth / 2) {
    if (stick.id !== null) return;
    stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY;
    const s = $('tStick');
    s.style.display = 'block';
    s.style.left = stick.ox + 'px'; s.style.top = stick.oy + 'px';
    $('tKnob').style.transform = 'translate(0px, 0px)';
  } else {
    if (look.id !== null) return;
    look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.acc = 0;
  }
  try { renderer.domElement.setPointerCapture(e.pointerId); } catch {   }
}
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch') return;
  if (e.pointerId === stick.id) {
    let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy;
    let len = Math.hypot(dx, dy);
    if (len > STICK_R) {
      stick.ox += dx * (1 - STICK_R / len); stick.oy += dy * (1 - STICK_R / len);
      dx = e.clientX - stick.ox; dy = e.clientY - stick.oy; len = STICK_R;
      $('tStick').style.left = stick.ox + 'px'; $('tStick').style.top = stick.oy + 'px';
    }
    const mag = len < STICK_DEAD ? 0 : (len - STICK_DEAD) / (STICK_R - STICK_DEAD);
    touch.move.set(len ? (dx / len) * mag : 0, len ? (-dy / len) * mag : 0);
    touch.run = len > STICK_R * 0.85;
    $('tKnob').style.transform = `translate(${dx}px, ${dy}px)`;
  } else if (e.pointerId === look.id) {
    const dx = e.clientX - look.x, dy = e.clientY - look.y;
    look.x = e.clientX; look.y = e.clientY;
    look.acc += Math.abs(dx);
    if (look.acc > 12) cam.lock = false;
    cam.yaw -= (set338 ? set338.tx(dx) : dx) * 0.006;
    if (Math.abs(dx) >= 2) { cam.userTurn = true; cam.turnAcc += Math.abs(dx) * 0.006; }
    cam.pitch = Math.max(-0.12, Math.min(1.15, cam.pitch + (set338 ? set338.ty(dy) : dy) * 0.004));
  }
});
function touchUp(e) {
  if (e.pointerType !== 'touch') return;
  if (e.type === 'pointerup' && e.pointerId === tap.id) {
    tap.id = null;
    if (performance.now() - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 14 && !(TOUCH363.on && valley && valley.dialogOpen && !valley.dialogue.asking && valley.dialogAdvance())) clickCarcass(e);
  }
  if (e.pointerId === stick.id) { stick.id = null; touch.move.set(0, 0); touch.run = false; $('tStick').style.display = 'none'; }
  if (e.pointerId === look.id) look.id = null;
}
renderer.domElement.addEventListener('pointerup', touchUp);
renderer.domElement.addEventListener('pointercancel', touchUp);
renderer.domElement.addEventListener('lostpointercapture', touchUp);
function touchButton(id, down, up) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); unlockAudio();
    try { b.setPointerCapture(e.pointerId); } catch {   }
    b.classList.add('on');
    down(e);
  });
  const end = (e) => { b.classList.remove('on'); if (up) up(e); };
  b.addEventListener('pointerup', end);
  b.addEventListener('pointercancel', end);
  b.addEventListener('lostpointercapture', end);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
touchButton('tAtk', (e) => { atkId = e.pointerId; mouse.left = true; }, (e) => { if (e.pointerId === atkId) { atkId = null; mouse.left = false; } });
touchButton('tDodge', () => { dodgeBuf = 0.18; });
if ($('tJump') && !VERT238.on) $('tJump').style.display = 'none';
else if ($('tJump')) touchButton('tJump', () => { jumpBuf238 = 0.15; });
if (!VERT238.on) for (const el of document.querySelectorAll('.v238')) el.style.display = 'none';
if ($('tRope') && !ROPE241.on) $('tRope').style.display = 'none';
else if ($('tRope')) touchButton('tRope', () => { ropeHeld241 = true; }, () => { if (ropeHeld241) { ropeHeld241 = false; ropeBuf241 = 0.2; } });
if (!ROPE241.on) for (const el of document.querySelectorAll('.rope241')) el.remove();
if (!ROPE243.on) for (const el of document.querySelectorAll('.rope243')) el.remove();
document.body.classList.toggle('rope247', ROPE247.on);
touchButton('tLock', () => { if (started && !uiOpen) toggleLock(); });
touchButton('tUse', (e) => { use227 = e.pointerId; interact(); }, (e) => { if (e.pointerId === use227) use227 = null; });
if ($('tInv') && !FIELD218.on) $('tInv').style.display = 'none';
else if ($('tInv')) touchButton('tInv', () => { if (inv218) { if (inv218.isOpen) closeInv218(); else openInv218(); } });
const touch335 = { dive: false, rise: false, shown: false, diveId: null, riseId: null };
if (SEAFIN335.on && DIVE330.on && $('tDive335') && $('tRise335')) {
  touchButton('tDive335', (e) => { touch335.diveId = e.pointerId; touch335.dive = true; }, (e) => { if (e.pointerId === touch335.diveId) { touch335.diveId = null; touch335.dive = false; } });
  touchButton('tRise335', (e) => { touch335.riseId = e.pointerId; touch335.rise = true; }, (e) => { if (e.pointerId === touch335.riseId) { touch335.riseId = null; touch335.rise = false; } });
} else for (const el of document.querySelectorAll('#tDive335, #tRise335, .sea335')) el.remove();
if (TOUCH363.on) for (const id of ['tAtk', 'tRope', 'tDive335', 'tRise335']) {
  const b = $(id), h = { id: null, x: 0, y: 0, d: 0, acc: 0 };
  if (!b) continue;
  b.addEventListener('pointerdown', (e) => { h.id = e.pointerId; h.x = e.clientX; h.y = e.clientY; h.d = h.acc = 0; });
  b.addEventListener('pointermove', (e) => {
    if (e.pointerId !== h.id || !started || uiOpen) return;
    const dx = e.clientX - h.x, dy = e.clientY - h.y;
    h.x = e.clientX; h.y = e.clientY; h.d += Math.hypot(dx, dy); h.acc += Math.abs(dx);
    if (h.d < TOUCH363.drag.start) return;
    if (h.acc > TOUCH363.drag.lock) cam.lock = false;
    cam.yaw -= (set338 ? set338.tx(dx) : dx) * 0.006;
    if (Math.abs(dx) >= 2) { cam.userTurn = true; cam.turnAcc += Math.abs(dx) * 0.006; }
    cam.pitch = Math.max(-0.12, Math.min(1.15, cam.pitch + (set338 ? set338.ty(dy) : dy) * 0.004));
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, (e) => { if (e.pointerId === h.id) h.id = null; });
}
addEventListener('pointermove', (e) => {
  const look338 = !!(set338 && e.pointerType !== 'touch' && set338.looking());
  if (mouse.right || look338 || (bow275 && bow275.aiming && started && !uiOpen)) {
    const mx = set338 ? set338.mx(e.movementX, look338) : e.movementX, my = set338 ? set338.my(e.movementY, look338) : e.movementY;
    if (look338 && cam.lock) { if (set338.holdLock(mx)) { cam.pitch = Math.max(-0.12, Math.min(1.15, cam.pitch + my * 0.004)); return; } cam.lock = false; }
    if (Math.abs(mx) > 2) cam.lock = false;
    cam.yaw -= mx * 0.006;
    if (mx) { cam.userTurn = true; cam.turnAcc += Math.abs(mx) * 0.006; }
    cam.pitch = Math.max(-0.12, Math.min(1.15, cam.pitch + my * 0.004));
  }
});
renderer.domElement.addEventListener('wheel', (e) => { if (set338 && !set338.wheel()) return; cam.dist = Math.max(3.2, Math.min(10, cam.dist + Math.sign(e.deltaY) * 0.5)); }, { passive: true });
const G = {
  crag245: { v: false, c: false },
  limb249: { t: [], v: [], s: false },
  inv: createInventory(),
  owned: ['hunter'],
  levels: createLevels(),
  quests: createQuestState(),
  tally: createTally(),
  f218: { rest: null, pos: null, found: [] },
  s218: storyState(null),
  s223: story223State(null),
  armor229: armorState229(),
  quest231: quest231State(),
  kills: 0,
  huntActive: false,
  loot: [],
  floats: [],
  hitstop: 0,
  slowmo: 0,
  autoTarget: null,
  gather: null,
  gatherQueue: [],
  gatherSlow: 0,
  gatherHeld: false,
  carcassAll: false,
  c81: null,
  forging: null,
  deadTimer: 0,
  banner: 0,
  crafted: false,
  log: [],
};
let assets, world, hunter, beast, particles, trail, warning, shock, chargeRing, birds, hitFlash, stains, bladeSpots, scars, bloodTrail;
if (NIGHT279.on && !WEATHER.presets.night) WEATHER.presets.night = nightPreset279(WEATHER.presets.dusk);
const wx = makeWeather();
let rain = null, wxForced = null;
const WX_BUF = new THREE.Vector2();
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
const beastCtx = { sfx: null, colliders: null };
const ICONS = {
  hide: '<svg viewBox="0 0 40 40"><rect x="6" y="13" width="28" height="14" rx="7" fill="#7a4b2a" stroke="#2b170b" stroke-width="2"/><rect x="13" y="12" width="3" height="16" fill="#d8bb7a"/><rect x="24" y="12" width="3" height="16" fill="#d8bb7a"/></svg>',
  tusk: '<svg viewBox="0 0 40 40"><path d="M6 30 Q22 30 32 8 Q30 24 10 34 Z" fill="#efe3c6" stroke="#5a4a30" stroke-width="2"/></svg>',
  spine: '<svg viewBox="0 0 40 40"><path d="M14 34 L20 4 L26 34 Z" fill="#ff7a2a" stroke="#7a2a08" stroke-width="2"/><path d="M24 34 L32 14 L30 34 Z" fill="#ffb05a"/></svg>',
  chippedTusk: '<svg viewBox="0 0 40 40"><path d="M6 30 Q22 30 32 8 L27 17 L30 19 Q26 26 10 34 Z" fill="#ffb46a" stroke="#7a2a08" stroke-width="2"/></svg>',
  ore: '<svg viewBox="0 0 40 40"><path d="M7 27 L12 12 L23 6 L33 15 L31 29 L18 34 Z" fill="#3a434e" stroke="#15191e" stroke-width="2"/><path d="M12 12 L20 18 L23 6 Z" fill="#56616d"/><path d="M20 18 L23 6 L33 15 Z" fill="#7d8b99"/><path d="M20 18 L33 15 L31 29 Z" fill="#46515d"/><path d="M7 27 L12 12 L20 18 L18 34 Z" fill="#2c333b"/><path d="M12 12 L20 18 L23 6 M20 18 L31 29 M20 18 L18 34 M20 18 L33 15" fill="none" stroke="#1d2228" stroke-width="1.2"/><path d="M22 10 L27 11 L24 14 Z" fill="#b7c4d0"/><path d="M24 20 L29 19 L27 23 Z" fill="#8e9cab" opacity=".85"/><circle cx="25.5" cy="9.5" r="1.1" fill="#eef4f8"/><circle cx="14" cy="24" r=".8" fill="#c9d4de"/><circle cx="28" cy="25" r=".7" fill="#d7e1ea"/></svg>',
};
Object.assign(ICONS, CRITTER_ICONS);
Object.assign(ICONS, NIGHT279_ICONS); Object.assign(ICONS, DESERT283_ICONS); Object.assign(ICONS, LORD326_ICONS); for (const id of LORD326_IDS) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
Object.assign(ICONS, CRAB331_ICONS); for (const id of CRAB331_IDS) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
Object.assign(ICONS, TRAP264_ICONS);
let critters = null;
let nushi = null, hunt170 = null;
let hihi = null, hunt182 = null;
let oni220 = null;
const ROAD177 = { lootR: 60, boarMaxZ: 165 };
const FIX181 = {
  gorgeIn: 99, gorgeOut: 95, hold: 0.6, bossLoot: 8,
  down: { text: '渓谷へ下る<br><small style="letter-spacing:0">道なりに下ると川の渡し場に出る</small>', target: null, label: '渡し場' },
  talk: { tries: [0.55, 0.85, 1.15, 0.3], clear: 3.2, rate: 2.6, look: 0.42, headY: 1.45 },
  lock: { boar: 35, nushi: 35, critter: 26, front: 1.1, kinds: ['wolf', 'serow', 'crab', 'bear', 'deer', ...(SET345.on ? ['juvenile', 'badger', 'macaque'] : [])] },
  ob: { gorge: false, shown: null, pend: '', pendT: 0 },
};
ICONS.nushiHide = '<svg viewBox="0 0 40 40"><path d="M5 22 Q8 11 20 12 Q33 11 35 21 Q31 30 20 29 Q8 31 5 22 Z" fill="#4c5a44" stroke="#1a2016" stroke-width="2"/><circle cx="14" cy="19" r="2" fill="#2a3226"/><circle cx="24" cy="23" r="2.4" fill="#2a3226"/><circle cx="28" cy="17" r="1.6" fill="#2a3226"/></svg>';
ICONS.nushiFang = '<svg viewBox="0 0 40 40"><path d="M10 7 Q20 5 30 7 L21 35 Q19 36 18 34 Z" fill="#e6e2cc" stroke="#4a4a38" stroke-width="2"/><path d="M15 9 L20 30" stroke="#a9a68e" stroke-width="1.2"/></svg>';
Object.assign(ICONS, HIHI_ICONS);
Object.assign(ICONS, ONI_ICONS);
ICONS.emberCore = '<svg viewBox="0 0 40 40"><path d="M20 4 L30 14 L27 30 L20 36 L13 30 L10 14 Z" fill="#c2410c" stroke="#4a1404" stroke-width="2"/><path d="M20 10 L25 16 L23 27 L20 30 L17 27 L15 16 Z" fill="#ff8a2a"/><path d="M20 15 L22 19 L20 25 L18 19 Z" fill="#ffe08a"/><path d="M10 14 L20 10 L30 14" fill="none" stroke="#7a2408" stroke-width="1.2"/></svg>';
ICONS.dryScale = '<svg viewBox="0 0 40 40"><path d="M8 26 Q8 9 20 7 Q32 9 32 26 Q26 33 20 33 Q14 33 8 26 Z" fill="#bdb6a0" stroke="#4a4436" stroke-width="2"/><path d="M20 9 L18 17 L22 22 L19 31" fill="none" stroke="#6e6754" stroke-width="1.4"/><path d="M12 22 Q20 18 28 22" fill="none" stroke="#e2ddcb" stroke-width="1.4"/><path d="M13 14 L16 16 M27 14 L24 17" stroke="#8a826c" stroke-width="1.1"/></svg>';
ICONS.silverMane = '<svg viewBox="0 0 40 40"><path d="M10 34 Q12 18 22 6 Q20 18 30 32 Q20 30 10 34 Z" fill="#d6dbe0" stroke="#4a5058" stroke-width="2"/><path d="M14 30 Q17 20 22 10 M19 31 Q21 22 23 12 M24 31 Q24 22 24 14" fill="none" stroke="#9aa3ad" stroke-width="1.2"/><path d="M17 26 Q19 20 21 14" fill="none" stroke="#f4f7fa" stroke-width="1.1"/></svg>';
Object.assign(ICONS, APEX220_ICONS);
let apex220 = null;
Object.assign(ICONS, SERPENT_ICONS);
let serpent221 = null;
const SERP221_P = new THREE.Vector3();
for (const id of SERPENT_IDS) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
Object.assign(ICONS, EAGLE_ICONS);
let eagle222 = null;
let traits223 = null;
const EAGLE222_P = new THREE.Vector3();
for (const id of EAGLE_IDS) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
Object.assign(ICONS, AREA227_ICONS);
for (const id of GAMA_IDS) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
let area227 = null;
let quest231 = null;
const talk231 = (n, b) => (quest231 ? quest231.talkHook(n, b) : b);
const talk227 = (n, b) => (area227 ? area227.talkHook(n, b) : b);
const AREA227_P = new THREE.Vector3();
Object.assign(ICONS, BEAST233_ICONS);
Object.assign(ICONS, WILD236_ICONS);
Object.assign(ICONS, COOK286_ICONS);
for (const id of STAG_IDS) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
let beast233 = null;
let cull359 = null;
let outer297 = null;
let dive330 = null;
let south361 = null, wood359 = null;
let sea329 = null;
let lord326 = null;
let crab331 = null;
let ura332 = null;
let bay335 = null;
let bay336 = null;
let prints344 = null;
let desert283 = null;
let night279 = null;
let bow275 = null;
let cook286 = null;
let hound269 = null;
let trap264 = null;
let oikaku260 = null;
let wild236 = null;
let rope241 = null;
let boat248 = null;
let mount238 = null;
let toast238T = 0;
const N340 = { on: !/[?&]bug340=0\b/.test(typeof location !== 'undefined' ? location.search : ''), gap: 8, fade: 1100, until: 0, dirty: false, held: 0, ms: 2600, n: { stacked: 0, held: 0 } };
const stack340q = () => { N340.dirty = true; };
function stack340() {
  N340.dirty = false;
  const el = $('toast218'), b = $('banner');
  if (!N340.on || !el || !b) return;
  el.style.bottom = '';
  const op = b.style.opacity, up = b.innerHTML !== '' && ((op !== '' && op !== '0') || performance.now() < N340.until);
  if (!up) { if (N340.held > 0) { const ms = N340.held; N340.held = 0; el.classList.add('on'); clearTimeout(toast238T); toast238T = setTimeout(() => el.classList.remove('on'), ms); } return; }
  if (!el.classList.contains('on')) return;
  const br = b.getBoundingClientRect(), tr = el.getBoundingClientRect(), g = N340.gap, H = window.innerHeight, th = tr.height;
  if (!(br.height > 0) || tr.top >= br.bottom + g || tr.bottom <= br.top - g) return;
  const hp = $('help'), hr0 = hp && !hp.classList.contains('hide') ? hp.getBoundingClientRect() : null, hr = hr0 && hr0.height > 0 && hr0.left < tr.right && hr0.right > tr.left ? hr0 : null;
  const floor = hr ? hr.top - g : H - g;
  if (br.bottom + g + th <= floor) { el.style.bottom = Math.round(H - (br.bottom + g + th)) + 'px'; N340.n.stacked++; return; }
  if (br.top - g - th >= g) { el.style.bottom = Math.round(H - (br.top - g)) + 'px'; N340.n.stacked++; return; }
  el.classList.remove('on'); N340.held = Math.max(1200, N340.ms); N340.n.held++;
}
if (typeof window !== 'undefined') window.__n340 = N340;
if (N340.on && typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
  const t340 = document.getElementById('toast218'), b340 = document.getElementById('banner'), mo340 = new MutationObserver(stack340q);
  if (t340) mo340.observe(t340, { childList: true, attributes: true, attributeFilter: ['class'] });
  if (b340) mo340.observe(b340, { childList: true, attributes: true, attributeFilter: ['class', 'style'] });
}
function toast238(title, sub, ms = 2600) {
  const el = $('toast218');
  if (!el) return;
  el.innerHTML = `<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}`;
  el.classList.add('on');
  if (N340.on) { N340.ms = ms; N340.held = 0; stack340q(); }
  clearTimeout(toast238T);
  toast238T = setTimeout(() => el.classList.remove('on'), ms);
}
const BEAST233_P = new THREE.Vector3();
for (const id of Object.keys(BRANCH_ITEMS)) if (!GATHER.rare.ids.includes(id)) GATHER.rare.ids.push(id);
function log(msg) { G.log.push(`${performance.now().toFixed(0)} ${msg}`); if (G.log.length > 60) G.log.shift(); }
function saveGame(reason, opts = {}) {
  let saved = false;
  try {
    const ground = [...G.loot.filter((l) => !l.added), ...(G.pendingDrops || [])].map((l) => ({ id: l.id, x: l.to.x, z: l.to.z }));
    const data = serialize({ ...G, ground, equipped: opts.equipped || (hunter ? hunter.weaponId : 'hunter'), rest: G.f218.rest, pos: G.f218.pos, found: G.f218.found, story: G.s218, map: map221 ? map221.save() : G.m221, story223: G.s223, mount238: mount238 && MOVE239.on ? mount238.save() : G.mount238, teach243: teachSave243(), crag245: G.crag245, boat248: boat248 ? boat248.save() : G.boat248, dive330: G.dive330, bow275: bow275 ? bow275.save() : G.bow275, outer297: outerSave297()   });
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    saved = true;
    log('saved (' + reason + ')');
  } catch (e) {
    log('save failed: ' + (e && e.message));
  }
  if (opts.sync !== false) syncCampHistory();
  return saved;
}
function syncCampHistory() {
  try {
    if (world && world.setHistory) world.setHistory(G.kills, G.owned, hunter ? hunter.weaponId : 'hunter');
  } catch (e) {
    log('camp history failed: ' + (e && e.message));
  }
}
function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw == null ? null : deserialize(raw);
  } catch (e) {
    log('load failed: ' + (e && e.message));
    return null;
  }
}
function applySave(s) {
  G.inv = s.inv;
  G.owned = s.owned;
  G.kills = s.kills;
  G.crafted = s.crafted;
  G.levels = s.levels || createLevels();
  G.quests = s.quests || createQuestState();
  G.tally = s.tally || createTally();
  G.f218 = { rest: s.rest || null, pos: s.pos ? { x: s.pos.x, z: s.pos.z } : null, found: Array.isArray(s.found) ? s.found.slice() : [] };
  G.s218 = storyState(s.story);
  G.s223 = story223State(s.story223);
  if (genzoGrant226(G.owned, G.s223)) log('genzo226: the ending was given before, 源蔵の山刀 added');
  G.armor229 = cleanArmor229(s.armor229); if (armor229) armor229.apply();
  G.m221 = s.map || null; if (map221) map221.load(s.map, G.f218.found);
  G.fish = s.fish && s.fish.best ? { best: { ...s.fish.best } } : { best: {} };
  if (s.fish && s.fish.day) G.fish.day = { ...s.fish.day };
  G.area227 = area227State(s.area227);
  G.beast233 = beast233State(s.beast233);
  if (OIKAKU261.on || !OIKAKU260.on) G.oikaku260 = s.oikaku260 ? oikaku260State(s.oikaku260) : null;
  G.trap264 = s.trap264 ? trap264State(s.trap264) : null; if (trap264) trap264.load();
  G.cook286 = s.cook286 ? cook286State(s.cook286) : null; if (cook286) cook286.load();
  G.hound269 = s.hound269 ? hound269State(s.hound269) : null; if (hound269) hound269.load();
  G.desert283 = s.desert283 ? desert283State(s.desert283) : null; if (desert283) desert283.load();
  G.night279 = s.night279 ? night279State(s.night279) : null; if (night279) night279.load();
  G.bow275 = s.bow275 ? bow275State(s.bow275) : null; if (bow275) bow275.load();
  G.quest231 = cleanQuest231(s.quest231); if (quest231) quest231.reset();
  teachLoad243(s.teach243);
  G.crag245 = cragState245(s.crag245); CR245.V.on = false; CR245.V.w = 0; CR245.V.idle = 0;
  G.limb249 = limbState249(s.limb249); if (L249.view) for (const S of L249.view.list) { const m = L249.view.props[S.id]; if (m) m.visible = !G.limb249.t.includes(S.id); }
  if (outerLoad297(s.outer297) && outer297) outer297.rebuild();
  G.outer298 = s.outer298 || null; if (outer298) { outer298.load(G.outer298); outer298.sync(); } if (trail307) trail307.sync();
  G.ura332 = cleanUra332(s.ura332); if (ura332) ura332.load();
  G.dive330 = cleanDive330(s.dive330); if (dive330) dive330.load(G.dive330);
  G.crab331 = clean331(s.crab331); if (crab331) crab331.load(G.crab331);
  G.boat248 = cleanBoat248(s.boat248); if (boat248) boat248.load(G.boat248);
  G.mount238 = s.mount238 || null; if (mount238) mount238.load(G.mount238);
  questUI.reset();
  applyForgeGlow();
  hunter.equip(hidden219(s.equipped) || hidden220(s.equipped) || hiddenApex220(s.equipped) || hiddenSerpent221(s.equipped) || hiddenEagle222(s.equipped) || hiddenArea227(s.equipped) || hiddenBeast233(s.equipped) || hiddenRevisit234(s.equipped) || hiddenOikaku260(s.equipped) || hiddenQuest231(s.equipped, G.owned) || hiddenGenzo226(s.equipped, G.owned) ? 'hunter' : s.equipped);
  updateWeaponLabel();
  syncCampHistory();
  for (const it of G.loot) removeLootItem(it);
  G.loot = [];
  G.pendingDrops = [];
  G.gather = null; G.gatherQueue = []; G.autoTarget = null; G.carcassAll = false; G.gatherHeld = false;
  G.c81 = null;
  if (hunter.state === 'gather') { hunter.state = 'move'; hunter.t = 0; }
  for (const g of s.ground || []) {
    const to = new THREE.Vector3(g.x, 0, g.z);
    resolveLootSpot(to);
    to.y = heightAt(to.x, to.z);
    makeLoot(g.id, to.clone(), to, 0, true);
  }
  G.awaitReturn = G.loot.length > 0;
}
function levelOf(id) { return G.levels[id] || 0; }
function applyForgeGlow() { for (const id of Object.keys(G.levels)) hunter.setForgeLevel(id, levelOf(id)); }
function resetSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch {   }
  applySave(defaultState());
  if (outerReset297() && outer297) outer297.rebuild();
  if (outer298) outer298.sync();
  if (trail307) trail307.sync();
  if (!wxForced) wx.set(weatherForHunt(1), true);
  log('save reset');
}
function banner(text, sub = '', time = 2.2) {
  const b = $('banner');
  b.innerHTML = text + (sub ? `<small>${sub}</small>` : '');
  b.classList.remove('forge', 'kill', 'sign', 'f113', 'side119');
  b.style.opacity = 1;
  G.banner = HUD108.on && time === 2.2 ? 1.8 : time;
  stack340q();
}
function rollKillDrops(info) {
  const ids = rollDrops(G.owned.includes('fang') ? Math.max(2, beast.huntNo) : 1, Math.random, { treeCrash: G.huntCrash > 0 });
  for (let i = 0, n = boarEmberCores(info); i < n; i++) ids.push('emberCore');
  for (let i = 0, n = REVISIT234.on ? oldTusks234(info) : 0; i < n; i++) ids.push('oldTusk234');
  if (COOK286.on) for (let i = 0; i < COOK286.drop.boar; i++) ids.push('boarMeat286');
  G.dropCenter = (beast.deathRest || beast.pos).clone();
  G.pendingDrops = ids.map((id, i) => {
    const a = (i / ids.length) * Math.PI * 2 + Math.random() * 0.4;
    const r = 2.1 * BEAST_SCALE + Math.random() * 0.8;
    const to = (beast.deathRest || beast.pos).clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    resolveLootSpot(to);
    to.y = heightAt(to.x, to.z);
    return { id, to };
  });
}
function dropLoot() {
  const drops = G.pendingDrops || [];
  const c0 = G.dropCenter;
  if (c0 && drops.length) {
    const dx = beast.pos.x - c0.x, dz = beast.pos.z - c0.z;
    if (dx * dx + dz * dz > 0.04) for (const d of drops) { d.to.x += dx; d.to.z += dz; resolveLootSpot(d.to); d.to.y = heightAt(d.to.x, d.to.z); }
  }
  G.dropCenter = null;
  G.pendingDrops = [];
  drops.forEach(({ id, to }, i) => makeLoot(id, beast.pos.clone().setY(beast.pos.y + 1.2 * BEAST_SCALE), to, -i * 0.12, false));
  log('loot dropped ' + drops.map((d) => d.id).join(','));
  if (C81.on) setTimeout(() => { for (const d of drops) try { craftUI.thumb(d.id); } catch {   } }, 0);
}
function makeLoot(id, from, to, t, landed) {
  if (id === 'ore' && !valley) return null;
  const mesh = id === 'ore' ? valley.lootMesh() : part(assets, 'drops', ITEMS[id].model);
  mesh.scale.setScalar(1.25 * (ITEMS[id].scale || 1));
  if (ITEMS[id].tint) mesh.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color?.set(ITEMS[id].tint); } });
  mesh.position.copy(landed ? to : from);
  scene.add(mesh);
  const el = document.createElement('button');
  el.className = 'loot';
  el.innerHTML = ICONS[id] + `<span>${ITEMS[id].short}</span>`;
  el.style.display = landed ? '' : 'none';
  const item = { id, mesh, el, from, to, t, picked: false, landed, flying: 0, added: false };
  el.addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); clickLoot(item); });
  $('labels').appendChild(el);
  G.loot.push(item);
  return item;
}
function removeLootItem(it) {
  scene.remove(it.mesh);
  it.el.remove();
  if (ITEMS[it.id].tint || it.ownMats) it.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) m.dispose(); });
}
function resolveLootSpot(p) {
  const b = walkBounds218();
  if (!(p.z > b.maxZ + 1) && !desertOpen291(p.x, p.z) && !ridgeOpen373(p.x, p.z, 1) && !inSea329(p.x, p.z) && !climb361(p.x, p.z)) {
    p.x = Math.max(b.minX + 1.5, Math.min(b.maxX - 1.5, p.x));
    p.z = Math.max(b.minZ + 1.5, Math.min(b.maxZ - 1.5, p.z));
  }
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const c of world.colliders) {
      const d = Math.hypot(p.x - c.x, p.z - c.z);
      if (d < c.r + 0.6) { p.x = c.x + ((p.x - c.x) / (d || 1)) * (c.r + 0.6); p.z = c.z + ((p.z - c.z) / (d || 1)) * (c.r + 0.6); moved = true; }
    }
    if (!moved) break;
  }
}
function clickLoot(item, opts = {}) {
  if (!item || item.picked || !item.landed) return false;
  if (opts.instant || GATHER.instant) { pickUp(item); return true; }
  queueGather([item]);
  return true;
}
function gatherBusyWith(item) { return G.autoTarget === item || G.gather?.item === item || G.gatherQueue.includes(item); }
function moveHeld() {
  return keys.has('KeyW') || keys.has('KeyA') || keys.has('KeyS') || keys.has('KeyD') || touch.move.lengthSq() > 0;
}
function noteHeldMove() { if (moveHeld()) G.gatherHeld = true; }
function queueGather(items) {
  for (const it of items) if (!it.picked && it.landed && !gatherBusyWith(it)) G.gatherQueue.push(it);
  noteHeldMove();
  if (!G.autoTarget && !G.gather && !hunter.busy) nextGather();
}
function nextGather() {
  G.gatherQueue = G.gatherQueue.filter((it) => !it.picked && G.loot.includes(it));
  const it = G.gatherQueue.shift();
  if (it) { G.autoTarget = it; G.autoBest = Infinity; G.autoStuck = 0; G.autoSide = 0; }
  return it || null;
}
function clearGatherQueue() { G.gatherQueue = []; G.autoTarget = null; G.carcassAll = false; }
function gatherAll() {
  const left = G.loot.filter((l) => !l.picked && l.landed && !gatherBusyWith(l));
  const order = [];
  const at = (G.gatherQueue.at(-1) || G.gather?.item || G.autoTarget)?.to || hunter.pos;
  let p = at.clone();
  while (left.length) {
    let bi = 0, bd = Infinity;
    left.forEach((l, i) => { const d = Math.hypot(l.to.x - p.x, l.to.z - p.z); if (d < bd) { bd = d; bi = i; } });
    const [l] = left.splice(bi, 1);
    order.push(l); p = l.to;
  }
  queueGather(order);
  return order.length;
}
const CARCASS_RAY = new THREE.Raycaster(), CARCASS_NDC = new THREE.Vector2();
function clickCarcass(e) {
  if (!started || uiOpen || G.forging || !beast || !hunter || beast.alive || beast.state !== 'dead' || !beast.root.visible) return false;
  const airborne = G.pendingDrops?.length > 0 || G.loot.some((l) => !l.picked && !l.landed);
  if (!airborne && !G.loot.some((l) => !l.picked && l.landed)) return false;
  const r = renderer.domElement.getBoundingClientRect();
  CARCASS_NDC.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  CARCASS_RAY.setFromCamera(CARCASS_NDC, camera);
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  if (!CARCASS_RAY.intersectObject(beast.root, true).some((h) => h.object.isMesh && shown(h.object))) return false;
  if (airborne) { G.carcassAll = true; noteHeldMove(); }
  gatherAll();
  return true;
}
function beginGather(item) {
  G.autoTarget = null;
  if (item.picked) { nextGather(); return; }
  G.gather = { item, taken: false };
  hunter.startGather(item.to, { hide: item.id === 'hide', rare: GATHER.rare.ids.includes(item.id) });
  hunter.gather.hurry = G.gatherQueue.some((l) => !l.picked);
  log('gather ' + item.id);
}
function gatherEvent(e) {
  const g = G.gather;
  if (e.type === 'gatherKneel') {
    const k = e.pos.clone(); k.y = heightAt(k.x, k.z) + 0.06;
    particles.burst('dust', k, 3, { speed: 0.7, up: 0.35, spread: 0.4, size: 0.5 });
    sfx.step(0.1);
    hunter.addGrime('auto', GRIME.gatherKneel, { region: 'knee' });
    return;
  }
  if (!g) return;
  const it = g.item;
  if (e.type === 'gatherStroke') {
    if (it.id === 'ore') { if (valley) valley.pickStroke(e, it); return; }
    const hard = it.id !== 'hide';
    sfx.carve(e.i, hard);
    hunter.bladePoints(tmpA, tmpB);
    const p = tmpA.lerp(tmpB, 0.75);
    p.y = Math.max(p.y, heightAt(p.x, p.z) + 0.06);
    const F = GATHER.fleck, side = hunter.forward(tmpB).applyAxisAngle(THREE.Object3D.DEFAULT_UP, Math.PI / 2);
    stains.budget = 1;
    particles.burst('blood', p, F.blood, { speed: F.speed, up: F.up, spread: 0.5, dir: side });
    if (!hard || e.i === 0) particles.burst('hair', p, F.hair, { speed: F.speed * 0.8, up: F.up, spread: 0.6, dir: side });
    if (hard) particles.burst('fleck', p, 2, { speed: F.speed, up: F.up, spread: 0.6 });
    hunter.addBlood('gather', 1);
  }
  if (e.type === 'gatherGlint') {
    if (!it.ownMats) {
      it.mesh.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); });
      it.ownMats = true;
    }
    it.glint = 0.001;
    particles.burst('spark', it.mesh.position.clone().setY(it.mesh.position.y + 0.25), GATHER.rare.sparks, { speed: 1.4, up: 2.2, spread: 0.8 });
    sfx.rareGlint();
    G.gatherSlow = GATHER.rare.slow;
  }
  if (e.type === 'gatherTake') {
    g.taken = true;
    it.picked = true;
    it.el.remove();
    it.fly = { t: 0, dur: e.fly, from: it.mesh.position.clone(), s0: it.mesh.scale.x, hide: it.id === 'hide' };
    it.flying = 0.001;
    sfx.step(0.08);
    if (FIX190.on && it.id === 'ore') {
      let n = 0;
      for (const o of G.loot) {
        if (o === it || o.picked || !o.landed || o.id !== 'ore' || Math.hypot(o.to.x - hunter.pos.x, o.to.z - hunter.pos.z) > FIX190.mineAll) continue;
        o.picked = true; o.el.remove();
        G.gatherQueue = G.gatherQueue.filter((l) => l !== o);
        if (G.autoTarget === o) G.autoTarget = null;
        n++;
        o.fly = { t: -0.12 * n, dur: e.fly, from: o.mesh.position.clone(), s0: o.mesh.scale.x, hide: false };
        o.flying = 0.001;
      }
      if (n) log('fix190 ore swept up with the take: ' + n);
    }
  }
  if (e.type === 'gatherTie') sfx.tie();
}
function gatherAfterUpdate(prevState) {
  const g = G.gather;
  if (g && hunter.state !== 'gather') {
    G.gather = null;
    if (!g.taken) {
      g.item.glint = 0;
      g.item.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.emissive && g.item.ownMats) m.emissiveIntensity = 0; });
    }
    if (hunter.gatherExit === 'done') nextGather();
    else { clearGatherQueue(); log('gather cancelled'); }
  } else if (hunter.state === 'gather' && hunter.gather) hunter.gather.hurry = G.gatherQueue.some((l) => !l.picked);
  const s = hunter.state;
  if (!G.gather && (G.autoTarget || G.gatherQueue.length || G.carcassAll) && s !== prevState && GATHER_BREAKS.includes(s) &&
    (!GATHER_BREAKS.includes(prevState) || s === 'down' || s === 'dead')) clearGatherQueue();
}
const GATHER_BREAKS = ['charge', 'swing', 'dodge', 'hurt', 'down', 'dead', 'tech'];
const AUTO_HEADINGS = [0, 0.52, 1.05, 1.57, 2.09, 2.62];
function autoBlocked(x, z, cols) {
  for (const c of cols) if (Math.hypot(x - c.x, z - c.z) < c.r + 0.43) return true;
  return false;
}
function autoSteer(to, cols) {
  const base = Math.atan2(to.x, to.z), P = 0.7;
  const clear = (a) => !autoBlocked(hunter.pos.x + Math.sin(a) * P, hunter.pos.z + Math.cos(a) * P, cols);
  if (clear(base)) { G.autoSide = 0; return base; }
  if (!G.autoSide) {
    for (const a of AUTO_HEADINGS.slice(1)) {
      const l = clear(base + a), r = clear(base - a);
      if (l || r) { G.autoSide = l ? 1 : -1; break; }
    }
    if (!G.autoSide) G.autoSide = 1;
  }
  for (const a of AUTO_HEADINGS.slice(1)) if (clear(base + a * G.autoSide)) return base + a * G.autoSide;
  return base + Math.PI / 2 * G.autoSide;
}
function pickUp(item) {
  if (item.picked) return;
  item.picked = true;
  if (G.autoTarget === item) G.autoTarget = null;
  G.gatherQueue = G.gatherQueue.filter((l) => l !== item);
  if (G.gather?.item === item) { G.gather = null; if (hunter.state === 'gather') { hunter.state = 'move'; hunter.t = 0; } }
  item.flying = 0.001;
  item.el.remove();
  stashItem(item, false);
}
function stashItem(item, gathered) {
  if (item.added) return;
  addItem(G.inv, item.id);
  item.added = true;
  saveGame('pickup');
  if (gathered) sfx.stash(GATHER.rare.ids.includes(item.id)); else sfx.pickup();
  addFloat(`＋1 ${ITEMS[item.id].short}`, hunter.pos.clone().setY(hunter.pos.y + 2.2), 'item');
  HUD.invT = Math.max(HUD.invT, 3.5); HUD.got = item.id; HUD.gotT = 1.5;
  if (C81.on) card81(item.id);
  log('picked ' + item.id);
}
const FLY_HAND = new THREE.Vector3(), FLY_BELT = new THREE.Vector3(), FLY_C = new THREE.Vector3();
function updateLoot(dt) {
  for (const it of G.loot) {
    if (it.glint > 0) {
      it.glint += dt;
      const k = Math.min(1, it.glint / 0.06) * Math.max(0, 1 - it.glint / 0.55);
      it.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.emissive) { m.emissive.setHex(0xffc870); m.emissiveIntensity = GATHER.rare.glint * k; } });
      if (it.glint > 0.55) it.glint = 0;
    }
    if (it.fly) {
      const f = it.fly;
      f.t += dt;
      const k = Math.max(0, Math.min(1, f.t / Math.max(0.05, f.dur))), e = k * k * (3 - 2 * k);
      hunter.p.HandL.getWorldPosition(FLY_HAND);
      hunter.p.Hips.getWorldPosition(FLY_BELT);
      FLY_C.copy(FLY_HAND).sub(FLY_BELT).setY(0);
      if (FLY_C.lengthSq() > 1e-6) FLY_C.normalize();
      FLY_BELT.addScaledVector(FLY_C, 0.2); FLY_BELT.y -= 0.05;
      FLY_C.copy(FLY_HAND); FLY_C.y += f.hide ? GATHER.flyArc * 0.5 : GATHER.flyArc;
      const a = (1 - e) * (1 - e), b = 2 * e * (1 - e), c = e * e;
      it.mesh.position.set(a * f.from.x + b * FLY_C.x + c * FLY_BELT.x, a * f.from.y + b * FLY_C.y + c * FLY_BELT.y, a * f.from.z + b * FLY_C.z + c * FLY_BELT.z);
      const sk = f.hide ? Math.max(0, (k - 0.55) / 0.45) : k;
      it.mesh.scale.setScalar(f.s0 * (1 + (GATHER.shrink - 1) * sk * sk * (3 - 2 * sk)));
      it.mesh.rotation.y += dt * (f.hide ? 2 : 6);
      if (k >= 1) {
        stashItem(it, true);
        scene.remove(it.mesh); it.flying = -1; it.fly = null;
        if (ITEMS[it.id].tint || it.ownMats) it.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) m.dispose(); });
      }
      continue;
    }
    if (!it.landed) {
      it.t += dt;
      const k = Math.max(0, Math.min(1, it.t / 0.6));
      it.mesh.position.lerpVectors(it.from, it.to, k);
      it.mesh.position.y = THREE.MathUtils.lerp(it.from.y, it.to.y, k) + Math.sin(Math.PI * k) * 1.6;
      it.mesh.rotation.y += dt * 8;
      if (k >= 1) {
        it.landed = true;
        sfx.step(0.2);
        particles.burst('dust', it.to.clone().setY(it.to.y + 0.1), 5, { speed: 1, up: 0.8 });
        it.el.style.display = '';
      }
    } else if (it.flying > 0) {
      it.flying += dt;
      it.mesh.position.lerp(hunter.pos.clone().setY(hunter.pos.y + 1.1), 1 - Math.exp(-14 * dt));
      it.mesh.scale.multiplyScalar(Math.exp(-6 * dt));
      if (it.flying > 0.45 && it.added) {
        scene.remove(it.mesh); it.flying = -1;
        if (ITEMS[it.id].tint || it.ownMats) it.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) m.dispose(); });
      }
    } else if (!it.picked) {
      it.mesh.rotation.y += dt * 0.8;
    }
  }
  G.loot = G.loot.filter((it) => it.flying !== -1);
}
function bossNear181() { return !!(nushi && nushi.fighting && Math.hypot(nushi.x - hunter.pos.x, nushi.z - hunter.pos.z) < FIX181.bossLoot) || !!(hihi && hihi.fighting && Math.hypot(hihi.x - hunter.pos.x, hihi.z - hunter.pos.z) < FIX181.bossLoot) || !!(oni220 && oni220.fighting && Math.hypot(oni220.x - hunter.pos.x, oni220.z - hunter.pos.z) < FIX181.bossLoot) || !!(apex220 && apex220.near(FIX181.bossLoot + 3)) || !!(serpent221 && serpent221.near(FIX181.bossLoot + 3)) || !!(eagle222 && eagle222.near(FIX181.bossLoot + 6)) || !!(lord326 && lord326.near(FIX181.bossLoot + 6)) || !!(crab331 && crab331.near(FIX181.bossLoot + 4)) || !!(area227 && area227.near(FIX181.bossLoot + 4)) || !!(beast233 && beast233.near(FIX181.bossLoot + 4)); }
function nearestLoot(maxD) {
  if (bossNear181()) return null;
  let best = null, bd = maxD;
  for (const it of G.loot) {
    if (it.picked || !it.landed) continue;
    const d = hunter.pos.distanceTo(it.to);
    if (d < bd) { bd = d; best = it; }
  }
  return best;
}
const C81 = {
  on: true,
  promptR: 3.0,
  labelR: 9,
  collectR: 9,
  standOff: 0.55,
  cutIn: 0.45,
  along: [-0.15, 0.2, -0.5, 0.45],
  clear: 0.45,
  deep: 0.22,
  arrive: 0.4,
  kneelFrom: 2.4,
  stuck: 1.6,
  walkMax: 7,
  stagger: 0.11,
  cutLen: 2.2, cutWid: 2.6,
  cam: { side: 1.6, back: 1.6, height: 1.5, lookY: 0.45, lookK: 0.6, inRate: 3.2, outRate: 3.2 },
  card: { life: 3, fade: 0.5, max: 5 },
};
const C81CAM = { w: 0, side: 0, shot: new THREE.Vector3(), look: new THREE.Vector3() };
let c81Last = null;
function carveValid81() {
  return !!(beast && hunter && !beast.alive && beast.state === 'dead' && beast.root.visible && !beast.carved81 && hunter.state !== 'dead');
}
function carveItems81() {
  const c = beast.pos;
  return G.loot.filter((l) => !l.picked && l.landed && Math.hypot(l.to.x - c.x, l.to.z - c.z) < C81.collectR);
}
function carveBodyDist81() {
  let d = Infinity;
  for (const c of beast.bodyColliders()) d = Math.min(d, Math.hypot(hunter.pos.x - c.x, hunter.pos.z - c.z) - c.r);
  return d;
}
function carvePrompt81() {
  if (!C81.on || G.c81 || !carveValid81() || uiOpen || G.forging) return null;
  if (G.pendingDrops?.length || G.loot.some((l) => !l.picked && !l.landed)) return null;
  if (!carveItems81().length) return null;
  const d = carveBodyDist81();
  if (d > C81.labelR) return null;
  if (d <= C81.promptR && !hunter.busy && !G.autoTarget && !G.gather && !G.gatherQueue.length && !G.carcassAll) return 'near';
  return 'far';
}
function carveSpot81() {
  const f = beast.forwardVec(), BS = BEAST_SCALE, P = beast.pos;
  const sx = f.z, sz = -f.x;
  const mine = Math.sign((hunter.pos.x - P.x) * sx + (hunter.pos.z - P.z) * sz) || 1;
  const body = beast.bodyColliders(), b = walkBounds218();
  const rBody = Math.max(...body.slice(0, 2).map((c) => c.r));
  for (const side of [mine, -mine]) {
    for (const a of C81.along) {
      const ox = P.x + f.x * a * BS, oz = P.z + f.z * a * BS;
      const spot = new THREE.Vector3(ox + sx * side * (rBody + C81.standOff), 0, oz + sz * side * (rBody + C81.standOff));
      if (spot.x < b.minX + 1 || spot.x > b.maxX - 1 || spot.z < b.minZ + 1 || spot.z > b.maxZ - 1) continue;
      if (world.colliders.some((c) => Math.hypot(spot.x - c.x, spot.z - c.z) < c.r + C81.clear)) continue;
      if (body.some((c) => Math.hypot(spot.x - c.x, spot.z - c.z) < c.r + 0.3)) continue;
      if (brook65At(spot.x, spot.z).depth > C81.deep || lakeDepthAt218(spot.x, spot.z) > C81.deep) continue;
      spot.y = heightAt(spot.x, spot.z);
      const cut = new THREE.Vector3(ox + sx * side * C81.cutIn * BS, 0, oz + sz * side * C81.cutIn * BS);
      cut.y = P.y + 0.55 * BS;
      return { spot, cut, side, along: a };
    }
  }
  return null;
}
function startCarve81() {
  if (!carveValid81()) return false;
  clearGatherQueue();
  const s = carveSpot81();
  if (!s) { carveFallback81('no flank reachable'); return true; }
  G.c81 = { phase: 'walk', ...s, t: 0, best: Infinity, stuck: 0, held: moveHeld(), cuts: 0, collected: false, n: 0, why: '' };
  G.autoSide = 0;
  log(`carve81: walk to (${s.spot.x.toFixed(1)}, ${s.spot.z.toFixed(1)}) side ${s.side} along ${s.along}`);
  return true;
}
function carveBegin81() {
  const c = G.c81;
  c.phase = 'carve'; c.walkT = c.t; c.t = 0;
  hunter.startCarve(c.cut);
  C81CAM.side = 0;
  log('carve81: kneel');
}
function carveWalk81(move, dt, bodyCols) {
  const c = G.c81;
  if (!c || c.phase !== 'walk') return;
  if (c.held) { if (move.lengthSq() === 0) c.held = false; else move.set(0, 0); }
  if (move.lengthSq() > 0 || uiOpen || G.forging || !carveValid81()) { carveCancel81(move.lengthSq() > 0 ? 'moved' : 'invalid'); return; }
  if (dt <= 0) return;
  c.t += dt;
  const to = new THREE.Vector3(c.spot.x - hunter.pos.x, 0, c.spot.z - hunter.pos.z), dist = to.length();
  const cutD = Math.hypot(c.cut.x - hunter.pos.x, c.cut.z - hunter.pos.z);
  if (dist < C81.arrive) { if (!hunter.busy) carveBegin81(); return; }
  if (hunter.busy) return;
  if (dist < c.best - 0.15) { c.best = dist; c.stuck = 0; } else c.stuck += dt;
  if (c.stuck > C81.stuck || c.t > C81.walkMax) {
    if (cutD < C81.kneelFrom) carveBegin81(); else carveFallback81('walk wedged');
    return;
  }
  const near = world.colliders.filter((k) => Math.abs(k.x - hunter.pos.x) < k.r + 1.5 && Math.abs(k.z - hunter.pos.z) < k.r + 1.5);
  const h = autoSteer(to, near.concat(bodyCols));
  const dir = new THREE.Vector3(Math.sin(h), 0, Math.cos(h));
  const vy = cam.yaw + cam.occSwing;
  const fw = new THREE.Vector3(-Math.sin(vy), 0, -Math.cos(vy)), rt = new THREE.Vector3(Math.cos(vy), 0, -Math.sin(vy));
  const k = Math.min(1, 0.45 + dist * 0.55);
  move.set(dir.dot(rt) * k, dir.dot(fw) * k);
}
function carveCancel81(why) {
  log('carve81: called off (' + why + ')');
  c81Last = { ...(c81Last || {}), result: 'cancelled', why };
  G.c81 = null;
}
function carveEvent81(e) {
  const c = G.c81;
  if (e.type === 'gatherKneel') { gatherEvent(e); return; }
  if (e.type === 'gatherStroke') {
    sfx.carve(e.i, e.i === e.n - 1);
    hunter.bladePoints(tmpA, tmpB);
    const p = tmpA.lerp(tmpB, 0.75);
    p.y = Math.max(p.y, heightAt(p.x, p.z) + 0.08);
    const F = GATHER.fleck, side = hunter.forward(tmpB).applyAxisAngle(THREE.Object3D.DEFAULT_UP, Math.PI / 2);
    stains.budget = 2;
    particles.burst('blood', p, F.blood + 2, { speed: F.speed, up: F.up, spread: 0.5, dir: side });
    particles.burst('hair', p, F.hair + 3, { speed: F.speed * 0.8, up: F.up, spread: 0.7, dir: side });
    hunter.addBlood('gather', 1);
    carveCut81(e.i);
  }
  if (e.type === 'gatherTake') {
    sfx.tie();
    carveCollect81();
  }
}
function carveCut81(i) {
  const c = G.c81;
  if (!c) return;
  const f = beast.forwardVec();
  const at = c.cut.clone().addScaledVector(f, (i - 1) * 0.22 * BEAST_SCALE);
  at.y -= (i - 1) * 0.04 * BEAST_SCALE;
  if (beast.carve81Cut(at, f.clone().multiplyScalar(i % 2 ? -1 : 1), hunter.pos.clone().setY(at.y), { lenMul: C81.cutLen, widMul: C81.cutWid })) c.cuts++;
}
function carveCollect81() {
  const c = G.c81;
  if (!c || c.collected) return 0;
  c.collected = true;
  const items = carveItems81();
  items.forEach((it, i) => {
    it.picked = true;
    it.el.remove();
    it.fly = { t: -i * C81.stagger, dur: CARVE81.fly, from: it.mesh.position.clone(), s0: it.mesh.scale.x, hide: it.id === 'hide' };
    it.flying = 0.001;
  });
  if (items.includes(G.autoTarget)) G.autoTarget = null;
  G.gatherQueue = G.gatherQueue.filter((l) => !items.includes(l));
  c.n = items.length;
  log('carve81: took ' + items.map((l) => l.id).join(','));
  return items.length;
}
function carveEnd81(why) {
  const c = G.c81;
  if (!c) return;
  if (c.phase === 'carve') {
    for (let i = c.cuts; i < 3 && c.cuts < 3; i++) carveCut81(i);
    if (!c.collected) { sfx.tie(); carveCollect81(); }
  }
  beast.carved81 = true;
  c81Last = { result: why, side: c.side, along: c.along, cuts: c.cuts, took: c.n, walkS: +(c.walkT ?? c.t).toFixed(2) };
  log('carve81: end (' + why + ')');
  G.c81 = null;
}
function skipCarve81(why) {
  if (!G.c81 || G.c81.phase !== 'carve') return false;
  if (hunter.state === 'gather') { hunter.state = 'move'; hunter.t = 0; hunter.gatherExit = 'skip'; }
  carveEnd81('skip:' + why);
  return true;
}
function carveFallback81(why) {
  const items = carveItems81();
  for (const it of items) pickUp(it);
  beast.carved81 = true;
  c81Last = { result: 'fallback', why, took: items.length };
  log('carve81: fallback (' + why + '), took ' + items.length);
  G.c81 = null;
}
function carveCam81(dt) {
  const K = C81.cam, c = G.c81, on = !!(c && c.phase === 'carve');
  if (on) {
    const H = hunter.pos, P = c.cut;
    let ux = H.x - P.x, uz = H.z - P.z;
    const ul = Math.hypot(ux, uz) || 1;
    ux /= ul; uz /= ul;
    const at = (sd) => [H.x + ux * K.back + uz * sd * K.side, H.z + uz * K.back - ux * sd * K.side];
    if (!C81CAM.side) {
      const pref = ((camera.position.x - H.x) * uz - (camera.position.z - H.z) * ux) >= 0 ? 1 : -1;
      C81CAM.side = 9;
      for (let pass = UX232.on ? 0 : 1; pass < 2 && C81CAM.side === 9; pass++) for (const sd of [pref, -pref]) {
        const [x, z] = at(sd), dl = Math.hypot(x - H.x, z - H.z) || 1;
        if (pass === 0 && lensInCrown232(world.trees, x, Math.max(heightAt(x, z), H.y) + K.height, z)) continue;
        if (!insideCollider(x, z) && occlusionDistance(H, (x - H.x) / dl, (z - H.z) / dl, dl) >= dl - 0.05) { C81CAM.side = sd; break; }
      }
    }
    if (C81CAM.side !== 9) {
      const [x, z] = at(C81CAM.side);
      C81CAM.shot.set(x, Math.max(heightAt(x, z), H.y) + K.height, z);
      const lx = H.x + (P.x - H.x) * K.lookK, lz = H.z + (P.z - H.z) * K.lookK;
      C81CAM.look.set(lx, heightAt(lx, lz) + K.lookY, lz);
    }
  }
  const want = on && C81CAM.side !== 9 ? 1 : 0;
  C81CAM.w += (want - C81CAM.w) * (1 - Math.exp(-(want ? K.inRate : K.outRate) * dt));
  if (!on && C81CAM.w < 0.003) { C81CAM.w = 0; C81CAM.side = 0; }
  const w = C81CAM.w;
  return w * w * (3 - 2 * w);
}
const MINE185 = { side: 1.75, back: 1.35, height: 1.3, lookK: 0.7, veinY: 0.5, inRate: 3.6, outRate: 3.2 };
const MINE195 = { ...MINE185, ...GROUND195M.mine };
const mine185 = { w: 0, side: 0, o: null, shot: new THREE.Vector3(), look: new THREE.Vector3(), from: new THREE.Vector3(), probe: new THREE.Vector3(), open: 0, shade: 0 };
const mine198K = { ...MINE185, back: 0, side: 0, lookUp: 0 };
function mineChoose198(M, H, o, ux, uz, pref) {
  const S = MINE198, d2r = Math.PI / 180;
  const sx = sun.position.x - sun.target.position.x, sy = sun.position.y - sun.target.position.y, sz = sun.position.z - sun.target.position.z, sl = Math.hypot(sx, sz);
  M.probe.set(H.x, H.y + S.chestY - 0.3, H.z);
  const sunRoom = sl > 1e-3 ? valley.camClear(M.probe, sx / sl, sz / sl, S.shadeRay, sy / sl) : 1e9;
  M.shade = Number.isFinite(sunRoom) && sunRoom < S.shadeRay ? 1 : 0;
  if (!M.shade && S.shadeOnly) return;
  let best = -1e9, bA = 0, bS = 0, bO = 0;
  for (let s2 = 0; s2 < 2; s2++) {
    const sd = s2 === 0 ? pref : -pref;
    for (let i = 0; i < S.az.length; i++) {
      const a = S.az[i] * d2r, ca = Math.cos(a), sa = Math.sin(a);
      const ddx = ux * ca + uz * sd * sa, ddz = uz * ca - ux * sd * sa, x = H.x + ddx * S.dist, z = H.z + ddz * S.dist;
      if (insideCollider(x, z)) continue;
      const ly = Math.max(heightAt(x, z), H.y) + S.height;
      const room = Math.min(occlusionDistance(M.from, ddx, ddz, S.dist), valley.camClear(M.from, ddx, ddz, S.dist, (ly - M.from.y - 0.3) / S.dist));
      if (!(room >= S.dist - 0.05)) continue;
      const lx = H.x + (o.x - H.x) * S.lookK, lz = H.z + (o.z - H.z) * S.lookK, va = Math.atan2(lx - x, lz - z);
      M.probe.set(x, ly - 0.3, z);
      let op = 0;
      for (let j = 0; j < S.fan.length; j++) {
        const b = va + S.fan[j] * d2r;
        op += Math.min(S.ray, valley.camClear(M.probe, Math.sin(b), Math.cos(b), S.ray, 0)) / S.ray;
      }
      op /= S.fan.length;
      const sc = op + S.side * Math.max(0, 1 - Math.abs(S.az[i] - S.sideAz) / S.sideW) + (sd === pref ? S.pref : 0);
      if (Number.isFinite(sc) && op >= S.minOpen && sc > best) { best = sc; bA = a; bS = sd; bO = op; }
    }
  }
  if (!bS) return;
  const K = mine198K;
  K.back = Math.cos(bA) * S.dist; K.side = Math.sin(bA) * S.dist; K.height = S.height;
  K.lookK = S.lookK; K.veinY = S.veinY; K.lookUp = S.lookUp; K.inRate = S.inRate; K.outRate = S.outRate;
  M.side = bS; M.k = K; M.open = bO;
}
const mine204K = { inRate: CAM204.mine.inRate, outRate: CAM204.mine.outRate, lookK: CAM204.mine.lookK, veinY: CAM204.mine.veinY, lookUp: CAM204.mine.lookUp, out: 0, dist: 0 };
const mine204P = new THREE.Vector3();
function mineChoose204(M, H, o) {
  const S = CAM204.mine, d2r = Math.PI / 180, F = o.def && o.def.face;
  let nx = F ? F[0] - o.x : H.x - o.x, nz = F ? F[1] - o.z : H.z - o.z, nl = Math.hypot(nx, nz);
  if (!(nl > 1e-3)) { nx = H.x - o.x; nz = H.z - o.z; nl = Math.hypot(nx, nz); }
  if (!(nl > 1e-3)) return;
  nx /= nl; nz /= nl;
  const tx = nz, tz = -nx;
  const sx = sun.position.x - sun.target.position.x, sy = sun.position.y - sun.target.position.y, sz = sun.position.z - sun.target.position.z, sl = Math.hypot(sx, sz);
  M.probe.set(H.x, H.y + MINE198.chestY - 0.3, H.z);
  const sunRoom = sl > 1e-3 ? valley.camClear(M.probe, sx / sl, sz / sl, MINE198.shadeRay, sy / sl) : 1e9;
  M.shade = Number.isFinite(sunRoom) && sunRoom < MINE198.shadeRay ? 1 : 0;
  const along = (H.x - o.x) * tx + (H.z - o.z) * tz;
  const s0 = Math.abs(along) > S.alongMin ? (along > 0 ? 1 : -1) : S.side;
  const vy = heightAt(o.x, o.z) + (o.top || 1) * S.veinY, ly = H.y + S.height;
  const lkx = H.x + (o.x - H.x) * S.lookK, lkz = H.z + (o.z - H.z) * S.lookK;
  let best = -1e9, bx = 0, by = 0, bz = 0, bO = 0, bA = 0, bD = 0;
  for (let s2 = 0; s2 < 2; s2++) {
    const sd = s2 === 0 ? s0 : -s0;
    for (let di = 0; di < S.dist.length; di++) {
      const D = S.dist[di];
      for (let i = 0; i < S.out.length; i++) {
        const a = S.out[i] * d2r, ca = Math.cos(a), sa = Math.sin(a);
        const ddx = tx * sd * ca + nx * sa, ddz = tz * sd * ca + nz * sa, x = H.x + ddx * D, z = H.z + ddz * D;
        if (!Number.isFinite(x + z) || insideCollider(x, z)) continue;
        const gy = heightAt(x, z);
        if (!(gy <= H.y + S.maxRise)) continue;
        const cy = Math.max(ly, gy + 0.6);
        const room = Math.min(occlusionDistance(M.from, ddx, ddz, D), valley.camClear(M.from, ddx, ddz, D, (cy - M.from.y - 0.3) / D));
        if (!(room >= D - 0.05)) continue;
        const hx = H.x - x, hz = H.z - z, hl = Math.hypot(hx, hz) || 1, vx = o.x - x, vz = o.z - z, vl = Math.hypot(vx, vz) || 1;
        if (vl < hl) {
          const k = (vx * hx + vz * hz) / (hl * hl), px = vx - hx * k, pz = vz - hz * k;
          if (k > 0 && Math.hypot(px, pz) < S.veinPad) continue;
        }
        const vL = vl - 1.0;
        if (vL > 0.3) {
          mine204P.set(x, cy - 0.3, z);
          const vr = Math.min(occlusionDistance(mine204P, vx / vl, vz / vl, vL), valley.camClear(mine204P, vx / vl, vz / vl, vL, (vy - cy) / vl));
          if (!(vr >= vL - 0.05)) continue;
        }
        const va = Math.atan2(lkx - x, lkz - z);
        mine204P.set(x, cy - 0.3, z);
        let op = 0;
        for (let j = 0; j < S.fan.length; j++) {
          const b = va + S.fan[j] * d2r;
          op += Math.min(S.ray, valley.camClear(mine204P, Math.sin(b), Math.cos(b), S.ray, 0)) / S.ray;
        }
        op /= S.fan.length;
        const into = Math.max(0, -(Math.sin(va) * nx + Math.cos(va) * nz));
        const sep = Math.abs(Math.atan2(Math.sin(Math.atan2(hx, hz) - Math.atan2(vx, vz)), Math.cos(Math.atan2(hx, hz) - Math.atan2(vx, vz)))) / d2r;
        const sc = op - S.wall * into - (sep < S.sep ? S.sepW : 0) + (sd === s0 ? S.pref : 0) - di * 0.02;
        if (Number.isFinite(sc) && sc > best) { best = sc; bx = x; by = cy; bz = z; bO = op; bA = S.out[i] * sd; bD = D; }
      }
    }
  }
  if (best <= -1e8) return;
  M.shot.set(bx, by, bz);
  if (!Number.isFinite(M.shot.x + M.shot.y + M.shot.z)) return;
  mine204K.out = bA; mine204K.dist = bD;
  M.side = 1; M.k = mine204K; M.open = bO;
}
function mineCam185(dt) {
  const M = mine185, m = valley && valley.state ? valley.state.mine : null, on = !!(m && m.o && hunter.state === 'gather');
  let K = M.k || (GROUND195M.on ? MINE195 : MINE185);
  if (on) {
    const H = hunter.pos, o = m.o;
    if (M.o !== o) { M.o = o; M.side = 0; M.k = null; K = GROUND195M.on ? MINE195 : MINE185; }
    let ux = H.x - o.x, uz = H.z - o.z;
    const ul = Math.hypot(ux, uz) || 1;
    ux /= ul; uz /= ul;
    if (!M.side) {
      let pref = ((camera.position.x - H.x) * uz - (camera.position.z - H.z) * ux) >= 0 ? 1 : -1;
      const sunS = (sun.position.x - sun.target.position.x) * uz - (sun.position.z - sun.target.position.z) * ux;
      if (Number.isFinite(sunS) && Math.abs(sunS) > 1e-3) pref = sunS > 0 ? 1 : -1;
      if (FIX190.on) pref = FIX190.mineSide;
      if (GROUND195M.on && GROUND195M.mine.first) pref = GROUND195M.mine.first;
      M.side = 9;
      M.from.set(H.x, H.y + 1.45, H.z);
      if (CAM204.on && valley) { mineChoose204(M, H, o); if (M.side !== 9) K = M.k; }
      else {
        if (MINE198.on && valley) mineChoose198(M, H, o, ux, uz, pref);
        if (M.side !== 9) K = M.k;
        const Ks = GROUND195M.on ? [MINE195, MINE185] : [MINE185];
        for (let kk = 0; kk < Ks.length * 2 && M.side === 9; kk++) {
          const KK = Ks[kk >> 1], k = kk & 1;
          const sd = k === 0 ? pref : -pref, x = H.x + ux * KK.back + uz * sd * KK.side, z = H.z + uz * KK.back - ux * sd * KK.side, dl = Math.hypot(x - H.x, z - H.z) || 1;
          const room = Math.min(occlusionDistance(M.from, (x - H.x) / dl, (z - H.z) / dl, dl), valley ? valley.camClear(M.from, (x - H.x) / dl, (z - H.z) / dl, dl, 0) : 1e9);
          if (!insideCollider(x, z) && room >= dl - 0.05) { M.side = sd; M.k = KK; K = KK; }
        }
      }
      log('mine185 shot ' + (M.side === 9 ? 'none (walled)' : 'side ' + M.side + (K === MINE195 ? ' wide195' : '') + (K === mine198K ? ' mine198 az ' + Math.round(Math.atan2(K.side, K.back) * 57.3) + ' open ' + M.open.toFixed(2) + ' shade ' + M.shade : '') + (K === mine204K ? ' cam204 out ' + K.out + ' dist ' + K.dist + ' open ' + M.open.toFixed(2) + ' shade ' + M.shade : '')));
    }
    if (M.side !== 9 && K === mine204K) {
      const lx = H.x + (o.x - H.x) * K.lookK, lz = H.z + (o.z - H.z) * K.lookK;
      M.look.set(lx, heightAt(o.x, o.z) + (o.top || 1) * K.veinY + (K.lookUp || 0), lz);
      if (!Number.isFinite(M.shot.x + M.shot.y + M.shot.z + M.look.x + M.look.y + M.look.z)) M.side = 9;
    } else if (M.side !== 9) {
      const x = H.x + ux * K.back + uz * M.side * K.side, z = H.z + uz * K.back - ux * M.side * K.side;
      M.shot.set(x, Math.max(heightAt(x, z), H.y) + K.height, z);
      const lx = H.x + (o.x - H.x) * K.lookK, lz = H.z + (o.z - H.z) * K.lookK;
      M.look.set(lx, heightAt(o.x, o.z) + (o.top || 1) * K.veinY + (K.lookUp || 0), lz);
      if (!Number.isFinite(M.shot.x + M.shot.y + M.shot.z + M.look.x + M.look.y + M.look.z)) M.side = 9;
    }
  }
  const want = on && M.side !== 9 ? 1 : 0;
  M.w += (want - M.w) * (1 - Math.exp(-(want ? K.inRate : K.outRate) * dt));
  if (!on && M.w < 0.003) { M.w = 0; M.side = 0; M.o = null; M.k = null; }
  if (!Number.isFinite(M.w)) M.w = 0;
  const w = M.w;
  return w * w * (3 - 2 * w);
}
const cards81 = [];
function card81(id) {
  const box = $('cards81');
  if (!box) return;
  let k = cards81.find((c) => c.id === id && c.t < C81.card.life);
  if (!k) {
    const el = document.createElement('div');
    el.className = 'card81';
    let src = '';
    try { src = craftUI.thumb(id); } catch { src = ''; }
    el.innerHTML = (src ? `<img alt="" src="${src}">` : `<i>${ICONS[id]}</i>`) + `<div><b>${ITEMS[id].name}</b><small></small></div><em></em>`;
    box.appendChild(el);
    k = { id, el, n: 0, t: 0 };
    cards81.push(k);
    while (cards81.length > C81.card.max) cards81.shift().el.remove();
    requestAnimationFrame(() => el.classList.add('in'));
  }
  k.n++; k.t = 0;
  k.el.classList.remove('out');
  k.el.querySelector('em').textContent = '×' + k.n;
  k.el.querySelector('small').textContent = '所持 ' + (G.inv[id] || 0);
  k.el.classList.remove('pop'); void k.el.offsetWidth; k.el.classList.add('pop');
}
function updateCards81(dt) {
  for (const k of cards81) {
    k.t += dt;
    if (k.t > C81.card.life) k.el.classList.add('out');
  }
  for (let i = cards81.length - 1; i >= 0; i--) if (cards81[i].t > C81.card.life + C81.card.fade) { cards81[i].el.remove(); cards81.splice(i, 1); }
}
const carveLbl81 = document.createElement('div');
carveLbl81.className = 'carve81';
carveLbl81.innerHTML = '<kbd>F</kbd> 解体する';
function updateCarveLabel81(state) {
  if (!state) { carveLbl81.style.display = 'none'; return; }
  if (!carveLbl81.parentNode) $('labels').appendChild(carveLbl81);
  carveLbl81.style.display = '';
  const p = project(tmpA.set(beast.pos.x, beast.pos.y + 0.85 * BEAST_SCALE, beast.pos.z), carveLbl81);
  if (!p) return;
  carveLbl81.classList.toggle('near', state === 'near');
}
const F227 = { c: [], n: 0, i: -1, prevRef: null, hiEl: null };
let hide314 = null;
let spire316 = null;
let shrine311 = null;
let keep319 = null;
let trail307 = null, deps305 = null;
let caravan305 = null;
let spring302 = null;
let outer298 = null;
for (let i = 0; i < 8; i++) F227.c.push({ kind: '', x: NaN, z: NaN, pr: 0, act: true, low: false, ref: null, prompt: '', name: '', use: '', it: null });
function fAdd227(kind, x, z, prompt, name, use, ref, it = null, low = false) {
  if (!prompt || F227.n >= F227.c.length) return;
  const c = F227.c[F227.n++];
  c.kind = kind; c.x = x; c.z = z; c.pr = F227.n; c.act = prompt.includes('<kbd>F</kbd>'); c.low = low;
  c.ref = ref; c.prompt = prompt; c.name = name || ''; c.use = c.act ? use : ''; c.it = it;
}
function thrownCall255() {
  return FIX256.on && mount238 && (hunter.state === 'down' || hunter.state === 'hurt') && mount238.recallOnly;
}
function recallPick255() {
  fAdd227('mount238', mount238.root.position.x, mount238.root.position.z, mount238.prompt(), '馬', '呼ぶ', 'mount238');
  F227.i = 0;
  F227.prevRef = null;
  return F227.c[0];
}
function fGather227() {
  F227.n = 0; F227.i = -1;
  if (!hunter) return null;
  if (thrownCall255()) return recallPick255();
  const H = hunter.pos;
  const l = nearestLoot(2.6);
  if (l) fAdd227('loot', l.to.x, l.to.z, '<kbd>F</kbd> 拾う', ITEMS[l.id] ? ITEMS[l.id].short : '', '拾う', l, l);
  if (H.distanceTo(LAYOUT.anvil) < 3) fAdd227('anvil', LAYOUT.anvil.x, LAYOUT.anvil.z, trap264 ? trap264.benchLine() : '<kbd>F</kbd> 鍛冶台を使う', '拠点の鍛冶台', '鍛冶', 'anvil');
  if (field218) { const p = field218.prompt(), q = p ? field218.near227() : null; if (p) fAdd227('field', q ? q.at.x : NaN, q ? q.at.z : NaN, p + (night279 && q && q.kind === 'rest' ? night279.restHint() : '') + (fish223 && !(cook286 && cook286.owns) ? fish223.restHint() : ''), q ? q.name : '', q && q.kind === 'forge' ? '鍛冶' : '休む', q || 'field'); }
  if (story218) { const p = story218.prompt(), q = p ? story218.near227() : null; if (p) fAdd227('story218', q ? q.x : NaN, q ? q.z : NaN, p, q ? q.def.title : '', p.includes('話す') ? '話す' : '調べる', q || 'story218'); }
  if (story223) { const p = story223.prompt(), q = p ? story223.near227() : null; if (p) fAdd227('story223', q ? q.x : NaN, q ? q.z : NaN, p, q ? '源蔵の書付' : '', '調べる', q || 'story223'); }
  if (valley) { const p = valley.prompt(), n = p && valley.npcs ? valley.npcs.nearest(H) : null; if (p) fAdd227('valley', n ? n.x : NaN, n ? n.z : NaN, p, n ? n.name : '', p.includes('話す') ? '話す' : p.includes('採掘') ? '採掘' : '調べる', n || 'valley'); }
  const sg232 = UX232.on && world && world.sign74 && !hunter.busy && !(beast && beast.state === 'dead') ? world.sign74.nearest(H) : null;
  const b248 = !!boat248 && boat248.near();
  if (b248) fAdd227('boat248', boat248.B.x, boat248.B.z, BOAT248.text.board, '丸木舟', '乗る', 'boat248');
  const recall = mount238 && mount238.recallOnly;
  if (!recall && FIX252.on && mount238 && !mount238.riding && mount238.near()) fAdd227('mount238', mount238.root.position.x, mount238.root.position.z, mount238.prompt(), '馬', '乗る', 'mount238');
  const a275 = bow275 ? bow275.fCand() : null, at275 = !!a275 || (BOW275.on && !!l && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 1.5);
  if (fish223 && !sg232) { const p = fish223.idlePrompt();
    if (p && FIX252.on && !at275) { fishSpot252(H.x, H.z, hunter.facing, X252.fish); fAdd227('fish', X252.fish[0], X252.fish[1], p, '水辺', '釣る', 'fish'); }
    else if (p && !b248 && !at275) fAdd227('fish', NaN, NaN, p, '', '釣る', 'fish', null, true);
  }
  if (sg232) fAdd227('sign74', sg232.x, sg232.z, '<kbd>F</kbd> 調べる', '', '調べる', sg232, null, true);
  if (nestNear245()) fAdd227('crag245', CR245.C.nest.x, CR245.C.nest.z, CRAG245.nest.prompt, CRAG245.nest.name, CRAG245.nest.use, 'crag245');
  if (limbNear249()) fAdd227('limb249', L249.at.findAt.x, L249.at.findAt.z, L249.F.prompt, L249.F.name, L249.F.use, 'limb249');
  const o298 = outer298 ? outer298.fCand() : null;
  if (o298) fAdd227('outer298', o298.x, o298.z, o298.prompt, o298.name, o298.use, o298.ref);
  const s302 = spring302 ? spring302.fCand() : null;
  if (s302) fAdd227('spring302', s302.x, s302.z, s302.prompt, s302.name, s302.use, s302.ref);
  const c305 = caravan305 ? caravan305.fCand() : null;
  const t307 = trail307 ? trail307.fCand() : null;
  if (t307) fAdd227('trail307', t307.x, t307.z, t307.prompt, t307.name, t307.use, t307.ref);
  const s316 = spire316 ? spire316.fCand() : null;
  if (s316) fAdd227('spire316', s316.x, s316.z, s316.prompt, s316.name, s316.use, s316.ref);
  const k319 = keep319 ? keep319.fCand() : null;
  if (k319) fAdd227('keep319', k319.x, k319.z, k319.prompt, k319.name, k319.use, k319.ref);
  const r311 = shrine311 ? shrine311.fCand() : null;
  if (r311) fAdd227('shrine311', r311.x, r311.z, r311.prompt, r311.name, r311.use, r311.ref);
  if (c305) fAdd227('caravan305', c305.x, c305.z, c305.prompt, c305.name, c305.use, c305.ref);
  if (HOUND274.on && hound269) { const p = hound269.prompt(); if (p) { const a = hound269.dogAt; fAdd227('hound269', a.x, a.z, p, 'ハヤテ', '手当て', 'hound269'); } }
  if (a275) fAdd227('bow275', a275.x, a275.z, a275.prompt, '矢', '拾う', 'bow275');
  const n279 = night279 ? night279.fCand() : null;
  if (n279) fAdd227('night279', n279.x, n279.z, n279.prompt, '松明立て', '夜支度', 'night279');
  if (recall && !F227.n) return recallPick255();
  if (!F227.n) { F227.prevRef = null; return null; }
  F227.i = pickF227(F227.c, F227.n, H.x, H.z, hunter.facing, F227.prevRef);
  if (HOUND274.on) F227.i = fPick274(F227.c, F227.n, F227.i);
  const c = F227.i >= 0 ? F227.c[F227.i] : null;
  if (recall && c) c.prompt += '　<kbd>B</kbd> 馬を呼ぶ';
  F227.prevRef = c ? c.ref : null;
  return c;
}
function fOther227() {
  let o = null, bs = Infinity;
  for (let i = 0; i < F227.n; i++) {
    const c = F227.c[i];
    if (i === F227.i || !c.act || c.low) continue;
    const d = Number.isFinite(c.x + c.z) ? Math.hypot(c.x - hunter.pos.x, c.z - hunter.pos.z) : 9;
    if (d < bs) { bs = d; o = c; }
  }
  return o;
}
function fieldUse280() {
  if (!field218) return false;
  const q = field218.near227();
  if (night279 && night279.restMenu && q && q.kind === 'rest' && !field218.busy && field218.prompt() && !field218.prompt().includes('休めない')) {
    const r = night279.restMenu(q.name, onRest => field218.interact(onRest));
    if (r !== null) return r;
  }
  return field218.interact();
}
function fDo227(c) {
  switch (c.kind) {
    case 'loot': return clickLoot(c.it);
    case 'anvil': openCraft(); return true;
    case 'field': return fieldUse280();
    case 'story218': return !!story218 && story218.interact();
    case 'story223': return !!story223 && story223.interact();
    case 'valley': return !!valley && valley.interact();
    case 'fish': return !!fish223 && fish223.interact();
    case 'boat248': return !!boat248 && boat248.interact();
    case 'mount238': FIX252.n.fHorse++; return !!mount238 && mount238.interact();
    case 'sign74': readSign74(c.it || c.ref); return true;
    case 'crag245': return nestTake245();
    case 'limb249': return limbTake249();
    case 'hound269': return !!hound269 && hound269.interact();
    case 'bow275': return !!bow275 && bow275.interact();
    case 'night279': return !!night279 && night279.interact();
    case 'outer298': return !!outer298 && outer298.interact();
    case 'spring302': return !!spring302 && spring302.interact();
    case 'trail307': return !!trail307 && trail307.interact();
    case 'spire316': return !!spire316 && spire316.interact();
    case 'shrine311': return !!shrine311 && shrine311.interact();
    case 'keep319': return !!keep319 && keep319.interact();
    case 'caravan305': return !!caravan305 && caravan305.interact();
    default: return false;
  }
}
window.__f227 = {
  F227,
  info: () => ({ on: FISH227.on, n: F227.n, i: F227.i, pick: F227.i >= 0 ? F227.c[F227.i].kind : null, prompt: $('prompt').innerHTML, use: $('tUse').textContent,
    cands: F227.c.slice(0, F227.n).map((c) => ({ kind: c.kind, x: +fin227(c.x).toFixed(2), z: +fin227(c.z).toFixed(2), act: c.act, name: c.name })), lit: F227.hiEl ? F227.hiEl.textContent : null }),
  drop(id, x, z) { const to = new THREE.Vector3(x, heightAt(x, z), z); return !!makeLoot(id, to.clone(), to, 0, true); },
};
const fin227 = (v) => (Number.isFinite(v) ? v : NaN);
function fLight227(el) {
  if (F227.hiEl === el) return;
  if (F227.hiEl) F227.hiEl.classList.remove('f227');
  F227.hiEl = el;
  if (el) el.classList.add('f227');
}
function interact() {
  if (uiOpen || G.forging || !hunter) return;
  if (valley && valley.dialogAdvance()) return;
  if (fish223 && fish223.busy) { fish223.press(); return; }
  if (dive330 && hunter.state === 'swim' && dive330.interact()) return;
  if (boat248 && boat248.aboard) { boat248.interact(); return; }
  if (mount238 && mount238.riding) { mount238.interact(); return; }
  if (G.c81) return;
  if (boat248 && hunter.state === 'swim' && boat248.near() && boat248.interact()) return;
  if (carvePrompt81() === 'near') { startCarve81(); return; }
  if (thrownCall255() && mount238.interact()) return;
  if (hunter.busy || G.autoTarget) {
    if (hunter.state === 'gather' || G.autoTarget) {
      let best = null, bd = 2.6 + GATHER.kneelDist;
      for (const it of G.loot) {
        if (it.picked || !it.landed || gatherBusyWith(it)) continue;
        const d = hunter.pos.distanceTo(it.to);
        if (d < bd) { bd = d; best = it; }
      }
      if (best) clickLoot(best);
    } else if (!G.gatherQueue.length) {
      const l = nearestLoot(2.6);
      if (l) clickLoot(l);
    }
    return;
  }
  if (FISH227.on) { const c = fGather227(); if (c && fDo227(c)) return; }
  const l = nearestLoot(2.6);
  if (l) { clickLoot(l); return; }
  if (trap264 && trap264.placing && trap264.interact()) return;
  if (boat248 && boat248.near() && boat248.interact()) return;
  if (mount238 && mount238.near() && mount238.interact()) return;
  if (quest231 && quest231.interact()) return;
  if (trap264 && trap264.interact()) return;
  if (hound269 && hound269.interact()) return;
  if (bow275 && bow275.interact()) return;
  if (night279 && night279.interact()) return;
  if (nestNear245() && nestTake245()) return;
  if (field218 && fieldUse280()) return;
  if (story218 && story218.interact()) return;
  if (story223 && story223.interact()) return;
  if (valley && valley.interact()) return;
  if (fish223 && fish223.interact()) return;
  if (hunter.pos.distanceTo(LAYOUT.anvil) < 3) { openCraft(); return; }
  const sg = world && world.sign74 && !(beast && beast.state === 'dead') ? world.sign74.nearest(hunter.pos) : null;
  if (sg) readSign74(sg);
}
function readSign74(sg) {
  if (!sg || !world || !world.sign74) return;
  const r = world.sign74.inspect(sg);
  banner(r.title, r.text, SIGN74.inspect.time);
  $('banner').classList.add('sign');
  log(`sign74: ${sg.kind} at ${sg.x.toFixed(1)}, ${sg.z.toFixed(1)}, ${r.glints} prints glint`);
}
const SIGN74_FEET = {};
function sign74Frame(t) {
  const S = world && world.sign74;
  if (!S) return;
  S.update(t, hunter ? hunter.pos : null);
  if (!SIGN74.on || !beast || !beast.alive || !beast.root || !beast.root.visible || !beast.feet) return;
  const v = beast.vel, sp = v ? Math.hypot(v.x, v.z) : 0;
  const dx = sp > 0.15 ? v.x : Math.sin(beast.facing || 0), dz = sp > 0.15 ? v.z : Math.cos(beast.facing || 0);
  for (const n of ['LegFL', 'LegFR', 'LegBL', 'LegBR']) {
    const F = beast.feet[n];
    if (!F || !F.planted || F.w <= 0.5 || F.fresh) continue;
    const last = SIGN74_FEET[n];
    if (last && Math.hypot(last.x - F.anchor.x, last.z - F.anchor.z) < SIGN74.live.minMove) continue;
    S.stampLive(F.anchor.x, F.anchor.z, dx, dz, t);
    if (!last) SIGN74_FEET[n] = { x: 0, z: 0 };
    SIGN74_FEET[n].x = F.anchor.x; SIGN74_FEET[n].z = F.anchor.z;
  }
}
const armor229 = ARMOR229.on ? createArmor229UI({
  state: () => G.armor229, inv: () => G.inv, log, thumb: (it) => craftUI.thumb(it),
  hide: (id) => hidden219(id) || hidden220(id) || hiddenApex220(id) || hiddenSerpent221(id) || hiddenEagle222(id) || hiddenCrab331(id, CRAB331.on && SEA329.on),
  canWear: () => (G.forging ? '鍛冶の最中は着替えられない' : ''),
  onChange: (why) => { saveGame(why); sfx.clank(); },
  onMade: (id) => { saveGame('armor229 made ' + id); sfx.clank(); banner(ARMOR229_DEF[id].name, '仕立てた　持ち物の「防具」で着替えられる'); log('armor229 made ' + id); },
  inv218: () => inv218, craft: () => craftUI,
}) : null;
const craftUI = createCraftUI({
  ext229: armor229 ? armor229.forge : null,
  state: () => ({ inv: G.inv, owned: G.owned, levels: G.levels, equipped: hunter ? hunter.weaponId : 'hunter' }),
  weapons: () => (hunter && hunter.weapons) || {},
  part: (file, name) => (name === ITEMS.ore.model && valley ? valley.lootMesh() : part(assets, file, name)),
  onForge: (id, isReforge) => startForge(id, isReforge),
  onEquip: (id) => { hunter.equip(id); saveGame('equip'); sfx.clank(); renderCraft(); updateWeaponLabel(); },
  onClose: () => closeCraft(),
  wake: PHONE362.on ? wake362 : null,
  log,
  hide: (id) => (id === 'tsubute' && !G.owned.includes(id) && !hihiReady181()) || hidden219(id) || hidden220(id) || hiddenApex220(id) || hiddenSerpent221(id) || hiddenEagle222(id) || hiddenGenzo226(id, G.owned) || hiddenArea227(id) || hiddenBeast233(id) || hiddenWild236(id) || hiddenRevisit234(id) || hiddenOikaku260(id) || hiddenQuest231(id, G.owned),
});
const FST = { anvil: LAYOUT.anvil, forge: LAYOUT.forge, obj: null, field: false, name: '鍛冶台', key: 'camp', mouth: null };
function setForgeStation(st) {
  if (st && st.field && st.anvil && st.forge) { FST.anvil = st.anvil; FST.forge = st.forge; FST.obj = st.obj || null; FST.field = true; FST.name = st.name; FST.key = st.key; FST.mouth = st.mouth || null; FST.src = st; }
  else { FST.anvil = LAYOUT.anvil; FST.forge = LAYOUT.forge; FST.obj = null; FST.field = false; FST.name = '鍛冶台'; FST.key = 'camp'; FST.mouth = null; FST.src = null; }
}
function openCraft(station = null) {
  if (!G.forging) setForgeStation(station);
  uiOpen = true;
  mouse.left = false;
  const tt = $('craft').querySelector('.ftitle small'); if (tt) tt.textContent = FST.field ? FST.name : '鍛冶台';
  $('craft').style.display = 'grid';
  craftUI.open();
}
function closeCraft() { if (inv218 && inv218.isOpen) return; uiOpen = false; $('craft').style.display = 'none'; craftUI.close(); }
$('craftClose').addEventListener('click', closeCraft);
function invEquipWhy218() {
  if (!hunter || G.forging) return '鍛冶の最中は持ち替えられない';
  if (hunter.state !== 'move' || hunter.busy) return '動作の最中は持ち替えられない';
  return '';
}
function openInv218(tab) {
  if (!inv218 || inv218.isOpen || !started || uiOpen || G.forging || !hunter || hunter.state === 'dead' || (field218 && field218.busy) || titleBlend) return;
  if (valley && valley.dialogOpen) return;
  uiOpen = true; mouse.left = false; keys.clear();
  inv218.open(tab);
}
function closeInv218() { if (!inv218 || !inv218.isOpen) return; inv218.close(); uiOpen = false; }
let map221Toast = 0;
const map221 = MAP221.on && FIELD218.on && $('inv218') ? createMap221({
  $, log, hunter: () => hunter, colliders: () => (world ? world.colliders : null), found: () => G.f218.found, inv: () => inv218,
  mods: { get beast() { return beast; }, get nushi() { return nushi; }, get hihi() { return hihi; }, get oni() { return oni220; }, get apex() { return apex220; }, get serpent() { return serpent221; }, get eagle() { return eagle222; }, get critters() { return critters; }, get lord() { return lord326; }, get suna() { return desert283; }, get crab() { return crab331; } },
  ext: () => ({ boar: G.kills, nushi: G.tally ? G.tally.nushi : 0, hihi: G.tally ? G.tally.hihi : 0 }),
  fishBest: (id) => (fish223 ? fish223.best(id) : 0),
  live: () => started && !!hunter && !titleBlend,
  up295: () => hunter.pos.y - heightAt(hunter.pos.x, hunter.pos.z),
  extra: () => { const a = story223 ? story223.mapMarks() : null, b = quest231 ? quest231.mapMarks() : null, c = hound269 && hound269.mapMarks ? hound269.mapMarks() : null; return [].concat(a || [], b || [], c || [], story218?.mapMarks() || [], caravan305?.mapMarks() || [], trail307?.mapMarks() || [], spire316?.mapMarks() || [], ura332 ? ura332.mapMarks() : []); },
  people: () => (ura332 ? ura332.mapPeople() : null),
  save: (why) => saveGame(why, { sync: false }),
  toast: (title, sub) => { const el = $('toast218'); if (!el) return; el.innerHTML = `<b>${title}</b><small>${sub}</small>`; el.classList.add('on'); clearTimeout(map221Toast); map221Toast = setTimeout(() => el.classList.remove('on'), 3200); },
}) : null;
if (!map221) for (const el of document.querySelectorAll('.m221')) el.remove();
const map298 = map221 && OUTER298.on ? createMap298({ extra: () => (trail307 ? trail307.paperMarks() : []), hunter: () => hunter, play: () => outer298, found: () => G.f218.found, log, inv: () => inv218 }) : null;
if (!BOAT248.on) for (const el of document.querySelectorAll('.boat248')) el.remove();
if (!RIVER253.on) for (const el of document.querySelectorAll('.river253')) el.remove();
if (!MOUNT238.on) for (const el of document.querySelectorAll('.mount238')) el.remove();
if (!COOK286.on) for (const el of document.querySelectorAll('.cook286')) el.remove();
if (!MOUNT238.on || !MOVE239.on) for (const el of document.querySelectorAll('.move239')) el.remove();
window.__move239 = { MOVE239, info: info239, get n() { return MOVE239.n; }, get last() { return MOVE239.last; } };
inv218 = FIELD218.on && $('inv218') ? createInv218({
  extraTabs: (map221 ? (map298 ? [pagedTab298(map221.tabs[0], map298, () => inv218), ...map221.tabs.slice(1)] : map221.tabs) : [])  .concat(fishTab223(() => fish223)).concat(cookTab286(() => cook286)).concat(armor229 ? [armor229.tab] : []),
  $, log,
  state: () => ({ inv: G.inv, owned: G.owned, levels: G.levels, equipped: hunter ? hunter.weaponId : 'hunter' }),
  rows: () => (quest231 ? (questUI.rows || []).concat(quest231.rows()) : questUI.rows || []).concat(ura332 ? ura332.rows() : []),
  done: () => (G.quests && Array.isArray(G.quests.done) ? G.quests.done.length : 0) + (quest231 ? quest231.done() : 0) + (ura332 ? ura332.done() : 0),
  record: () => {
    const c = field218 ? field218.counts() : { rests: 0, restsAll: 0, forges: 0, forgesAll: 0 };
    return { rest: field218 ? field218.nameOf(G.f218.rest) : '', ...c, extra: (quest231 ? quest231.recordExtra() : []).concat(ura332 ? ura332.recordExtra() : []) };
  },
  thumb: (it) => craftUI.thumb(it),
  story: STORY218.on || STORY223.on ? () => { const j = story218 ? story218.journal() : null; return story223 ? story223.journal(j) : j; } : null,
  canEquip: invEquipWhy218,
  hide: (id) => hidden219(id) || hidden220(id) || hiddenApex220(id) || hiddenSerpent221(id) || hiddenEagle222(id) || hiddenGenzo226(id, G.owned) || hiddenArea227(id) || hiddenBeast233(id) || hiddenWild236(id) || hiddenRevisit234(id) || hiddenOikaku260(id) || hiddenQuest231(id, G.owned),
  onEquip: (id) => { hunter.equip(id); saveGame('equip (inv218)'); sfx.clank(); updateWeaponLabel(); },
  onClose: () => closeInv218(),
}) : null;
const hihiReady181 = () => !!window.__hihi || /[?&]hihiq=1\b/.test(location.search);
const questUI = createQuestUI({
  Q: () => G.quests, inv: () => G.inv, npcs: () => (valley ? valley.npcs : null), dialogue: () => (valley ? valley.dialogue : null),
  camera, hunterPos: () => (hunter ? hunter.pos : null), hihi: hihiReady181, sfx, banner, addFloat: (t, p, c) => addFloat(t, p, c),
  save: (why) => saveGame(why), log,
  owned: () => G.owned,
  onReward: () => { HUD.invT = Math.max(HUD.invT, 4); if (craftUI.isOpen) renderCraft(); },
});
function questKill(kind, info) { questUI.killed(questOnKill(G.quests, kind, info)); if (map221) map221.killed(kind); if (quest231) quest231.killed(kind, info); if (ura332) ura332.killed(kind); }
const settingsAtLoad = { shadow: SETTINGS.shadow, tex: SETTINGS.tex };
function fillSelect(id, options, value) {
  const el = $(id);
  el.innerHTML = options.map(([v, label]) => `<option value="${v}">${label}</option>`).join('');
  el.value = value;
}
function settingsNote() {
  const needReload = $('setShadow').value !== settingsAtLoad.shadow || $('setTex').value !== settingsAtLoad.tex || !!(set338 && set338.needReload());
  const c = renderer.domElement;
  $('setNote').textContent = (needReload ? (set338 ? '画質・影・テクスチャの変更は再読み込みで反映される。' : '影・テクスチャの変更は再読み込みで反映される。') : '')
    + ` 現在の描画: ${c.width} × ${c.height}（影 ${QUALITY.shadowMap}）`;
  $('setReload').style.display = needReload ? '' : 'none';
}
function openSettings() {
  if ($('craft').style.display === 'grid') return;
  uiOpen = true; mouse.left = false;
  fillSelect('setRes', RES_OPTIONS, SETTINGS.res);
  fillSelect('setShadow', SHADOW_OPTIONS, SETTINGS.shadow);
  fillSelect('setTex', TEX_OPTIONS, SETTINGS.tex);
  fillSelect('setHelp', HELP_OPTIONS, SETTINGS.help);
  $('setVol').value = String(Math.round(volume01() * 100));
  $('setVolOut').textContent = $('setVol').value + '%';
  $('settings').style.display = 'grid';
  if (set338) set338.onOpen();
  settingsNote();
}
function closeSettings() { if ($('settings').style.display !== 'grid') return; $('settings').style.display = 'none'; uiOpen = false; if (set338) set338.onClose(); }
$('setRes').addEventListener('change', () => { saveSettings({ res: $('setRes').value }); resGov.reset(); renderer.setSize(innerWidth, innerHeight); settingsNote(); });
$('setShadow').addEventListener('change', () => { saveSettings({ shadow: $('setShadow').value }); settingsNote(); });
$('setTex').addEventListener('change', () => { saveSettings({ tex: $('setTex').value }); settingsNote(); });
$('setHelp').addEventListener('change', () => { saveSettings({ help: $('setHelp').value }); HUD.helpT = 0; });
setVolume(volume01());
$('setVol').addEventListener('input', () => {
  const v = Number($('setVol').value);
  $('setVolOut').textContent = v + '%';
  setVolume(v / 100);
  saveSettings({ vol: v });
});
$('setReload').addEventListener('click', () => { if (started) saveGame('settings'); location.reload(); });
$('setClose').addEventListener('click', closeSettings);
$('openSettings').addEventListener('click', (e) => { e.stopPropagation(); openSettings(); });
set338 = SET338.on ? createSet338({
  $, canvas: renderer.domElement, renderer, cam, lock: FIX181.lock, log, note: () => settingsNote(),
  started: () => started, uiOpen: () => uiOpen, forging: () => !!G.forging, titleBlend: () => !!titleBlend,
  dialogOpen: () => !!(valley && valley.dialogOpen), fishBusy: () => !!(fish223 && fish223.busy), invOpen: () => !!(inv218 && inv218.isOpen),
  ui: (on) => { uiOpen = !!on; mouse.left = mouse.right = false; keys.clear(); dodgeBuf = 0; jumpBuf238 = 0; },
  openSettings: () => openSettings(), closeInv: () => closeInv218(), settingsOpen: () => $('settings').style.display === 'grid',
  toast: (a, b, ms) => toast238(a, b, ms),
  unlockCam: () => { cam.lock = false; cam.lockYaw = undefined; }, bow: () => bow275, hunter: () => hunter,
}) : null;
touch363 = TOUCH363.on ? createTouch363({
  $, canvas: renderer.domElement, log, sound: unlockAudio, hush: hush363, relabel: () => { if (set338) set338.relabel(); },
  play: () => started && !uiOpen && !G.forging, talk: () => !!(valley && valley.dialogOpen), scene: () => !!G.forging,
  state: () => {
    const riding = !!(mount238 && mount238.riding), n = G.night279, dog = hound269 && G.hound269 && G.hound269.has ? hound269.dogState : 'home';
    return { riding, walking: riding && !!mount238.walk, aboard: !!(boat248 && boat248.aboard), swim: !!hunter && hunter.state === 'swim',
      bow: !!(bow275 && G.bow275 && G.bow275.bow), bowHeld: !!(bow275 && bow275.held), crouchable: !!bow275, crouch: !!(bow275 && bow275.crouch),
      light: !!(night279 && n && (n.torch || n.lantern)), lit: !!(n && n.lit), trap: !!(trap264 && trap264.kit363), placing: !!(trap264 && trap264.placing),
      dog: dog !== 'home' && dog !== 'down', horse: !!mount238, food: !!(cook286 && cook286.state.pouch.length) };
  },
}) : null;
function renderCraft() { craftUI.render(); }
function anvilBlade(id) {
  const w = hunter.weapons && hunter.weapons[id];
  if (!w) return null;
  const m = w.mesh.clone(true);
  m.visible = true; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.copy(w.mesh.scale);
  const mats = [], meshes = [];
  const hot = HOT119.on ? hotMats119() : null;
  let y0 = Infinity, y1 = -Infinity;
  m.traverse((o) => {
    o.visible = true;
    if (o.isMesh) {
      const src = [o.material].flat();
      const list = src.map((x) => {
        const c = x.clone(); if (!c.emissive) c.emissive = new THREE.Color();
        c.onBeforeCompile = x.onBeforeCompile; c.customProgramCacheKey = x.customProgramCacheKey;
        c.userData.e0 = c.emissive.clone(); c.userData.i0 = c.emissiveIntensity;
        mats.push(c); return c;
      });
      o.material = list.length === 1 ? list[0] : list; o.castShadow = false;
      meshes.push(o);
      o.userData.fin119 = o.material;
      o.userData.hot119 = hot ? (src.every((x) => w.edges.includes(x)) ? hot.edge : hot.body) : null;
      const img = hot && hot.mapped ? bladeMap119(o) : null;
      if (img) { o.userData.hot119.map = img; o.userData.hot119.bumpMap = img; }
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      y0 = Math.min(y0, o.geometry.boundingBox.min.y); y1 = Math.max(y1, o.geometry.boundingBox.max.y);
    }
  });
  if (hot) {
    const sc = w.mesh.scale.y || 1, gy = w.base / sc, ty = w.length / sc;
    hot.body.userData.uL.value.set(gy, ty, 0); hot.edge.userData.uL.value.set(gy, ty, 1);
    HOT119U.value.set(0, Number.isFinite(y0 + y1) ? (y0 + y1) / 2 : (gy + ty) / 2, 0);
  }
  const lay = new THREE.Group(); lay.add(m);
  m.rotation.z = -Math.PI / 2;
  lay.updateMatrixWorld(true);
  let s = new THREE.Box3().setFromObject(lay).getSize(new THREE.Vector3());
  if (s.z < s.y) lay.rotation.x = Math.PI / 2;
  lay.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(lay), c = box.getCenter(new THREE.Vector3());
  lay.position.set(-c.x, -box.min.y, -c.z);
  const g = new THREE.Group(); g.add(lay);
  g.position.copy(FST.anvil).setY(heightAt(FST.anvil.x, FST.anvil.z) + 0.86);
  g.rotation.y = Math.atan2(hunter.pos.x - FST.anvil.x, hunter.pos.z - FST.anvil.z) + Math.PI / 2;
  g.userData = { heat: 1, mats, meshes, hot119: false, mid119: Number.isFinite(y0 + y1) ? (y0 + y1) / 2 : 0.5 };
  scene.add(g);
  return g;
}
const HOT119 = {
  on: new URLSearchParams(location.search).get('forge113') !== '0',
  ramp: [[0.5, 0.035, 0.0], [1.0, 0.2, 0.015], [1.0, 0.42, 0.07]],
  glow: [0.2, 1.15],
  black: [0.14, 0.42],
  spine: 0.62,
  thin: 0.45,
  thinW: 0.045,
  tip: 0.7,
  root: 0.3,
  edgeMesh: 0.34,
  scaleCell: [0.013, 0.017],
  scaleCover: [0.36, 0.64],
  scaleCool: 0.36,
  struckW: 0.17,
  struckAdd: 0.5,
  struckFade: 5.5,
  struckAt: [-0.06, 0.16, 0.03, 0.1],
  shade: 0.6,
  relief: 0.5,
  bump: 1.2,
  rough: [0.72, 0.95],
  crust: [0.03, 0.026, 0.024], bare: [0.07, 0.056, 0.048], hilt: [0.05, 0.042, 0.036],
};
const HOT119U = { value: new THREE.Vector3() };
const FORGE129 = {
  on: new URLSearchParams(location.search).get('forge129') !== '0',
  ramp: [[0.42, 0.02, 0.0], [1.0, 0.2, 0.015], [1.0, 0.5, 0.1], [1.0, 0.8, 0.42]],
  glow: [0.3, 2.0],
  edgeMesh: 0.7,
  black: [0.08, 0.3],
  shade: 0.5,
  relief: 0.06,
  bump: 0.2,
  fleck: 0.008,
  fleckCover: [0.15, 0.5],
  fleckCool: 0.6,
  fleckFar: [0.004, 0.01],
  cardFade: 0.02,
  ctaDelay: 0.3,
};
let hot119 = null;
function bladeMap119(mesh) {
  for (const x of [mesh.material].flat()) if (x && x.map) return x.map;
  return null;
}
function hotMats119() {
  if (hot119) return hot119;
  const H = HOT119, C = H.ramp, v3 = (a) => `vec3(${a.map((x) => x.toFixed(4)).join(', ')})`;
  let map0 = null;
  for (const w of Object.values(hunter?.weapons || {})) w.mesh.traverse((o) => { if (o.isMesh && !map0) map0 = bladeMap119(o); });
  const F = FORGE129, F9 = F.on, R = F.ramp;
  const map129 = `#include <map_fragment>
        {
          float along = (vHp.y - uHotL119.x) / max(uHotL119.y - uHotL119.x, 1e-3);
          float blade = smoothstep(-0.03, 0.04, along);
          float em = uHotL119.z;
          float field = mix(1.0 - ${H.spine.toFixed(3)} * smoothstep(0.08, 1.0, vHd.x), ${F.edgeMesh.toFixed(3)}, em)
            * mix(1.0 - ${H.thin.toFixed(3)} * (1.0 - smoothstep(0.0, ${H.thinW.toFixed(4)}, vHd.y)), 1.0, em)
            * (1.0 - ${H.tip.toFixed(3)} * smoothstep(0.7, 1.0, along))
            * mix(${H.root.toFixed(3)}, 1.0, smoothstep(0.0, 0.14, along)) * blade;
          float hd = (vHp.y - uHot119.y) / ${H.struckW.toFixed(4)};
          float struck = uHot119.z * exp(-hd * hd) * blade * mix(1.0, 0.6, em);
          float tone = 1.0;
          #ifdef USE_MAP
            const vec3 HW = vec3(0.3, 0.59, 0.11);
            tone = clamp(dot(texture2D(map, vMapUv, 2.0).rgb, HW) / max(dot(texture2D(map, vMapUv, 5.0).rgb, HW), 1e-3), 0.5, 1.4);
          #endif
          // scale: one small irregular fleck in some of the cells, in patches, knocked off where the hammer fell
          vec2 fp = vec2(vHp.x + vHp.z * 0.37, vHp.y + vHp.z * 0.21) / ${F.fleck.toFixed(4)};
          vec2 ci = floor(fp), cf = fract(fp);
          float has = step(hq119(ci + 1.3), mix(${F.fleckCover[0].toFixed(3)}, ${F.fleckCover[1].toFixed(3)}, hn119(fp * 0.11 + 5.0)));
          vec2 fo = 0.3 + 0.4 * vec2(hq119(ci + 3.7), hq119(ci + 9.1));
          float fr = mix(0.125, 0.3, hq119(ci + 5.3));
          float fd = length((cf - fo) * vec2(1.0, 0.7 + 0.6 * hq119(ci + 7.9))) + (hn119(fp * 3.1) - 0.5) * 0.12;
          float fleck = has * (1.0 - smoothstep(fr * 0.6, fr, fd));
          float px = length(fwidth(vHp));
          hSc119 = mix(fleck, 0.05, smoothstep(${F.fleckFar[0].toFixed(4)}, ${F.fleckFar[1].toFixed(4)}, px)) * (1.0 - 0.85 * struck) * blade;
          hT119 = clamp(uHot119.x * field * (1.0 - ${F.relief.toFixed(3)} * clamp(1.0 - tone, 0.0, 0.5) * 2.0)
            + struck * ${H.struckAdd.toFixed(3)} * (0.35 + 0.65 * uHot119.x), 0.0, 1.2);
          vec3 iron = mix(${v3(H.bare)}, ${v3(H.crust)}, hSc119);
          diffuseColor.rgb = mix(${v3(H.hilt)} * (0.8 + 0.4 * hn119(vHp.xy * 60.0 + vHp.z * 40.0)), iron, blade);
        }`;
  const emit129 = `#include <emissivemap_fragment>
        {
          float ht = hT119;
          vec3 hc = ht < 0.5 ? mix(${v3(R[0])}, ${v3(R[1])}, ht / 0.5)
            : ht < 1.0 ? mix(${v3(R[1])}, ${v3(R[2])}, (ht - 0.5) / 0.5) : mix(${v3(R[2])}, ${v3(R[3])}, min((ht - 1.0) / 0.2, 1.0));
          float ndv = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
          totalEmissiveRadiance = hc * smoothstep(${F.black[0].toFixed(3)}, ${F.black[1].toFixed(3)}, ht)
            * (${F.glow[0].toFixed(3)} + ${(F.glow[1] - F.glow[0]).toFixed(3)} * ht * ht) * (${F.shade.toFixed(3)} + ${(1 - F.shade).toFixed(3)} * ndv)
            * (1.0 - ${F.fleckCool.toFixed(3)} * hSc119);
        }`;
  const compile = function (shader) {
    shader.uniforms.uHot119 = HOT119U; shader.uniforms.uHotL119 = this.userData.uL;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'attribute vec2 bladeD;\nvarying vec2 vHd;\nvarying vec3 vHp;\nvoid main() {\n  vHd = bladeD;\n  vHp = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `
        uniform vec3 uHot119;
        uniform vec3 uHotL119;
        varying vec2 vHd;
        varying vec3 vHp;
        float hq119(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float hn119(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hq119(i), hq119(i + vec2(1, 0)), f.x), mix(hq119(i + vec2(0, 1)), hq119(i + vec2(1, 1)), f.x), f.y); }
        float hT119 = 0.0, hSc119 = 0.0;
        void main() {`)
      .replace('#include <map_fragment>', F9 ? map129 : `#include <map_fragment>
        {
          float along = (vHp.y - uHotL119.x) / max(uHotL119.y - uHotL119.x, 1e-3); // 0 the guard's top .. 1 the tip
          float blade = smoothstep(-0.03, 0.04, along);
          float em = uHotL119.z;
          float field = mix(1.0 - ${H.spine.toFixed(3)} * smoothstep(0.08, 1.0, vHd.x), ${H.edgeMesh.toFixed(3)}, em)
            * mix(1.0 - ${H.thin.toFixed(3)} * (1.0 - smoothstep(0.0, ${H.thinW.toFixed(4)}, vHd.y)), 1.0, em)
            * (1.0 - ${H.tip.toFixed(3)} * smoothstep(0.7, 1.0, along))
            * mix(${H.root.toFixed(3)}, 1.0, smoothstep(0.0, 0.14, along)) * blade;
          float hd = (vHp.y - uHot119.y) / ${H.struckW.toFixed(4)};
          float struck = uHot119.z * exp(-hd * hd) * blade * mix(1.0, 0.6, em);
          // the relief painted on the blade's own image (texel against its blurred surroundings): hollows < 1 < raised
          float tone = 1.0;
          #ifdef USE_MAP
            const vec3 HW = vec3(0.3, 0.59, 0.11);
            tone = clamp(dot(sampledDiffuseColor.rgb, HW) / max(dot(texture2D(map, vMapUv, 4.0).rgb, HW), 1e-3), 0.5, 1.4);
          #endif
          // forge scale: small flakes with glowing cracks between, knocked off where the hammer fell
          // (averaged out once a flake is under ~2 px)
          vec2 sq = vec2(vHp.x / ${H.scaleCell[0].toFixed(4)} + vHp.z * 9.0, vHp.y / ${H.scaleCell[1].toFixed(4)});
          sq += vec2(hn119(sq * 0.55 + 11.0), hn119(sq * 0.55 + 23.0)) * 0.9;
          float sn = hn119(sq) * 0.55 + hn119(sq * 2.3 + 31.0) * 0.45;
          float px = length(fwidth(vHp));
          float cover = smoothstep(${H.scaleCover[0].toFixed(3)}, ${H.scaleCover[1].toFixed(3)}, sn);
          hSc119 = mix(cover, 0.62, smoothstep(${(H.scaleCell[0] * 0.5).toFixed(4)}, ${(H.scaleCell[0] * 1.5).toFixed(4)}, px)) * (1.0 - 0.75 * struck);
          hT119 = clamp(uHot119.x * field * (1.0 - ${H.scaleCool.toFixed(3)} * hSc119) * (1.0 - ${H.relief.toFixed(3)} * clamp(1.0 - tone, 0.0, 0.5) * 2.0)
            + struck * ${H.struckAdd.toFixed(3)} * (0.35 + 0.65 * uHot119.x), 0.0, 1.2);
          vec3 iron = mix(${v3(H.bare)}, ${v3(H.crust)} * (0.7 + 0.6 * hn119(sq * 3.1 + 47.0)), hSc119);
          diffuseColor.rgb = mix(${v3(H.hilt)} * (0.8 + 0.4 * hn119(vHp.xy * 60.0 + vHp.z * 40.0)), iron, blade) * tone;
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(${H.rough[0].toFixed(3)}, ${H.rough[1].toFixed(3)}, hSc119);`)
      .replace('#include <emissivemap_fragment>', F9 ? emit129 : `#include <emissivemap_fragment>
        {
          float ht = min(hT119, 1.0);
          vec3 hc = ht < 0.5 ? mix(${v3(C[0])}, ${v3(C[1])}, ht / 0.5) : mix(${v3(C[1])}, ${v3(C[2])}, (ht - 0.5) / 0.5);
          float ndv = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
          totalEmissiveRadiance = hc * smoothstep(${H.black[0].toFixed(3)}, ${H.black[1].toFixed(3)}, hT119)
            * (${H.glow[0].toFixed(3)} + ${(H.glow[1] - H.glow[0]).toFixed(3)} * hT119 * hT119) * (${H.shade.toFixed(3)} + ${(1 - H.shade).toFixed(3)} * ndv);
        }`);
  };
  const make = (name) => {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0, side: THREE.DoubleSide });
    mat.name = name;
    if (map0) { mat.map = map0; mat.bumpMap = map0; mat.bumpScale = F9 ? F.bump : H.bump; }
    mat.userData.uL = { value: new THREE.Vector3(0.3, 1, 0) };
    mat.onBeforeCompile = compile;
    mat.customProgramCacheKey = F9 ? () => 'hot129' : () => 'hot119';
    return mat;
  };
  hot119 = { body: make('Hot Blank'), edge: make('Hot Blank Edge'), mapped: !!map0 };
  return hot119;
}
function hot119Warm() {
  if (!HOT119.on) return;
  const speck = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), hotMats119().body);
  speck.name = 'hot119Warm'; speck.visible = false; speck.castShadow = false;
  speck.position.copy(LAYOUT.anvil).setY(heightAt(LAYOUT.anvil.x, LAYOUT.anvil.z) - 0.5);
  scene.add(speck);
}
function blankLook119(b, hot) {
  const U = b.userData;
  if (!U.meshes) return;
  let on = false;
  for (const o of U.meshes) {
    const h = hot && o.userData.hot119;
    o.material = h || o.userData.fin119;
    if (h) on = true;
  }
  U.hot119 = on;
}
function hotStrike119(b, i) {
  const A = HOT119.struckAt, y = b.userData.mid119 + A[i % A.length];
  HOT119U.value.y = Number.isFinite(y) ? y : 0.5;
  HOT119U.value.z = 1;
}
const FORGE_SCENE = {
  hits: [0.4, 0.85, 1.3],
  reveal: 1.65,
  end: 2.3,
  skipAfter: 0.12,
  cam: {
    in: 0.45, out: 0.6,
    side: 1.9,
    past: 0.55,
    height: 1.3,
    lookK: 0.6,
    push: 0.55,
    fov: 9,
  },
  sparks: 30, sparkSpeed: 5.5, sparkUp: 4.2, embers: 6,
  shake: 0.3,
  fire: { boost: 2.2, coal: 1.6, rise: 0.35, kick: 0.5, fall: 0.9, emberEvery: 0.07 },
  flash: { peak: 3.2, rise: 0.08, decay: 0.55 },
  bannerTime: 3.2,
};
let forgeCoalU = null;
function forgeCoalUniform() {
  if (forgeCoalU) return forgeCoalU;
  scene.getObjectByName('Forge')?.traverse((o) => {
    if (forgeCoalU || !o.isMesh) return;
    for (const m of [o.material].flat()) { const u = renderer.properties.get(m).uniforms; if (u && u.uFgPulse) { forgeCoalU = u.uFgPulse; break; } }
  });
  return forgeCoalU;
}
function forgeShot(H = hunter.pos) {
  const A = FST.anvil, S = FORGE_SCENE.cam;
  let ux = H.x - A.x, uz = H.z - A.z; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
  const px = -uz, pz = ux;
  const fd = (FST.forge.x - A.x) * px + (FST.forge.z - A.z) * pz;
  const free = (x, z) => !world.colliders.some((c) => (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + 0.35) ** 2);
  const sees = (x, z) => {
    if (!FORGE58.on) return true;
    const dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz) || 1;
    return occlusionDistance(tmpA.set(H.x, 0, H.z), dx / d, dz / d, d) >= d - 0.05;
  };
  const gy = heightAt(A.x, A.z);
  for (const s of fd > 0 ? [-1, 1] : [1, -1]) {
    const x = A.x + px * s * S.side - ux * S.past, z = A.z + pz * s * S.side - uz * S.past;
    if (free(x, z) && sees(x, z)) return new THREE.Vector3(x, Math.max(gy, heightAt(x, z)) + S.height, z);
  }
  const x = H.x + ux * 1.8 + px * 0.6, z = H.z + uz * 1.8 + pz * 0.6;
  return new THREE.Vector3(x, heightAt(x, z) + S.height + 0.3, z);
}
const FORGE58 = {
  on: true,
  walk: { max: 1.1, speed: 0.55, arrive: 0.12, dist: 0.92, slow: 0.5 },
  heatEnd: 1.3,
  lift: [1.3, 1.62],
  arcH: 0.45,
  hits: [1.95, 2.5, 3.05, 3.72],
  raise: 0.42,
  strike: 0.12,
  quench: 4.15,
  reveal: 4.6,
  cool: 1.4,
  end: 5.5,
  skipAfter: 0.12,
  sparks: 34, sparkLast: 1.5, sparkSpeed: 5.8, sparkUp: 4.4, embers: 7,
  shake: 0.26, shakeLast: 0.42, punch: 0.8, punchLast: 1.6,
  steam: 18, steamSize: 1.5, steamUp: 1.6,
  blankK: [0.35, 1.25],
  blankCool: 1.1,
  revealHeat: 0.85,
  skipHeat: 0.25,
};
const FORGE113 = {
  on: new URLSearchParams(location.search).get('forge113') !== '0',
  T: {
    ...FORGE58,
    walk: { max: 0.7, speed: 0.7, arrive: 0.12, dist: 0.92, slow: 0.5 },
    heatEnd: 0.5, lift: [0.5, 0.78], arcH: 0.35,
    hits: [1.05, 1.42, 1.79, 2.25], raise: 0.3, strike: 0.1,
    quench: 2.55,
    present: 2.8,
    toHand: 3.95,
    reveal: 4.2,
    end: 4.5,
    steam: 12, steamSize: 0.85,
    blankK: [0.3, 0.55],
    sparks: 30,
  },
  rise: 0.42,
  riseT: 0.45,
  toward: 0.2,
  away: 0.55,
  tilt: 0.32,
  sway: 0.55,
  swayRate: 0.9,
  coolT: 0.7,
  camDist: 2.2,
  camUp: 0.35,
  crane: 0.35,
  sides: [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5, Math.PI],
  swingCost: 0.35,
  pitch: 0.3,
  cardHold: 1.6,
  cardRead: 1.0,
  cardFade: 0.25,
  cta: { time: 5.0, walk: 7 },
};
let forgeMouthAt = null;
function forgeMouth() {
  if (FST.field ? FST.mouth : forgeMouthAt) return FST.field ? FST.mouth : forgeMouthAt;
  const o = FST.field ? FST.obj : scene.getObjectByName('Forge');
  let at;
  if (o) {
    o.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
    const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())).setY(0);
    if (dir.lengthSq() < 1e-4) dir.set(FST.anvil.x - FST.forge.x, 0, FST.anvil.z - FST.forge.z);
    dir.normalize();
    const pos = c.clone().addScaledVector(dir, Math.min(s.x, s.z) * 0.5 - 0.12);
    pos.y = box.min.y + s.y * 0.21;
    at = { pos, dir };
  } else {
    const dir = new THREE.Vector3(Math.sin(0.5), 0, Math.cos(0.5));
    at = { pos: FST.forge.clone().addScaledVector(dir, 0.5).setY(heightAt(FST.forge.x, FST.forge.z) + 0.35), dir };
  }
  if (FST.field) { FST.mouth = at; if (FST.src) FST.src.mouth = at; } else forgeMouthAt = at;
  return at;
}
function forgeSpot() {
  const A = FST.anvil, H = hunter.pos, d = FORGE58.walk.dist;
  let a0 = Math.atan2(H.x - A.x, H.z - A.z);
  if (Math.hypot(H.x - A.x, H.z - A.z) < 0.05) a0 = Math.atan2(-A.x, -A.z);
  const free = (x, z) => !world.colliders.some((c) => (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + 0.4) ** 2);
  for (const da of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
    const x = A.x + Math.sin(a0 + da) * d, z = A.z + Math.cos(a0 + da) * d;
    if (free(x, z)) return new THREE.Vector3(x, heightAt(x, z), z);
  }
  return H.clone();
}
const forgeYaw = () => Math.atan2(FST.anvil.x - hunter.pos.x, FST.anvil.z - hunter.pos.z);
function forgeWalkMove() {
  const f = G.forging;
  if (!f || !f.walking) return null;
  const W = (f.T || FORGE58).walk, dx = f.spot.x - hunter.pos.x, dz = f.spot.z - hunter.pos.z, dist = Math.hypot(dx, dz);
  if (dist < 1e-3) return null;
  const k = W.speed * Math.max(0.35, Math.min(1, dist / W.slow)) / dist;
  const vy = cam.yaw + cam.occSwing;
  const fx = -Math.sin(vy), fz = -Math.cos(vy), rx = Math.cos(vy), rz = -Math.sin(vy);
  return new THREE.Vector2((dx * rx + dz * rz) * k, (dx * fx + dz * fz) * k);
}
function forgeBlankHeat(b, h, K = FORGE58.blankK) {
  const C = FORGE58_POSE.heatColor, u = Math.max(0, Math.min(1, h || 0));
  for (const m of b.userData.mats) {
    if (u < 0.5) m.emissive.setRGB(...C[0]).lerp(tmpCol58.setRGB(...C[1]), u / 0.5);
    else m.emissive.setRGB(...C[1]).lerp(tmpCol58.setRGB(...C[2]), (u - 0.5) / 0.5);
    m.emissiveIntensity = K[0] + (K[1] - K[0]) * u;
  }
  if (b.userData.hot119) HOT119U.value.x = u;
}
const tmpCol58 = new THREE.Color();
function forgeBlankFinish113(b, h, k) {
  forgeBlankHeat(b, h, FORGE113.T.blankK);
  const u = Math.max(0, Math.min(1, k || 0));
  for (const m of b.userData.mats) {
    const e0 = m.userData.e0;
    if (!e0) continue;
    m.emissive.lerp(e0, u);
    m.emissiveIntensity += ((m.userData.i0 ?? 1) - m.emissiveIntensity) * u;
  }
}
const q113 = new THREE.Quaternion(), q113b = new THREE.Quaternion(), e113 = new THREE.Euler(), v113 = new THREE.Vector3(), v113b = new THREE.Vector3();
const AX_Y = new THREE.Vector3(0, 1, 0);
function smooth113(x) { const u = Math.max(0, Math.min(1, Number.isFinite(x) ? x : 1)); return u * u * (3 - 2 * u); }
function startForge(id, isReforge = false) {
  if (G.forging || !hunter || hunter.state === 'dead') return;
  const prevId = isReforge ? id : (hunter.weaponId || 'hunter'), prevLv = isReforge ? levelOf(id) : levelOf(prevId);
  if (isReforge ? !reforge(G.inv, id, G.owned, G.levels) : !craft(G.inv, id, G.owned)) return;
  closeCraft();
  mouse.left = false; keys.clear(); dodgeBuf = 0;
  clearGatherQueue(); cam.lock = false;
  const f113 = FORGE113.on && FORGE58.on;
  G.forging = { id, t: 0, hits: 0, reforge: isReforge, revealed: false, blade: anvilBlade(id), emberT: 0, f58: FORGE58.on, f113, T: f113 ? FORGE113.T : FORGE58, prevId, prevLv, card: false };
  const f = G.forging;
  if (PHONE362.on) ready362(hunter.weapons[id] && hunter.weapons[id].mesh, true);
  G.cta113 = null; $('cta113')?.classList.remove('on');
  if (f.f58) {
    G.crafted = true;
    saveGame(isReforge ? 'reforge (forging)' : 'craft (forging)', { equipped: id, sync: false });
    f.spot = forgeSpot();
    f.walking = hunter.state === 'move' && hunter.pos.distanceTo(f.spot) > f.T.walk.arrive;
    if (!f.walking) hunter.startForge58(forgeYaw(), f.T, 0);
    if (f.blade) {
      const M = forgeMouth(), b = f.blade;
      b.userData.anvilPos = b.position.clone(); b.userData.anvilRy = b.rotation.y;
      b.userData.mouthPos = M.pos.clone().addScaledVector(M.dir, 0.2); b.userData.mouthRy = Math.atan2(M.dir.x, M.dir.z) - Math.PI / 2;
      b.position.copy(b.userData.mouthPos); b.rotation.y = b.userData.mouthRy;
      b.userData.heat = 0;
      if (f.f113) blankLook119(b, true);
      forgeBlankHeat(b, 0, f.T.blankK);
    }
  } else {
    hunter.state = 'pick'; hunter.t = 0;
    const d = FST.anvil.clone().sub(hunter.pos);
    hunter.facing = Math.atan2(d.x, d.z);
  }
  G.forgeFx = { w: G.forgeFx ? G.forgeFx.w : 0, shot: forgeShot(f.f58 ? f.spot : hunter.pos), fire: 0, flash: 0, flashT: -1, active: true, heat: 0, f113: f.f113, pw: 0, pv: new THREE.Vector3(), pl: new THREE.Vector3(), po: FST.anvil.clone() };
  forgeCoalUniform();
  sfx.at(FST.forge.x, FST.forge.z).crackle();
  log((isReforge ? 'reforging ' : 'forging ') + id + (isReforge ? ' +' + levelOf(id) : '') + (f.f58 ? ' (forge58)' : '') + (f.f113 ? ' (forge113)' : ''));
}
function finishForgeNow(why) {
  if (!G.forging) return;
  log('forge finished (' + why + ')');
  endForge();
  if (G.forgeFx) G.forgeFx.heat = 0;
  hunter.setHeat58?.(0);
}
function updateForge58(f, dt) {
  const S = f.T || FORGE58, fx = G.forgeFx;
  if (f.walking) {
    const d = Math.hypot(f.spot.x - hunter.pos.x, f.spot.z - hunter.pos.z);
    if (d < S.walk.arrive || f.t >= S.walk.max || hunter.state !== 'move') {
      f.walking = false;
      hunter.startForge58(forgeYaw(), S, f.t);
    }
  }
  if (hunter.f58) hunter.f58.t = f.t;
  const b = f.blade;
  if (b && f.f113 && f.t >= S.present) present113(f, b, dt);
  else if (b) {
    const U = b.userData;
    if (f.t < S.lift[0]) { U.heat = Math.min(1, f.t / S.heatEnd); }
    else if (f.t < S.lift[1]) {
      const u = (f.t - S.lift[0]) / (S.lift[1] - S.lift[0]), e = u * u * (3 - 2 * u);
      b.position.lerpVectors(U.mouthPos, U.anvilPos, e);
      b.position.y += S.arcH * Math.sin(Math.PI * u);
      let dr = U.anvilRy - U.mouthRy; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
      b.rotation.y = U.mouthRy + dr * e;
      U.heat = 1;
    } else {
      if (!U.laid) { U.laid = true; b.position.copy(U.anvilPos); b.rotation.y = U.anvilRy; sfx.at(FST.anvil.x, FST.anvil.z).clank(); }
      U.heat = Math.max(f.t < S.quench ? 0.45 : 0.08, U.heat - dt * (f.t < S.quench ? S.blankCool : 2.5));
    }
    forgeBlankHeat(b, U.heat, S.blankK);
    if (U.hot119) { const z = HOT119U.value.z * Math.exp(-HOT119.struckFade * dt); HOT119U.value.z = Number.isFinite(z) ? z : 0; }
  }
  if (f.hits < S.hits.length && f.t >= S.hits[f.hits]) {
    const i = f.hits, last = i === S.hits.length - 1;
    sfx.forge(last ? 2 : Math.min(i, 1));
    const top = tmpA.copy(FST.anvil).setY(heightAt(FST.anvil.x, FST.anvil.z) + 0.92);
    particles.burst('spark', top, Math.round(S.sparks * (last ? S.sparkLast : 1)), { speed: S.sparkSpeed * (last ? 1.15 : 1), up: S.sparkUp });
    particles.burst('ember', top, S.embers, { speed: 1.4, up: 2.2, spread: 0.3 });
    if (b) b.userData.heat = 1;
    if (b && b.userData.hot119) hotStrike119(b, i);
    if (fx) fx.fire = Math.min(1.3, fx.fire + FORGE_SCENE.fire.kick);
    cam.trauma = Math.max(cam.trauma, last ? S.shakeLast : S.shake);
    cam.fovPunch = Math.max(cam.fovPunch, last ? S.punchLast : S.punch);
    f.hits++;
  }
  if (!f.quenched && f.t >= S.quench) {
    f.quenched = true;
    const top = tmpA.copy(FST.anvil).setY(heightAt(FST.anvil.x, FST.anvil.z) + 0.95);
    particles.burst('steam', top, S.steam, { speed: 0.7, up: S.steamUp, spread: 0.6, size: S.steamSize, alpha: f.f113 ? 0.5 : 1 });
    if (b) b.userData.heat = Math.min(b.userData.heat, 0.3);
    if (b && b.userData.hot119) { blankLook119(b, false); forgeBlankHeat(b, b.userData.heat, S.blankK); }
    if (sfx.quench) sfx.at(FST.anvil.x, FST.anvil.z).quench?.();
    log('forge quench');
  }
}
function present113(f, b, dt) {
  const S = f.T, P = FORGE113, U = b.userData, t = Math.max(0, f.t - S.present);
  if (!U.p113) {
    U.p113 = true;
    U.from113 = (U.anvilPos || b.position).clone();
    const L = world.forgeLight && !FST.field ? world.forgeLight.position : FST.forge;
    let fx0 = L.x - U.from113.x, fz0 = L.z - U.from113.z; const fl = Math.hypot(fx0, fz0) || 1; fx0 /= fl; fz0 /= fl;
    let sx = hunter.pos.x - U.from113.x, sz = hunter.pos.z - U.from113.z; const sl0 = Math.hypot(sx, sz) || 1; sx /= sl0; sz /= sl0;
    const shot0 = G.forgeFx ? G.forgeFx.shot : camera.position, a0 = Math.atan2(shot0.x - U.from113.x, shot0.z - U.from113.z);
    const sd = v113.copy(sun.position).sub(sun.target.position).normalize();
    const sunI = Number.isFinite(sd.x) ? sun.intensity : 0;
    const fd = fl > 0.1 && !FST.field ? (world.forgeLight?.intensity || 0) * Math.pow(Math.max(0, 1 - (fl / 9) ** 4), 2) / Math.pow(fl, 1.6) : 0;
    let best = null, bestScore = -Infinity;
    for (const a of P.sides) {
      const c = Math.cos(a), s = Math.sin(a), dx = fx0 * c + fz0 * s, dz = -fx0 * s + fz0 * c;
      const x = U.from113.x + dx * P.camDist, z = U.from113.z + dz * P.camDist;
      if (world.colliders.some((k) => (x - k.x) ** 2 + (z - k.z) ** 2 < (k.r + 0.3) ** 2)) continue;
      if (dx * sx + dz * sz > 0.8) continue;
      let da = Math.atan2(dx, dz) - a0; da = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
      const lit = sunI * Math.max(0, dx * sd.x + dz * sd.z + P.pitch * sd.y) + fd * Math.max(0, dx * fx0 + dz * fz0);
      const score = lit - P.swingCost * da;
      if (Number.isFinite(score) && score > bestScore) { bestScore = score; best = a; }
    }
    if (best === null) {
      const shot = G.forgeFx ? G.forgeFx.shot : camera.position;
      fx0 = shot.x - U.from113.x; fz0 = shot.z - U.from113.z; const sl = Math.hypot(fx0, fz0) || 1; fx0 /= sl; fz0 /= sl; best = 0;
    }
    const c = Math.cos(best), s = Math.sin(best);
    U.dx113 = fx0 * c + fz0 * s; U.dz113 = -fx0 * s + fz0 * c;
    const yaw = Math.atan2(U.dx113, U.dz113);
    U.yaw113 = Number.isFinite(yaw) ? yaw : 0;
    if (!Number.isFinite(U.dx113 + U.dz113)) { U.dx113 = Math.sin(U.yaw113); U.dz113 = Math.cos(U.yaw113); }
    U.heat113 = Math.max(0.08, Math.min(1, Number.isFinite(U.heat) ? U.heat : 0.3));
    U.ax113 = Number.isFinite(sx + sz) ? -sx : 0; U.az113 = Number.isFinite(sx + sz) ? -sz : 0;
    if (U.hot119) blankLook119(b, false);
    if (hunter.weapon && hunter.weapon.mesh.visible) { f.held119 = hunter.weapon.mesh; f.held119.visible = false; }
    forgeCard113(f);
    sfx.at(FST.anvil.x, FST.anvil.z).rareGlint();
    particles.burst('ember', U.from113, 6, { speed: 0.8, up: 1.4, spread: 0.25 });
  }
  const sm = smooth113;
  const r = sm(t / P.riseT);
  const fy = U.yaw113;
  b.position.copy(U.from113);
  b.position.x += (Math.sin(fy) * P.toward + (U.ax113 || 0) * P.away) * r; b.position.z += (Math.cos(fy) * P.toward + (U.az113 || 0) * P.away) * r;
  b.position.y += P.rise * r;
  if (f.t >= S.toHand && hunter.bladePoints) {
    hunter.bladePoints(v113, v113b);
    v113.lerp(v113b, 0.5);
    const u = sm((f.t - S.toHand) / Math.max(0.05, S.reveal - S.toHand));
    if (Number.isFinite(v113.x + v113.y + v113.z)) b.position.lerp(v113, u * u);
  }
  const turn = -P.sway + P.swayRate * t;
  q113.setFromAxisAngle(AX_Y, fy + Math.min(P.sway, turn));
  q113b.setFromEuler(e113.set(Math.PI / 2 - P.pitch, 0, 0)); q113.multiply(q113b);
  q113b.setFromAxisAngle(AX_Y, P.tilt); q113.multiply(q113b);
  b.quaternion.copy(q113);
  const k = sm(t / P.coolT);
  U.heat = U.heat113 * (1 - k);
  forgeBlankFinish113(b, U.heat, k);
}
function forgeCard113(f) {
  if (f.card) return;
  f.card = true;
  f.cardT = f.t;
  const lv = levelOf(f.id);
  const p0 = weaponPower(f.prevId, f.prevLv), p1 = weaponPower(f.id, lv);
  const d0 = swingDamage(f.prevId, 1, { level: f.prevLv, shown: true }), d1 = swingDamage(f.id, 1, { level: lv, shown: true });
  const dp = p1 - p0, sign = dp > 0 ? '+' : dp < 0 ? '−' : '±';
  const head = f.reforge ? (lv >= maxLevel(f.id) ? '鍛え切った。刃が熾火のように灯る。' : '刃が一段と熱を帯びた。') : '鍛え上げた。';
  const stats = `<span class="f113s">攻撃力　${p0} → <b>${p1}</b><em>${sign}${Math.abs(dp)}</em>　　満溜めの一撃　${d0} → <b>${d1}</b></span>`;
  banner(weaponName(f.id, lv), head + stats, Math.max(2.2, f.T.end - f.t + FORGE113.cardHold));
  $('banner').classList.add('forge', 'f113');
  $('banner').classList.toggle('f129', FORGE129.on);
  log(`forge113 card: ${f.prevId}+${f.prevLv} -> ${f.id}+${lv} power ${p0} -> ${p1}, full ${d0} -> ${d1}`);
}
function cardBack119(f) {
  const b = $('banner');
  if (!f.card || !b.classList.contains('f113') || !(G.banner > 0)) return;
  const shown = f.t - (Number.isFinite(f.cardT) ? f.cardT : f.t);
  if (shown >= FORGE113.cardRead) G.banner = Math.min(G.banner, FORGE129.on ? FORGE129.cardFade : FORGE113.cardFade);
  else { b.classList.add('side119'); G.banner = Math.min(G.banner, FORGE113.cardHold + 1); }
}
function cta113Start() {
  const gx = LAYOUT.gateX ?? 0, gz = LAYOUT.gateZ;
  const dx = gx - hunter.pos.x, dz = gz - hunter.pos.z;
  if (Math.hypot(dx, dz) > 1) {
    const yaw = Math.atan2(-dx, -dz);
    if (Number.isFinite(yaw) && !STEADY299.on) cam.yaw = yaw;
  }
  const e = $('cta113'), late = FORGE129.on;
  G.cta113 = { t: 0, x: hunter.pos.x, z: hunter.pos.z, up: !late };
  e?.classList.toggle('f129', late);
  if (!late) e?.classList.add('on');
}
function cta113Frame(dt) {
  const c = G.cta113;
  if (!c) return;
  c.t += Number.isFinite(dt) ? dt : 0;
  if (!c.up && c.t >= FORGE129.ctaDelay) { c.up = true; $('cta113')?.classList.add('on'); }
  const walked = hunter ? Math.hypot(hunter.pos.x - c.x, hunter.pos.z - c.z) : 0;
  if (c.t > FORGE113.cta.time || walked > FORGE113.cta.walk || G.huntActive || uiOpen || G.forging) {
    G.cta113 = null;
    $('cta113')?.classList.remove('on');
  }
}
function endForge58Hunter() {
  hunter.endForge58?.();
}
function forgeReveal(f) {
  if (f.revealed) return;
  f.revealed = true;
  if (f.held119) { f.held119.visible = !!(hunter.weapon && hunter.weapon.mesh === f.held119); f.held119 = null; }
  if (f.blade) { scene.remove(f.blade); for (const m of f.blade.userData.mats) m.dispose(); f.blade = null; }
  if (!G.owned.includes(f.id)) { log('forge reveal skipped: ' + f.id + ' not owned'); return; }
  delete hunter.g72.per[f.id];
  hunter.equip(f.id);
  if (hunter.state === 'pick') { hunter.state = 'move'; hunter.t = 0; }
  sfx.fanfare();
  if (f.f113) {
    if (f.reforge) applyForgeGlow();
    forgeCard113(f);
  } else if (f.reforge) {
    const lv = levelOf(f.id);
    applyForgeGlow();
    banner(weaponName(f.id, lv), lv >= maxLevel(f.id) ? '鍛え切った。刃が熾火のように灯る。' : `刃が一段と熱を帯びた。満溜め ${swingDamage(f.id, 1, { level: lv, shown: true })}`, FORGE_SCENE.bannerTime);
  } else {
    banner(weaponName(f.id, levelOf(f.id)), '鍛え上げた。もう一度、森へ。', FORGE_SCENE.bannerTime);
  }
  if (!f.f113) $('banner').classList.add('forge');
  if (G.forgeFx) G.forgeFx.flashT = 0;
  if (f.f58 && G.forgeFx) G.forgeFx.heat = f.f113 ? 0 : FORGE58.revealHeat;
  particles.burst('ember', hunter.pos.clone().setY(hunter.pos.y + 1.1), 10, { speed: 1.2, up: 1.6, spread: 0.4 });
  G.crafted = true;
  saveGame(f.reforge ? 'reforge' : 'craft');
  updateWeaponLabel();
  log((f.reforge ? 'reforged ' + f.id + ' +' + levelOf(f.id) : 'crafted ' + f.id));
}
function endForge() {
  const f = G.forging;
  if (!f) return;
  forgeReveal(f);
  G.forging = null;
  if (f.f58) endForge58Hunter();
  if (G.forgeFx) G.forgeFx.active = false;
  mouse.left = false;
  if (f.f113 && G.owned.includes(f.id)) { cardBack119(f); if (!FST.field) cta113Start(); }
}
function skipForge() {
  const f = G.forging;
  if (!f || f.t < (f.f58 ? (f.T || FORGE58).skipAfter : FORGE_SCENE.skipAfter)) return false;
  log('forge skipped at ' + f.t.toFixed(2));
  endForge();
  if (f.f58 && G.forgeFx) G.forgeFx.heat = Math.min(G.forgeFx.heat, FORGE58.skipHeat);
  return true;
}
function updateForge(dt) {
  const f = G.forging;
  if (!f) return;
  const S = FORGE_SCENE;
  f.t += dt;
  if (f.f58) {
    updateForge58(f, dt);
    const fx = G.forgeFx;
    if (fx && fx.fire > 0.3 && (f.emberT -= dt) <= 0) {
      f.emberT = S.fire.emberEvery;
      const L = FST.field ? forgeMouth().pos : world.forgeLight.position;
      particles.burst('ember', tmpB.set(L.x, L.y + 0.35, L.z), 1 + (Math.random() < 0.4 ? 1 : 0), { speed: 0.6, up: 2.4, spread: 0.3 });
    }
    if (f.t >= (f.T || FORGE58).reveal) forgeReveal(f);
    if (f.t >= (f.T || FORGE58).end) endForge();
    return;
  }
  if (!f.revealed && hunter.state === 'pick') hunter.t = Math.min(hunter.t, 0.25);
  if (f.hits < S.hits.length && f.t > S.hits[f.hits]) {
    const last = f.hits === S.hits.length - 1;
    sfx.forge(f.hits);
    const top = tmpA.copy(FST.anvil).setY(heightAt(FST.anvil.x, FST.anvil.z) + 0.92);
    particles.burst('spark', top, Math.round(S.sparks * (last ? 1.4 : 1)), { speed: S.sparkSpeed * (last ? 1.15 : 1), up: S.sparkUp });
    particles.burst('ember', top, S.embers, { speed: 1.4, up: 2.2, spread: 0.3 });
    if (f.blade) f.blade.userData.heat = 1;
    if (G.forgeFx) G.forgeFx.fire = Math.min(1.3, G.forgeFx.fire + S.fire.kick);
    cam.trauma = Math.max(cam.trauma, S.shake * (last ? 1.4 : 1));
    cam.fovPunch = Math.max(cam.fovPunch, last ? 1.6 : 0.8);
    f.hits++;
  }
  if (f.blade) {
    const b = f.blade; b.userData.heat = Math.max(0.25, b.userData.heat - dt * 1.4);
    for (const m of b.userData.mats) { m.emissive.setRGB(1, 0.1 + 0.16 * b.userData.heat, 0.01); m.emissiveIntensity = 0.06 + 0.3 * b.userData.heat; }
  }
  const fx = G.forgeFx;
  if (fx && fx.fire > 0.3 && (f.emberT -= dt) <= 0) {
    f.emberT = S.fire.emberEvery;
    const L = FST.field ? forgeMouth().pos : world.forgeLight.position;
    particles.burst('ember', tmpB.set(L.x, L.y + 0.35, L.z), 1 + (Math.random() < 0.4 ? 1 : 0), { speed: 0.6, up: 2.4, spread: 0.3 });
  }
  if (f.t >= S.reveal) forgeReveal(f);
  if (f.t >= S.end) endForge();
}
function updateForgeFx(realDt) {
  const fx = G.forgeFx;
  if (!fx) return 0;
  const S = FORGE_SCENE;
  fx.w = fx.active ? Math.min(1, fx.w + realDt / S.cam.in) : Math.max(0, fx.w - realDt / S.cam.out);
  const f = G.forging;
  if (fx.active && f && !f.revealed) fx.fire = Math.min(1.3, Math.max(fx.fire, Math.min(1, f.t / S.fire.rise)));
  else fx.fire = Math.max(0, fx.fire - realDt / S.fire.fall);
  if (fx.flashT >= 0) {
    fx.flashT += realDt;
    const F = S.flash;
    fx.flash = fx.flashT < F.rise ? fx.flashT / F.rise : Math.exp(-(fx.flashT - F.rise) / F.decay);
    if (fx.flash < 0.01) { fx.flash = 0; fx.flashT = -1; }
  }
  hunter.revealGlow = fx.flash * S.flash.peak;
  if (fx.heat > 0) fx.heat = Math.max(0, fx.heat - realDt * FORGE58.revealHeat / FORGE58.cool);
  if (fx.heat > 0 || hunter.heat58) hunter.setHeat58(fx.heat);
  if (!fx.active && fx.w <= 0 && fx.fire <= 0 && fx.flashT < 0 && !(fx.heat > 0)) { G.forgeFx = null; hunter.revealGlow = 0; hunter.setHeat58(0); return 0; }
  return fx.w * fx.w * (3 - 2 * fx.w);
}
function updateWeaponLabel() { $('weapon').innerHTML = `<b>${weaponName(hunter.weaponId, levelOf(hunter.weaponId))}</b>`; }
const R98 = { hunt: null, last: null };
function startHunt() {
  cam.lock = false; cam.lookK = 0; G.killCam = null;
  G.c81 = null; C81CAM.w = 0; C81CAM.side = 0;
  G.huntActive = true;
  G.huntCrash = 0;
  const old234 = oldDue234(G.quest231);
  const tempered203 = !old234 && temperedDue(G.quests, G.kills + 1);
  if (old234) beast.reset(oldHp234(beastHpFor(G.kills + 1)), G.kills + 1, { old234: true });
  else beast.reset(tempered203 ? temperedHp(beastHpFor(G.kills + 1)) : beastHpFor(G.kills + 1), G.kills + 1, { tempered: tempered203 });
  beast.root.visible = true;
  $('boss').style.display = 'none';
  const r98 = !!beast.r98?.on;
  const nb177 = G.owned.includes('blaze') ? nextReforgeRecipe('blaze', G.levels) : null;
  const road177 = hunt170 && hunt170.startOuting((G.owned.includes('fang') && !G.owned.includes('blaze') && G.inv.chippedTusk < 2) || (nb177?.chippedTusk || 0) > G.inv.chippedTusk || tempered203 || old234);
  banner(G.kills === 0 ? '狩猟開始' : `狩猟開始　其の${G.kills + 1}`, (r98 ? `${wx.live.label}　傷を負った${BEAST.name}が戻ってきた` : `${wx.live.label}　森の奥の広場に気配がある`).replace('森の奥の広場', road177 ? '渓谷へ下る谷間' : '森の奥の広場').replace('戻ってきた', road177 ? '谷間に戻ってきた' : '戻ってきた'));
  if (tempered203) banner(G.kills === 0 ? '狩猟開始' : `狩猟開始　其の${G.kills + 1}`, `${wx.live.label}　トゲの灯った${TEMPER203.short}が${road177 ? '谷間' : '広場'}に出た`);
  if (old234) banner(G.kills === 0 ? '狩猟開始' : `狩猟開始　其の${G.kills + 1}`, `${wx.live.label}　傷だらけの${OLD234.name}が${road177 ? '谷間' : '広場'}に戻ってきた`); 
  R98.hunt = { n: G.kills + 1, weapon: hunter.weaponId, level: levelOf(hunter.weaponId), hits: 0, dmg: 0, staggers: 0, gt: 0, fightT: 0, end: null, tempered: tempered203, breaks: 0, crashes: 0 };
  log('hunt start #' + (G.kills + 1) + ' hp ' + beast.maxHp + ' weather ' + wx.target + (r98 ? ' rematch98 scars ' + beast.rematch98Info().scars + ' (' + beast.r98.scarsFrom + ')' : '') + (tempered203 ? ' tempered203' : '') + (old234 ? ' old234' : ''));
}
function onKill() {
  if (R98.hunt) { R98.hunt.end = 'kill'; R98.last = R98.hunt; R98.hunt = null; log('rematch98 tally ' + JSON.stringify(R98.last)); }
  G.kills++;
  G.awaitReturn = true;
  const info203 = boarKillInfo(beast.tempered, G.huntCrash);
  if (beast.old234) info203.old234 = true;
  rollKillDrops(info203);
  questOnKill(G.quests, 'boar', info203);
  tallyKill(G.tally, 'boar', info203);
  if (quest231) quest231.killed('boar', info203);
  log('boar kill info ' + JSON.stringify(info203));
  saveGame('kill');
  G.slowmo = KILL.slowmo.len;
  {
    const bx = beast.pos.x - hunter.pos.x, bz = beast.pos.z - hunter.pos.z, bd = Math.hypot(bx, bz) || 1;
    const vy = cam.yaw + cam.occSwing;
    const lateral = (bx * Math.cos(vy) - bz * Math.sin(vy)) / bd;
    if (!STEADY299.on) G.killCam = { t: 0, side: Math.abs(lateral) > 0.08 ? Math.sign(lateral) : (cam.side || 1), yaw: cam.yaw, hold: KILL.cam.hold };
  }
  if (G.impact) G.impact.kill = true;
  sfx.roar(1.4, 0.7);
  if (beast.old234) setTimeout(() => { banner('討伐', OLD234.name + 'を仕留めた', 1.7); $('banner').classList.add('kill'); }, 700);
  else if (!beast.tempered) setTimeout(() => { banner('討伐', 'トゲオイノシシを仕留めた', 1.7); $('banner').classList.add('kill'); }, 700);
  else setTimeout(() => { banner('討伐', TEMPER203.name + 'を仕留めた', 1.7); $('banner').classList.add('kill'); }, 700);
  log('beast killed');
}
function countKill272(info) {
  G.kills++;
  tallyKill(G.tally, 'boar', info);
  if (world && world.setHistory) world.setHistory(G.kills, G.owned, hunter ? hunter.weaponId : 'hunter');
  log('hound272 boar kill counted: kills ' + G.kills + ' ' + JSON.stringify(info));
}
let woke218Done = false;
function wake218() {
  if (woke218Done || !field218 || !hunter) return null;
  woke218Done = true;
  const sp = restSpawn(G.f218);
  if (!sp) return null;
  tmpA.set(sp.x, heightAt(sp.x, sp.z), sp.z);
  if (!Number.isFinite(tmpA.y)) return null;
  hunter.reset(tmpA);
  WADE65.target = hunter.pos; WADE65.last = hunter.pos.clone();
  hunter.facing = sp.facing;
  cam.yaw = sp.yaw; cam.occSwing = 0; cam.lock = false; keep299(S299, cam);
  cam.target.copy(hunter.pos).setY(hunter.pos.y + 1.45);
  log('field218 woke at ' + G.f218.rest);
  return sp;
}
function danger218() {
  if (!hunter) return false;
  const H = hunter.pos;
  if (G.huntActive && beast && beast.alive && beast.root.visible && beast.noticed && Math.hypot(beast.pos.x - H.x, beast.pos.z - H.z) < 30) return true;
  if (nushi && Math.hypot(nushi.x - H.x, nushi.z - H.z) < 40 && nushi.fighting) return true;
  if (hihi && Math.hypot(hihi.x - H.x, hihi.z - H.z) < 40 && hihi.fighting) return true;
  if (oni220 && Math.hypot(oni220.x - H.x, oni220.z - H.z) < 40 && oni220.fighting) return true;
  if (apex220 && apex220.near(40)) return true;
  if (serpent221 && serpent221.near(40)) return true;
  if (eagle222 && eagle222.near(46)) return true;
  if (lord326 && lord326.near(46)) return true;
  if (crab331 && crab331.near(40)) return true;
  if (area227 && area227.near(44)) return true;
  if (beast233 && beast233.near(46)) return true;
  return false;
}
function respawnAtCamp() {
  cam.lock = false; cam.lookK = 0; G.killCam = null; G.slowmo = 0;
  G.c81 = null; C81CAM.w = 0; C81CAM.side = 0;
  sfx.chargeStop();
  if (G.pendingDrops?.length) dropLoot();
  const rp218 = field218 ? field218.respawnPoint() : null;
  hunter.reset(rp218 ? rp218.pos : LAYOUT.spawn);
  hunter.gore72Clean(1);
  cam.yaw = rp218 ? rp218.yaw : Math.PI; keep299(S299, cam);
  if (rp218) { hunter.facing = rp218.facing; cam.target.copy(hunter.pos).setY(hunter.pos.y + 1.45); }
  cam.occSwing = 0; cam.occGoal = 0; cam.occSoft = undefined; occState.vel = 0;
  down141.w.x = 0; down141.w.v = 0; down141.act = false; down141.fresh = false;
  G.huntActive = false;
  beast.root.visible = false;
  beast.alive = false;
  beast.warn.visible = false;
  $('boss').style.display = 'none';
  if (rp218) { banner('休み処に戻された', `${rp218.name}　体勢を立て直して、もう一度。`); log('field218 respawn at ' + G.f218.rest); } 
  else banner('拠点に戻された', '体勢を立て直して、もう一度。');
  if (set338) set338.fell();
}
const CARVE225 = { text: '獲物を解体する<br><small style="letter-spacing:0">獣のそばで F で解体（アイコンをクリックで一つずつ剥ぎ取りも可）</small>', target: null, label: '素材' };
const SIGN_LOOT230 = ['washiPlume'];
const PICK225 = { text: '落ちた素材を拾う<br><small style="letter-spacing:0">アイコンをクリックで剥ぎ取り（獣をクリックで全部）／ F</small>', target: null, label: '素材' };
function signHold225() {
  if (!hunter || !beast) return false;
  const H = hunter.pos;
  if (G.huntActive && beast.alive && beast.root.visible && beast.noticed && H.distanceTo(beast.pos) < 40) return true;
  if (G.pendingDrops?.length > 0 && H.distanceTo(beast.pos) < 40) return true;
  if (!beast.alive && beast.root.visible) for (const l of G.loot) if (!l.picked && H.distanceTo(l.to) <= 14) return true;
  return false;
}
const OB298 = {
  way: { text: '砂漠を西へ渡る<br><small style="letter-spacing:0">尾根の切れ目の先に、まだ地図にない外域がある</small>', target: new THREE.Vector3(706, 5, 20), label: '外域' },
  land: { text: '外域を歩く<br><small style="letter-spacing:0">高い所で F「見渡す」と、近くの場所が地図に載る</small>', target: null },
};
function objective() {
  const lootLeft = G.loot.some((l) => !l.picked);
  setSignHold225(signHold225());
  if (G.forging) return { text: '鍛冶の最中…', target: null };
  const o170 = hunt170 && hunt170.objective(lootLeft); if (o170) return o170;
  if (G.pendingDrops?.length > 0 && !beast.alive && hunter.state !== 'dead' && hunter.pos.distanceTo(beast.pos) < 30) return C81.on ? CARVE225 : PICK225;
  const H181 = hunter.pos, F1 = FIX181.ob;
  F1.gorge = !!valley && H181.z > (F1.gorge ? FIX181.gorgeOut : FIX181.gorgeIn);
  const engaged181 = G.huntActive && beast.alive && beast.noticed && H181.distanceTo(beast.pos) < 40;
  const lootNear181 = lootLeft && G.loot.some((l) => !l.picked && H181.distanceTo(l.to) <= 14);
  const boarRel181 = !F1.gorge || engaged181 || (hunt170 && hunt170.boarNear());
  const q181 = !engaged181 && !lootNear181 && !(G.huntActive && beast.alive && beast.noticed) ? questUI.objective() || (quest231 ? quest231.objective() : null) || (ura332 ? ura332.objective() : null) : null;
  if (q181) return q181;
  const vo = valley && !engaged181 && F1.gorge && !boarRel181 ? valley.objective(lootNear181) : null;
  if (vo) return vo;
  { const k = outer298 && !engaged181 && !lootNear181 ? line298(H181.x, outer298.state.seen.length) : ''; if (k) return (k === 'land' && trail307 && trail307.objective()) || OB298[k]; }
  if (F1.gorge && !boarRel181 && !lootNear181) { FIX181.down.target = valley.marks.beach; return FIX181.down; }
  const hunt181 = G.huntActive && boarRel181;
  if (hunt181 && beast.alive && beast.tracking && G.track?.lost) return { text: '血の跡を追え<br><small style="letter-spacing:0">手負いの獣は森の奥へ逃げた。点々と続く血をたどる</small>', target: null };
  if (hunt181 && beast.alive && beast.tempered) {
    const c203 = Math.min(2, G.huntCrash | 0);
    return { text: `${TEMPER203.name}を狩る<br><small style="letter-spacing:0">${beast.noticed ? '蹄で地面を掻いたら突進。木の幹の前で待ち、ぶつけさせてから倒す' : 'トゲが熾火のように灯った主。突進を木の幹にぶつけさせて倒すと熾芯が残る'}（激突 ${c203}/2）</small>`, target: beast.noticed ? null : (hunt170 && hunt170.boarHome()) || LAYOUT.clearing, label: '気配' };
  }
  if (hunt181 && beast.alive && beast.r98?.on && !beast.noticed) return { text: `傷を負った${BEAST.name}が戻ってきた<br><small style="letter-spacing:0">前の狩りの傷跡が残る獣は気配に敏い。突進は止まっても終わらない</small>`, target: (hunt170 && hunt170.boarHome()) || LAYOUT.clearing, label: '気配' }; 
  if (hunt181 && beast.alive && beast.r98?.on && (beast.r98.doubles < 1 || beast.r98.feints < 1) && (beast.r98.seq || 0) <= 2) return { text: `${BEAST.name}を狩る<br><small style="letter-spacing:0">突進をかわしても、振り向いてもう一度来る。踏み込んで止まったら、咆哮を待ってから回避</small>`, target: null, label: '気配' };
  if (hunt181 && beast.alive && G.owned.includes('fang') && !G.owned.includes('blaze') && G.inv.chippedTusk + (G.huntCrash ? 1 : 0) < 2) return { text: `${BEAST.name}を狩る<br><small style="letter-spacing:0">突進を木の幹へ誘え。激突で牙が欠ける（欠牙 ${G.inv.chippedTusk + (G.huntCrash ? 1 : 0)}/2）</small>`, target: beast.noticed ? null : LAYOUT.clearing, label: '気配' };
  const nextBlaze = G.owned.includes('blaze') ? nextReforgeRecipe('blaze', G.levels) : null;
  const chipHave = G.inv.chippedTusk + (G.huntCrash ? 1 : 0), chipNeed = nextBlaze?.chippedTusk || 0;
  if (hunt181 && beast.alive && chipNeed > chipHave) return { text: `${BEAST.name}を狩る<br><small style="letter-spacing:0">突進を木の幹へ誘え。激突で牙が欠ける（欠牙 ${chipHave}/${chipNeed}）</small>`, target: beast.noticed ? null : LAYOUT.clearing, label: '気配' };
  if (hunt181 && beast.alive) return { text: `${BEAST.name}を狩る<br><small style="letter-spacing:0">背のトゲが燃えたら突進の予兆。光の帯の外へ回避</small>`, target: beast.noticed ? null : (hunt170 && hunt170.boarHome()) || LAYOUT.clearing, label: '気配' }; 
  const far = lootLeft ? G.loot.find((l) => !l.picked && !SIGN_LOOT230.includes(l.id) && hunter.pos.distanceTo(l.to) > 14) : null;
  const near = lootLeft && G.loot.some((l) => !l.picked && hunter.pos.distanceTo(l.to) <= 14);
  if (near || far) {
    if (C81.on && carveValid81() && near) return { text: '獲物を解体する<br><small style="letter-spacing:0">獣のそばで F で解体（アイコンをクリックで一つずつ剥ぎ取りも可）</small>', target: null, label: '素材' };
    return { text: '落ちた素材を拾う<br><small style="letter-spacing:0">アイコンをクリックで剥ぎ取り（獣をクリックで全部）／ F</small>', target: far && !near ? far.to : null, label: '素材' };
  }
  if (canCraft(G.inv, 'fang', G.owned)) return { text: '拠点の鍛冶台で武器を作る', target: LAYOUT.anvil, label: '鍛冶台' };
  const f185 = forge185();
  if (canCraft(G.inv, 'blaze', G.owned) && f185.up === 'blaze') return { text: '拠点の鍛冶台で大鉈を鍛える', target: LAYOUT.anvil, label: '鍛冶台' };
  if (canCraft(G.inv, 'sei', G.owned) && f185.up === 'sei') return { text: '拠点の鍛冶台で蒼鉄の鉈を打つ<br><small style="letter-spacing:0">渓谷の蒼鉄鉱が五つそろった</small>', target: LAYOUT.anvil, label: '鍛冶台' };
  if (canReforge(G.inv, 'blaze', G.owned, G.levels) && f185.up === 'blaze+') return { text: `拠点の鍛冶台で焔を鍛え直す（+${levelOf('blaze') + 1}）`, target: LAYOUT.anvil, label: '鍛冶台' };
  if ((G.huntActive || G.awaitReturn) && !beast.alive && hunter.pos.z > LAYOUT.gateZ - 3) return { text: '拠点へ戻って体勢を整える<br><small style="letter-spacing:0">門をくぐり直すと次の狩りが始まる</small>', target: new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ - 4), label: '拠点' };
  if (G.kills === 0) return { text: '赤い布の門をくぐり、森へ狩りに出る', target: new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ), label: '門' };
  const note185 = f185.note ? `<br><small style="letter-spacing:0">鍛冶台では${f185.note}も打てる</small>` : '';
  if (nushi && nushi.alive && nushi.state.keep > 0 && nushi.hp < nushi.maxHp && !nushi.fighting) return { text: '手負いの淵ヌシが淵で待つ<br><small style="letter-spacing:0">傷が癒えないうちに、森を抜けて渓谷の奥へ</small>' + note185, target: hunter.pos.z < LAYOUT.forestStartZ ? new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ) : null, label: '門' };
  return { text: (G.crafted ? '鍛えた武器で、もう一度森へ' : 'もう一度森へ') + note185, target: hunter.pos.z < LAYOUT.forestStartZ ? new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ) : LAYOUT.clearing, label: hunter.pos.z < LAYOUT.forestStartZ ? '門' : '広場' };
}
const F185 = { up: '', note: '', ids: ['blaze', 'sei'] };
function forge185() {
  let best = 0;
  for (let i = 0; i < G.owned.length; i++) { const id = G.owned[i]; if (WEAPONS[id]) best = Math.max(best, weaponPower(id, levelOf(id))); }
  F185.up = ''; F185.note = '';
  for (let i = 0; i < F185.ids.length; i++) {
    const id = F185.ids[i];
    if (!canCraft(G.inv, id, G.owned)) continue;
    if (weaponPower(id, 0) > best) { if (!F185.up) F185.up = id; } else if (!F185.note) F185.note = WEAPONS[id].name;
  }
  if (canReforge(G.inv, 'blaze', G.owned, G.levels)) {
    if (weaponPower('blaze', levelOf('blaze') + 1) > best) { if (!F185.up) F185.up = 'blaze+'; } else if (!F185.note) F185.note = WEAPONS.blaze.name + '（鍛え直し）';
  }
  return F185;
}
function objective181(o, dt) {
  const S = FIX181.ob;
  if (S.shown && hunter.state === 'dead') return S.shown;
  if (!S.shown || o.text === S.shown.text || G.forging || o.text.startsWith('淵ヌシを倒す')) { S.shown = o; S.pend = ''; S.pendT = 0; return o; }
  if (S.pend !== o.text) { S.pend = o.text; S.pendT = 0; }
  S.pendT += dt > 0 ? dt : 0;
  if (S.pendT >= FIX181.hold) { S.shown = o; S.pend = ''; S.pendT = 0; }
  return S.shown;
}
const SPRAY = { side: 1.0, up: 0.6 };
const HIT_JOLT = [0.35, 0.65];
const TRAIL_HITSTOP_AGE = 0.5;
const SEPDBG = { cur: null, min: Infinity, shape: null };
function sepOpt(dt, cap) {
  if ((beast.state !== 'charging' && beast.state !== 'gore') || beast.attackHit) return { maxStep: SEP.push * dt };
  const ex = cap.ax - cap.bx, ez = cap.az - cap.bz;
  const side = Math.sign((hunter.pos.x - cap.bx) * ez - (hunter.pos.z - cap.bz) * ex) || 1;
  return { lateral: true, maxStep: SEP.chargeShove * dt, side };
}
function sepClear() {
  const cap = beast.bodyCapsule();
  if (cap) return { d: capsuleClear(hunter.pos, SEP.hunterR, cap), shape: 'capsule' };
  if (beast.state === 'dead' && beast.root.visible) {
    let d = Infinity;
    for (const c of beast.bodyColliders()) d = Math.min(d, Math.hypot(hunter.pos.x - c.x, hunter.pos.z - c.z) - c.r - 0.38);
    return { d, shape: 'carcass' };
  }
  return { d: null, shape: null };
}
function sepAfterBeast(dt) {
  const cap = beast.bodyCapsule();
  if (cap && capsuleClear(hunter.pos, SEP.hunterR, cap) < 0) {
    capsulePush(hunter.pos, SEP.hunterR, cap, sepOpt(dt, cap));
    const q = hunter.pos.clone(); resolveCircle(q, 0.38, world.colliders, true);
    hunter.pos.set(q.x, VERT238.on ? hunter.pos.y : heightAt(q.x, q.z), q.z);
  } else if (!cap && beast.state === 'dead' && beast.root.visible) {
    const q = hunter.pos.clone(); resolveCircle(q, 0.38, beast.bodyColliders(), true);
    if (q.x !== hunter.pos.x || q.z !== hunter.pos.z) hunter.pos.set(q.x, VERT238.on ? hunter.pos.y : heightAt(q.x, q.z), q.z);
  }
  const s = sepClear();
  SEPDBG.cur = s.d; SEPDBG.shape = s.shape;
  if (s.d != null) SEPDBG.min = Math.min(SEPDBG.min, s.d);
}
const HB238 = { minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
function env238Of() {
  return {
    h: heightAt, cols: world.colliders,
    blocked: (ax, az, bx, bz) => (az < 109.5 || bz < 109.5 || inSea329(bx, bz) || inSea329(ax, az) || ridgeSide373(bx) || ridgeSide373(ax)) && free218Blocked(ax, az, bx, bz, heightAt, REACH240.on && SWIM238.on),
    climbable: (x, z) => inSea329(x, z) || climb361(x, z) || ridgeOpen373(x, z, 1.5) || (z > LAYOUT.gateZ + 2 || (DESERT291.on && x > 140) || (CLIMB294.on && !camp294(x, z))) && (z > 108 ? ((REACH240.on && z > AREA227.carveZ) || valleyWall238(x, z) < 0.3) && !face245(x, z) : CLIMB294.on ? rimDes291(x, z) < 0.05 : rimRise218(x, z) < 0.05) || bank386(x, z),
    refuses: CLIMB294.on ? refuses294 : null, wet: CLIMB294.on ? () => wx.target === 'rain' : null,
    camp: CLIMB294.on ? camp294 : null,
    reach: REACH240.on ? reachAt245 : null,
    water: REACH240.on && SWIM238.on ? (x, z) => waterAt238(x, z) : null,
    inBounds: (x, z) => {
      if (!FREE218.on) { const b = walkBounds218(); return x > b.minX && x < b.maxX && z > b.minZ && z < (valley ? 296 : b.maxZ); }
      const b = free218Bounds(z, HB238, !valley, x);
      return x > b.minX + 0.5 && x < b.maxX - 0.5 && z > b.minZ + 0.5 && z < b.maxZ - 0.5;
    },
    inRock: valley ? (x, y, z) => inRock236(x, y, z, 0.04) : null,
    out387: valley ? rockOut387 : null,
    rock247: ROPE247.on ? face245 : null,
    roof247: ROPE247.on ? (x, z) => Math.abs(z - LAYOUT.gateZ) < 0.8 && Math.abs(x - LAYOUT.gateX) < 2.3 : null,
  };
}
function camp294(x, z) { return !(z > VERT238.campZ) && Math.hypot(x, z) < LAYOUT.campRadius + CLIMB294.camp.r; }
function refuses294(ax, az, bx, bz, grade) {
  const g0 = VRC238.grade, o0 = VRC238.own;
  VRC238.grade = grade; VRC238.own = true;
  let no = false;
  try { const sea9 = inSea329(bx, bz) || inSea329(ax, az), des9 = ridgeSide373(bx) || ridgeSide373(ax); no = ((az < 109.5 || bz < 109.5 || sea9 || des9) && free218Blocked(ax, az, bx, bz, heightAt, true)) || (!!valley && !sea9 && !des9 && valleySteep294(ax, az, bx, bz)); } finally { VRC238.grade = g0; VRC238.own = o0; }
  return no;
}
const T294 = { S: treedState294(), hit: false, struck: false, pin: false, deaf: false, to: [0, 0], go: new THREE.Vector3(), boltT: 0 };
if (CLIMB294.on) WILD165.safeAt = (x, z) => z < LAYOUT.forestStartZ - 2 || T294.S.phase === 'gaveUp';
function treed294Frame(dt) {
  const S = T294.S, V = hunter.v238;
  const live = beast.alive && beast.state !== 'dead' && !beast.fled;
  const standing = !!V && !V.air && hunter.state !== 'dead' && hunter.state !== 'down' && hunter.state !== 'ride238';
  const ev = live ? treedStep294(S, dt, { up: hunter.pos.y - beast.pos.y, standing, engaged: !!beast.noticed, hit: T294.hit, struck: T294.struck }) : '';
  T294.hit = false; T294.struck = false;
  if (!live) { S.t = 0; S.c = 0; S.phase = ''; S.bolt = false; }
  if (ev === 'bolt' && WILD165.on) {
    boltTo294(beast.pos.x, beast.pos.z, hunter.pos.x, hunter.pos.z, walkBounds218(), 3, T294.to);
    beast.w165GiveUp();
    beast.startAct('trot', [CLIMB294.treed.boltMax, CLIMB294.treed.boltMax]);
    beast.grazeTarget = T294.go.set(T294.to[0], 0, T294.to[1]);
    beast.w165Spd = WILD165.trotSpeed;
    if (!beast.lifeDeaf) { beast.lifeDeaf = true; T294.deaf = true; }
    T294.boltT = CLIMB294.treed.boltMax;
    log('climb294 struck from a perch: the boar goes off to ' + T294.to[0].toFixed(0) + ', ' + T294.to[1].toFixed(0));
  } else if (ev) log('climb294 treed: ' + ev);
  if (T294.boltT > 0) {
    T294.boltT -= dt;
    const calm = live && beast.state === 'wander' && beast.foraging && (beast.act === 'trot' || beast.act === 'home165');
    if (!calm || S.phase !== 'gaveUp' || Math.hypot(beast.pos.x - T294.go.x, beast.pos.z - T294.go.z) < 1.5) T294.boltT = 0;
    else if (beast.grazeTarget !== T294.go) beast.grazeTarget = T294.go;
  }
  if (T294.deaf && !(T294.boltT > 0)) { beast.lifeDeaf = false; T294.deaf = false; }
  if (S.phase === 'treed' && beast.state === 'stalk') { beast.stalkTime = 99; T294.pin = true; }
  else if (T294.pin && S.phase !== 'treed') { if (beast.stalkTime > 2) beast.stalkTime = 0.6; T294.pin = false; }
}
const C294 = { taught: false, v: new THREE.Vector3() };
function climbEvent294(e) {
  const p = hunter.pos;
  if (e.type === 'scramble238') {
    sfx.step(0.16); sfx.scrape180(0.14);
    particles.burst('dust', C294.v.set(p.x, p.y + 0.1, p.z), 3, { speed: 0.9, up: 0.4 });
    if (!C294.taught && started && !titleBlend) { C294.taught = true; toast238(CLIMB294.teach.title, CLIMB294.teach.sub, 4200); }
    log('climb294 scramble at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1));
  } else if (e.type === 'scrambleTop238') { sfx.step(0.14); log('climb294 top ' + e.h.toFixed(2) + ' m'); }
  else if (e.type === 'slide238') { sfx.scrape180(0.5); addFloat('息が切れて滑り落ちる', C294.v.set(p.x, p.y + 2.1, p.z), ''); log('climb294 slide'); }
  else if (e.type === 'slideTick238') { sfx.scrape180(0.18); particles.burst('dust', C294.v.set(p.x, p.y + 0.08, p.z), 4, { speed: 1.5, up: 0.5, spread: 0.5 }); }
  else if (e.type === 'slideEnd238') { sfx.step(0.2); particles.burst('dust', C294.v.set(p.x, p.y + 0.08, p.z), 6, { speed: 1.2, up: 0.5, spread: 0.6 }); }
}
let reach295;
window.__tree295 = { TREE295, at: () => TREE295.at, rig: () => reach295, hunter: () => hunter };
const T295 = { seen: false, top: false, v: new THREE.Vector3() };
function aloft295() {
  const V = hunter.v238;
  return TREE295.on && !!V && !V.air && !!TREE295.at && hunter.pos.y - heightAt(hunter.pos.x, hunter.pos.z) > 1.4;
}
const PREY295 = { x: 0, z: 0, gap: 0 };
function prey295(cur) {
  const p = hunter.pos, K = hunter.v238.pl5, kept = TREE295.fall && K && K.aim, lx = -Math.sin(cam.yaw), lz = -Math.cos(cam.yaw);
  let b = null, bs = -Infinity, gap = 0;
  const see = (q, g) => {
    const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
    if (!(d < 8) || !(p.y - q.y > 0.6 || kept)) return;
    const c = d < 1 ? 1 : (dx * lx + dz * lz) / d;
    if (!kept && c < 0.35) return;
    const s = kept ? -Math.hypot(q.x - K.tx, q.z - K.tz) : c * 3 - d * 0.25;
    if (s > bs) { bs = s; b = q; gap = g; }
  };
  if (cur) see(cur, TREE295.plunge.gap);
  if (critters) for (const c of critters.list) if (c.alive && !c.gone && c.inScene && !(c.hop > 1.2) && !c.K.noHit) see(c, c.K.hitR * c.scale + 0.75);
  if (!b) return null;
  PREY295.x = b.x; PREY295.z = b.z; PREY295.gap = gap;
  return PREY295;
}
function treeEvent295(e) {
  const p = hunter.pos, c = Math.sin(hunter.facing), s = Math.cos(hunter.facing);
  if (e.type === 'grab238') {
    sfx.barkGrip295(1.5); sfx.step(0.12);
    if (!T295.seen && started && !titleBlend) { T295.seen = true; toast238('木に登る', 'W・S で上下、A・D で幹を回る、Space で手を離す', 4200); }
    log('tree295 hold ' + (TREE295.at || hunter.v238.cl.c.tree295).sp);
  } else if (e.type === 'grip238') {
    sfx.barkGrip295(0.8);
    if (Math.random() < 0.35) particles.burst('chip', T295.v.set(p.x + c * 0.3, p.y + 1.9, p.z + s * 0.3), 1, { speed: 0.5, up: 0.1 });
  } else if (e.type === 'treeTop295') {
    sfx.brush(0.5);
    particles.burst('fallLeaf', T295.v.set(p.x, p.y + 2.4, p.z), 7, { speed: 0.7, up: 0.2, spread: 1.4 });
    if (!T295.top && started && !titleBlend) { T295.top = true; toast238('木の上', '左クリックで下へ飛びかかる。R で見ている方へ跳ぶ', 4600); }
    log('tree295 top ' + e.h.toFixed(2) + ' m');
  } else if (e.type === 'plunge295') {
    if (e.spring) { sfx.brush(0.6); if (TREE295.at) particles.burst('fallLeaf', T295.v.set(p.x, p.y + 1.6, p.z), 8, { speed: 1, up: 0.3, spread: 1.2 }); }
    sfx.heave180(0.35);
    log('tree295 plunge' + (e.spring ? ' off a perch' : ' in the air') + ' at ' + (p.y - heightAt(p.x, p.z)).toFixed(2) + ' m');
  }
}
function vertEvent238(e) {
  const p = hunter.pos;
  if (e.type === 'plunge295' || e.type === 'treeTop295' || (e.type === 'grab238' && e.kind === 'tree') || (e.type === 'grip238' && !e.scramble && TREE295.at)) { treeEvent295(e); return; }
  if (e.type === 'scramble238' || e.type === 'scrambleTop238' || e.type === 'slide238' || e.type === 'slideTick238' || e.type === 'slideEnd238') { climbEvent294(e); return; }
  if (e.type === 'plunge238') { plunge240Fx(e); return; }
  if (e.type === 'noroute238') { ropeRouteHint241(); return; }
  if (e.type === 'land238' && Number.isFinite(e.W) && e.kind !== 'soft') { plunge240Fx(e); return; }
  if (e.type === 'mantle238' && e.catch) sfx.step(0.2);
  if (e.type === 'wall239') {
    if (face245(e.x, e.z) || face245(p.x + Math.sin(hunter.facing) * 0.7, p.z + Math.cos(hunter.facing) * 0.7)) { toast238(CRAG245.hand[0], CRAG245.hand[1]); sfx.scrape180(0.12); log('crag245 hand hint'); }
    else if (e.z > 108 && !ridgeSide373(e.x) && valleyWall238(e.x, e.z) >= 0.3) { toast238(MOVE239.wall.title, MOVE239.wall.sub); sfx.scrape180(0.12); log('move239 wall hint at ' + e.x.toFixed(1) + ', ' + e.z.toFixed(1)); }
    return;
  }
  if (e.type === 'jump238') {
    sfx.step(e.run ? 0.2 : 0.14);
    particles.burst('dust', tmpA.set(p.x, p.y + 0.05, p.z), e.run ? 5 : 3, { speed: 1.2, up: 0.6 });
  } else if (e.type === 'land238') {
    const k = Math.max(0, Math.min(1, e.h / 8));
    if (e.kind === 'soft') sfx.step(0.12);
    else { sfx.step(0.22); sfx.stomp(0.2 + 0.5 * k); }
    if (e.kind === 'heavy' || e.kind === 'hard' || e.kind === 'roll' || (e.kind === 'plunge' && e.h > 2.5)) sfx.bodyFall(0.3 + 0.6 * k);
    if (e.kind === 'plunge') { particles.burst('dust', tmpA.set(e.x, e.y + 0.05, e.z), 5 + Math.round(8 * k), { speed: 3.2 + 2 * k, up: 0.15, spread: 0.9 }); particles.burst('grit', tmpA.set(e.x, e.y + 0.05, e.z), 5 + Math.round(6 * k), { speed: 2.2 + k, up: 2.2, spread: 0.6 }); }
    else particles.burst('dust', tmpA.set(e.x, e.y + 0.06, e.z), 3 + Math.round(10 * k), { speed: 1.4 + 2 * k, up: 0.5 + k, spread: 0.6 });
    cam.trauma = Math.max(cam.trauma, 0.04 + 0.36 * k);
    if (e.dmg > 0) { sfx.hurt(); addFloat('-' + e.dmg, tmpA.set(p.x, p.y + 1.9, p.z), ''); }
    if (e.kind === 'hard') addFloat('着地の衝撃', tmpA.set(p.x, p.y + 2.2, p.z), '');
    log('vert238 land ' + e.kind + ' ' + e.h.toFixed(2) + ' m' + (e.dmg ? ' dmg ' + e.dmg : ''));
  } else if (e.type === 'mantle238' || e.type === 'vault238') {
    sfx.step(0.16);
    if (e.type === 'mantle238') sfx.scrape180(0.22);
    log('vert238 ' + e.type + ' ' + e.h.toFixed(2) + ' m');
    if (!e.catch && !e.fromClimb && !e.rope && teachNow245(started && !fight243() && !G.c81 && !G.gather && !titleBlend)) { TC243.last = 'ledge'; toast238(ROPE243.teach.text.ledge[0], ROPE243.teach.text.ledge[1], ROPE243.teach.show); saveGame('teach245', { sync: false }); log('crag245 teach ledge at the ' + e.type); }
  } else if (e.type === 'grab238') { sfx.step(0.18); sfx.scrape180(0.2); log('vert238 grab ' + e.kind); }
  else if (e.type === 'grip238') sfx.step(0.07);
  else if (e.type === 'hop238') sfx.scrape180(0.3);
  else if (e.type === 'slip238') { sfx.scrape180(0.5); addFloat('力尽きて手が離れた', tmpA.set(p.x, p.y + 2.2, p.z), ''); }
  else if (e.type === 'leap238' || e.type === 'drop238') sfx.step(0.12);
}
window.__vert238 = { VERT238, heightAt, get state() { return readout238(hunter); }, read: () => readout238(hunter) };
window.__climb294 = { CLIMB294, read: () => ({ ...readout294(), phase: hunter && hunter.v238 ? hunter.v238.phase : '', treed: T294.S.phase }), audit: (seed, opt) => import('./climb294-audit.js').then((m) => m.audit294(seed, opt)) };
const RP241 = { noneAt: -1e9, routeSeen: false, p: new THREE.Vector3(), look: [0, 0, 0], n: { hints: 0, route: 0 }, why: '', whyN: {}, py: NaN, pw: 0 };
function ropeRouteHint241() {
  if (ROPE243.on) { TC243.t = 9; TC243.ask = true; return; }
  if (!ROPE241.on || RP241.routeSeen) return;
  RP241.routeSeen = true; RP241.n.route++;
  toast238(ROPE241.hint.route, ROPE241.hint.routeSub);
  log('rope241 route hint');
}
function ropeEvent241(e) {
  const p = hunter.pos, P = RP241.p;
  if (e.type === 'windup241') { if (e.kind === 'rappel') sfx.scrape180(0.14); else sfx.ropeWhirr241(!!e.air); }
  else if (e.type === 'throw241') sfx.ropeThrow241(e.T);
  else if (e.type === 'bite241') {
    if (Number.isFinite(e.x + e.y + e.z)) {
      P.set(e.x, e.y + 0.05, e.z);
      sfx.at(e.x, e.z).ropeBite241(e.kind === 'rappel' ? 0.6 : 1);
      particles.burst('dust', P, e.kind === 'rappel' ? 3 : 7, { speed: 1.1, up: 0.9, spread: 0.5 });
      particles.burst('grit', P, e.kind === 'rappel' ? 2 : 5, { speed: 1.6, up: 1.4, spread: 0.5 });
    }
    log('rope241 bite ' + e.kind + ' ' + (hunter.r241 ? hunter.r241.a.dist.toFixed(1) : '?') + ' m');
  } else if (e.type === 'go241') sfx.ropeCreak241(1.1);
  else if (e.type === 'creak241') { sfx.ropeCreak241(0.7); if (e.face) sfx.step(0.06); }
  else if (e.type === 'rasp241') { sfx.ropeRasp241(0.9); sfx.step(0.05); }
  else if (e.type === 'top241') {
    sfx.step(0.14);
    if (e.kind !== 'mantle' && Number.isFinite(e.x + e.y + e.z)) particles.burst('dust', P.set(e.x, e.y + 0.05, e.z), 4, { speed: 1.2, up: 0.6 });
    log('rope241 ' + e.kind + ' after ' + (hunter.r241 ? hunter.r241.lastT.toFixed(2) : '?') + ' s on the rope');
  } else if (e.type === 'off241') {
    if (e.kind === 'let' || e.kind === 'stuck') sfx.ropeRasp241(0.5);
    log('rope241 off: ' + e.kind);
  } else if (e.type === 'none241') {
    const now = performance.now() / 1000, why = ROPE243.on && e.why && ROPE243.text[e.why] ? e.why : '';
    if (now - RP241.noneAt > (why && why !== RP241.why ? 0.6 : ROPE241.hint.every)) {
      RP241.noneAt = now; RP241.n.hints++; RP241.why = why;
      if (e.tired) addFloat(ROPE241.hint.tired, tmpA.set(p.x, p.y + 2.2, p.z), '');
      else if (why === 'ride' && boat248 && boat248.aboard) { toast238(BOAT248.text.rope[0], BOAT248.text.rope[1]); RP241.whyN.boat = (RP241.whyN.boat || 0) + 1; log('rope243 none: in the canoe'); }
      else if (why) { toast238(ROPE243.text[why][0], ROPE243.text[why][1]); RP241.whyN[why] = (RP241.whyN[why] || 0) + 1; log('rope243 none: ' + why); }
      else if (FIX252.on && LK244.on) { toast238(FIX252.crag.text[0], FIX252.crag.text[1]); FIX252.n.cragSay++; log('fix252 the lookout: no way down this face'); }
      else if (FIX256.on && limbNear256(L247.list, p.x, p.z)) { toast238(FIX256.limb.text[0], FIX256.limb.text[1]); FIX256.n.limbSay++; log('fix256 none by a bough tree'); }
      else toast238(ROPE241.hint.none, ROPE241.hint.noneSub);
    }
    sfx.step(0.05);
  }
}
const TC243 = { t: 0, ask: false, s: { free: false, fight: false, ledge: false, rope: false, water: false, horse: false, rappel: false },
  pl: { ok: false, H: NaN, top: 0, faceS: 0, landS: 0, lx: 0, lz: 0 }, rap: anchor241(), places: null, last: '' };
function fight243() {
  if (hunt170 && hunt170.camTarget()) return true;
  return !!(beast && beast.alive && beast.root.visible && beast.noticed && Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < 26);
}
function teach243Frame(dt, input, locked) {
  if (!ROPE243.on || !started || !(dt > 0)) return;
  TC243.t += dt;
  if (TC243.t < ROPE243.teach.scan) return;
  const el = Math.min(TC243.t, 1), ask = TC243.ask;
  TC243.t = 0; TC243.ask = false;
  const S = TC243.s, T = ROPE243.teach, p = hunter.pos, seen = TEACH243.seen;
  S.free = !locked && hunter.state === 'move' && !(hunter.v238 && hunter.v238.air) && !G.autoTarget && !G.c81 && !G.gather && !titleBlend;
  S.fight = fight243();
  S.ledge = false; S.rope = false; S.water = false; S.horse = false; S.rappel = false;
  if (S.free && !S.fight && TEACH243.cool <= el) {
    const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing), moving = !!input.move && input.move.lengthSq() > 0.09;
    if (!seen.horse && mount238 && !mount238.riding && mount238.pos && Math.hypot(mount238.pos.x - p.x, mount238.pos.z - p.z) < T.horse) S.horse = true;
    if (!seen.ledge && moving && VERT238.on && !camp294(p.x, p.z) && !(TREE295.at && TREE295.aloft)) {
      const L = probeLedge238(p.x, p.z, fx, fz, p.y, heightAt, TC243.pl);
      S.ledge = L.ok && L.H >= T.ledge.min && L.H <= T.ledge.max && L.faceS <= T.ledge.near;
    }
    if (!seen.water && SWIM238.on && waterAt238(p.x, p.z).depth < T.water.dry) {
      for (let i = 0; i < T.water.ahead.length; i++) if (waterAt238(p.x + fx * T.water.ahead[i], p.z + fz * T.water.ahead[i]).depth >= SWIM238.enter) S.water = true;
    }
    if (!seen.rope && ROPE241.on && !camp294(p.x, p.z)) {
      let tall = ask;
      for (let s = 2; s <= T.rope.far && !tall; s += 2) tall = supportH238(p.x + fx * s, p.z + fz * s, Infinity, heightAt) - p.y >= T.rope.up;
      if (tall) S.rope = hintAnchor241(p.x, p.z, p.y, hunter.facing, heightAt, T.rope.up, T.rope.far);
    }
    if (!seen.rappel && ROPE241.on && !S.rope && TREE295.aloft !== 2) S.rappel = findRappel241(p.x, p.z, p.y, fx, fz, heightAt, TC243.rap).ok && !(waterAt238(TC243.rap.fx, TC243.rap.fz).depth >= SWIM238.enter);
  }
  const up244 = !!LK244.col && S.free && (CR245.C ? onTop245(CR245.C.F, p.x, p.y, p.z, heightAt(p.x, p.z)) : onLookout244(LK244.col, p.x, p.y, p.z));
  if (up244) {
    if (!LK244.on) {
      ROCK244.n.onTop++; log('rock244 on the lookout');
      if (map221 && map221.addMark(ROCK244.lookout.mark, LK244.col.x, LK244.col.z, 'reached')) LK244.marked = true;
    }
    LK244.since += el;
    if (LK244.since < ROCK244.lookout.after) S.rappel = false;
    else if (!seen.rappel && ROPE241.on && !S.fight && TEACH243.cool <= el) S.rappel = true;
  } else LK244.since = 0;
  LK244.on = up244;
  const id = teach243(el, S);
  if (id) {
    const tx = id === 'rappel' && up244 ? ROCK244.lookout.text : T.text[id];
    TC243.last = id; toast238(tx[0], tx[1], T.show); log('rope243 teach ' + id + (tx === T.text[id] ? '' : ' (rock244 lookout)'));
    if (tx !== T.text[id]) LK244.said++;
  }
}
const LK244 = { col: null, on: false, since: 0, marked: false, said: 0 };
window.__rock244 = { ROCK244, LK244, read: () => ({ ...readout244(), lookout: LK244.col ? { x: LK244.col.x, z: LK244.col.z, r: LK244.col.r, top: LK244.col.top } : null, onTop: LK244.on, marked: LK244.marked, said: LK244.said,
  places: TC243.places ? TC243.places.list.filter((q) => q.model) : null }) };
const CR245 = { C: null, V: viewState245(), foam: null, t: 0, turn: 0 };
function stand245(F, x, z, bit) { return ((flag245(F, x, z) | flag245(F, x + 0.3, z) | flag245(F, x - 0.3, z) | flag245(F, x, z + 0.3) | flag245(F, x, z - 0.3)) & bit) === bit; }
function face245(x, z) {
  const F = CR245.C && CR245.C.dressed ? CR245.C.F : null;
  return !!F && (flag245(F, x, z) & 1) === 1 && !stand245(F, x, z, 8);
}
function reachAt245(x, z) {
  const base = reach240At(x, z), F = CR245.C && CR245.C.dressed ? CR245.C.F : null;
  if (!F || !(rise245(F, x, z) > 0) || !stand245(F, x, z, 8)) return base;
  const h = heightAt(x, z);
  return Number.isFinite(h) && !(base >= h) ? h : base;
}
function nestNear245() {
  const C = CR245.C, N = C && C.dressed ? C.nest : null;
  if (!N || !hunter || !G.crag245 || G.crag245.c || hunter.state !== 'move' || (hunter.v238 && hunter.v238.air)) return false;
  const p = hunter.pos;
  return Math.hypot(p.x - N.x, p.z - N.z) < CRAG245.nest.reach && Math.abs(p.y - N.y) < 1.2;
}
function nestTake245() {
  const C = CR245.C, N = C ? C.nest : null, id = nestItem245((k) => !!ITEMS[k] && (k !== 'ore' || !!valley));
  if (!N || !id || !G.crag245 || G.crag245.c) return false;
  const to = new THREE.Vector3(N.x, N.y + 0.1, N.z);
  G.crag245.c = true;
  const it = makeLoot(id, to.clone(), to, 0, true);
  if (!it) { G.crag245.c = false; return false; }
  pickUp(it);
  CRAG245.n.nest++;
  toast238(CRAG245.nest.took[0], CRAG245.nest.took[1], 3400);
  sfx.scrape180(0.1);
  log('crag245 nest: ' + id);
  return true;
}
function crag245Frame(dt, input, locked) {
  if (CR245.foam) { CR245.t += dt; CR245.foam.tick(CR245.t); }
  const C = CR245.C, V = CR245.V;
  if (!C || !C.dressed || !started || !(dt > 0) || !G.crag245) return;
  const p = hunter.pos;
  const up = !locked && hunter.state === 'move' && !(hunter.v238 && hunter.v238.air) && !titleBlend && !G.c81 && !G.gather && Math.abs(p.x - C.lookout.x) < C.lookout.r + 0.5 && onTop245(C.F, p.x, p.y, p.z, heightAt(p.x, p.z)) && !fight243();
  const any = (!!input.move && input.move.lengthSq() > 0.04) || !!input.attack || !!input.dodge || !!input.jump || !!input.rope || !!input.ropeGo || cam.userTurn || cam.turnAcc !== CR245.turn || uiOpen;
  CR245.turn = cam.turnAcc;
  const ev = viewStep245(V, dt, up, any, G.crag245.v);
  if (ev === 'start') {
    G.crag245.v = true; CRAG245.n.views++;
    banner(CRAG245.view.name, CRAG245.view.sub, CRAG245.view.T + 1.2);
    sfx.lookoutWind245(1);
    saveGame('crag245', { sync: false });
    log('crag245 view');
  } else if (ev === 'end') { CRAG245.n.cancelled++; log('crag245 view ended by the player at ' + V.t.toFixed(2) + ' s'); }
}
window.__crag245 = { CRAG245, CR245, read: () => ({ ...readout245(), seated: !!CR245.C, dressed: !!(CR245.C && CR245.C.dressed), at: CR245.C ? [CR245.C.x, CR245.C.z] : null, lookout: CR245.C ? { ...CR245.C.lookout } : null, nest: CR245.C && CR245.C.nest ? { ...CR245.C.nest } : null,
  view: { ...CR245.V }, save: G.crag245 ? { ...G.crag245 } : null, foam: CR245.foam ? CR245.foam.n : 0, onTop: LK244.on }), rise: (x, z) => (CR245.C ? rise245(CR245.C.F, x, z) : 0), flag: (x, z) => (CR245.C ? flag245(CR245.C.F, x, z) : 0), face: (x, z) => face245(x, z) };
window.__rope243 = { ROPE243, TEACH243, TC243, read: () => ({ ...readout243(), places: TC243.places ? TC243.places.list : null, skipped: TC243.places ? TC243.places.skipped : null, last: TC243.last, whyN: { ...RP241.whyN } }), points: points243 };
window.__rope247 = { ROPE247, LAND247, read: () => ({ ...readout247(), land: { ...LAND247 }, limbs: L247.list ? L247.list.length : 0 }), get limbs() { return L247.list; } };
const L247 = { list: null, c0: NaN };
const L249 = { view: null, on: null, at: null, F: null, since: 0, t: 0, T: 0, camW: 0 };
function limbNear249() {
  L249.at = null; L249.F = null;
  const p = L249.on, S = p ? p.limb249 : null;
  if (!S || !S.findAt || !G.limb249 || hunter.state !== 'move' || (hunter.v238 && hunter.v238.air)) return false;
  const F = findOf249(S, G.limb249);
  if (!F || Math.hypot(hunter.pos.x - S.findAt.x, hunter.pos.z - S.findAt.z) > F.reach) return false;
  L249.at = S; L249.F = F;
  return true;
}
function limbTake249() {
  const S = L249.at, F = L249.F, id = findItem249(F, (k) => !!ITEMS[k] && (k !== 'ore' || !!valley));
  if (!S || !F || !id || !G.limb249 || G.limb249.t.includes(S.id)) return false;
  const to = new THREE.Vector3(S.findAt.x, S.findAt.y + 0.1, S.findAt.z);
  const it = makeLoot(id, to.clone(), to, 0, true);
  if (!it) return false;
  G.limb249.t.push(S.id);
  pickUp(it);
  LIMB249.n.finds++;
  if (L249.view) L249.view.take(S.id);
  toast238(F.took[0], F.took[1], 3400);
  sfx.scrape180(0.1);
  saveGame('limb249', { sync: false });
  log('limb249 find: ' + S.id + ' ' + id);
  return true;
}
const X252 = { camW: 0, t: 0, tellAt: -99, boatAt: -99, fish: [0, 0] };
function boatSay252() {
  if (X252.t - X252.boatAt < FIX252.boat.again) return;
  X252.boatAt = X252.t; FIX252.n.boatSay++;
  toast238(FIX252.boat.text[0], FIX252.boat.text[1]);
}
function fix252Frame(dt) {
  if (!FIX252.on || !hunter || !(dt > 0)) { ROPE252.pos = null; return; }
  X252.t += dt;
  let up = false;
  if (hunter.state === 'rope241' && hunter.r241) {
    const ph = hunter.r241.phase;
    if (ph === 'taut' || ph === 'travel' || ph === 'rappel') { const g = heightAt(hunter.pos.x, hunter.pos.z); up = Number.isFinite(g) && hunter.pos.y - g >= FIX252.rope.up; }
  } else if (hunter.state === 'vert') {
    const g = heightAt(hunter.pos.x, hunter.pos.z);
    up = Number.isFinite(g) && hunter.pos.y - g >= FIX252.rope.up;
  }
  ROPE252.pos = up ? hunter.pos : null;
  if (mount238 && mount238.riding && X252.t - X252.tellAt > FIX252.tell.again) {
    let nm = '';
    if (beast && beast.alive && beast.root.visible && beast.noticed && typeof beast.state === 'string' && beast.state.endsWith('Tell') && Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < 26) nm = beast.state === 'chargeTell' ? 'イノシシが突進してくる' : 'イノシシが身構えた';
    else if (eagle222 && eagle222.telling) nm = '大熊鷹が狙いをつけた';
    if (nm) { X252.tellAt = X252.t; FIX252.n.tells++; toast238(nm, FIX252.tell.sub, 1800); log('fix252 tell to the rider: ' + nm); }
  }
}
window.__fix256 = { FIX256, read: () => readout256(), get n() { return FIX256.n; } };
window.__fix252 = { FIX252, X252, read: () => readout252({ rope: !!ROPE252.pos, camW: +X252.camW.toFixed(3), help: { full: !!HUD108.full, open: !!HUD108.open, h: !!HUD108.h252 }, lane: mount238 && mount238.x252 ? { on: mount238.x252.on, shore: mount238.x252.shore } : null }), get n() { return FIX252.n; } };
const T327 = { seen: false, t: 0 };
function tree327Frame(dt, locked) {
  const t = TREE295.at, G7 = TREE327.on && started && hunter && TREE295.aloft && t ? perch327(t) : null;
  on327 = G7 ? t.col : null;
  if (!G7 || TREE295.aloft !== 2 || hunter.state !== 'move' || locked || titleBlend || !(dt > 0)) { T327.t = 0; return; }
  T327.t += dt;
  if (!T327.seen && T327.t > 0.7) {
    T327.seen = true;
    toast238('枝の上', (G7.steps.length ? '幹へ W、または R で上の枝へ。' : '') + '端へ押し続けると幹を伝って降りる', 5200);
  }
  if (t.look && G.limb249 && hunter.pos.y - t.y > TREE295.view.high && !fight243()) {
    const v = viewOf249({ id: 'greatOak', find: 'view' }, G.limb249, T327.t);
    if (v) { banner(v[0], v[1], LIMB249.finds.view.show); sfx.lookoutWind245(0.7); saveGame('limb249', { sync: false }); log('tree327 the great oak lookout'); }
  }
}
window.__tree327 = { TREE327, perch327, at: () => (TREE295.at ? perch327(TREE295.at) : null), lens: () => on327 };
function limb249Frame(dt, input, locked) {
  const V = L249.view;
  if (!V || !started || !(dt > 0) || !hunter) { ALOFT249.pos = null; return; }
  const p = hunter.pos;
  L249.T += dt;
  V.tick(L249.T, p.x, p.z);
  const air = !!(hunter.v238 && hunter.v238.air);
  const part = !air ? partAt249(V.list, p.x, p.y, p.z) : null;
  L249.on = part;
  ALOFT249.pos = part || aloft295() ? p : null;
  if (part) LIMB249.n.aloft++;
  const S = part ? part.limb249 : null;
  if (S && S.find === 'view' && hunter.state === 'move' && !locked && !fight243()) {
    L249.since += dt;
    const v = viewOf249(S, G.limb249, L249.since);
    if (v) { banner(v[0], v[1], LIMB249.finds.view.show); sfx.lookoutWind245(0.7); saveGame('limb249', { sync: false }); log('limb249 view: ' + S.id); }
  } else L249.since = 0;
  L249.t += dt;
  if (L249.t < 0.4) return;
  L249.t = 0;
  if (!G.limb249 || G.limb249.s || part || air || locked || hunter.state !== 'move' || G.c81 || G.gather || titleBlend || uiOpen || TEACH243.cool > 0 || fight243()) return;
  const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing), near = LIMB249.teach.near;
  for (let i = 0; i < V.list.length; i++) {
    const T = V.list[i], dx = T.loop.x - p.x, dz = T.loop.z - p.z, d = Math.hypot(dx, dz);
    if (d > near || d < 1.5 || (dx * fx + dz * fz) / d < 0.5 || T.top - p.y < LIMB249.hook.up) continue;
    G.limb249.s = true; LIMB249.n.teach++;
    TEACH243.cool = ROPE243.teach.every;
    toast238(LIMB249.teach.text[0], LIMB249.teach.text[1], 5200);
    saveGame('limb249', { sync: false });
    log('limb249 teach at ' + T.id);
    return;
  }
}
window.__limb249 = { LIMB249, L249, read: () => ({ ...readout249(), sites: L249.view ? L249.view.list.length : 0, skipped: L249.view ? L249.view.skipped : null, on: L249.on ? L249.on.limb249.id : '', save: G.limb249 ? { t: [...G.limb249.t], v: [...G.limb249.v], s: G.limb249.s } : null }),
  sites: () => (L249.view ? L249.view.list.map((S) => ({ id: S.id, zone: S.zone, model: S.model, x: S.seat.x, z: S.seat.z, top: S.top, g: heightAt(S.x, S.z), tx: S.x, tz: S.z, a: S.a, tipx: S.tip.x, tipz: S.tip.z, hw: S.seat.hw, find: S.find })) : null) };
window.__rope241 = { ROPE241, get state() { return readout241(hunter); }, read: () => ({ ...readout241(hunter), hints: { ...RP241.n }, view: rope241 ? { ...rope241.st, where: rope241.where, hook: !!rope241.hook } : null }) };
const R240 = { vg: null, vr: null, ag: null, ar: null, built: false, cols: -1, t: 0, ms: 0, last: { x: 0, z: 0 }, lens: { w: 0, i: -1, p: [0, 0, 0], on: false }, v: new THREE.Vector3() };
function reach240Build() {
  R240.built = true;
  if (!valley) return;
  const t0 = performance.now();
  try {
    const C = FREE218.clamp, g = valleyGrid(), seeds = [];
    for (let x = -30; x <= 30; x += 2) seeds.push(Math.round((109 - g.z0) / g.step) * g.nx + Math.round((x - g.x0) / g.step));
    R240.vg = g;
    const wallLine = (c) => !!c.wall230;
    R240.vr = flood240(g, seeds, valleyWaterLevel, (x, z) => x >= C.gorge[0] && x <= C.gorge[1] && z <= C.maxZ, maskLines240(g, world.colliders, wallLine, REACH240.wall.line));
    dropSteep240(g, R240.vr, REACH240.wall.faceGrad);
    if (AREA227.on) {
      heightAt(0, AREA227.seam + 5);
      const a = area227Grid(), s2 = [];
      if (a) { for (let i = 0; i < a.nx; i++) if (reachNear240(g, R240.vr, a.x0 + i * a.step, AREA227.seam - 0.5, 0)) s2.push(i); R240.ag = a; R240.ar = flood240(a, s2, null, (x, z) => z <= AREA227.maxZ, maskSteep240(a, maskLines240(a, world.colliders, wallLine, REACH240.wall.line), AREA227.bowl.floor + REACH240.wall.bowlH, REACH240.wall.bowlGrad)); }
    }
  } catch (e) { R240.vg = null; R240.vr = null; console.warn('[reach240] reach not built: ' + (e && e.message)); }
  R240.ms += performance.now() - t0;
}
function reach240At(x, z) {
  if (climb361(x, z)) return Infinity;
  if (ridgeOpen373(x, z, 1.5)) return Infinity;
  if (reach386(x, z)) return Infinity;
  if (CLIMB294.on && (!(z > 108.5) || !valley)) return rimDes291(x, z) < 0.05 ? Infinity : -Infinity;
  if (!(z > 108.5) || !valley) return rimRise218(x, z) < FREE218.rimCap ? Infinity : -Infinity;
  if (!R240.built) reach240Build();
  if (!R240.vr) return Infinity;
  if (R240.ar && z > AREA227.seam) return reachTop240(R240.ag, R240.ar, x, z, REACH240.wall.pad);
  return reachTop240(R240.vg, R240.vr, x, z, REACH240.wall.pad);
}
function reach240Tops() {
  if (!REACH240.on || !world) return 0;
  const t0 = performance.now();
  R240.cols = world.colliders.length;
  const n = CLIMB294.on ? measureTops240(scene, world.colliders, heightAt, camp294, FREE218.on ? FREE218.closures : null)
    : measureTops240(scene, world.colliders, heightAt, VERT238.campZ, FREE218.on ? FREE218.closures : null);
  LEDGE387.n.under = (LEDGE387.n.under || 0) + under387(world.colliders, heightAt);
  R240.ms += performance.now() - t0;
  return n;
}
function reach240Frame(dt, input) {
  if (!REACH240.on) return;
  const p = hunter.pos, L = R240.last;
  R240.t += dt;
  if (!R240.built) reach240Build();
  if (R240.t > 1 && world.colliders.length !== R240.cols) { R240.t = 0; reach240Tops(); }
  const sp = dt > 0 ? Math.hypot(p.x - L.x, p.z - L.z) / dt : 9;
  L.x = p.x; L.z = p.z;
  if (p.z < 110 && FREE218.on && !CLIMB294.on) {
    const ml = input.move ? Math.hypot(input.move.x, input.move.y) : 0;
    let ahead = 0, here = 0;
    if (ml > 0.3 && hunter.state === 'move') {
      const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing), B = REACH240.bank;
      here = rimRise218(p.x, p.z); ahead = rimRise218(p.x + fx * B.ahead, p.z + fz * B.ahead);
    }
    if (bankHint240(dt, ml > 0.3 && hunter.state === 'move' && !!input.vert, ahead, here, sp)) toast238(REACH240.bank.title, REACH240.bank.sub);
  }
}
function plunge240Fx(e) {
  if (!Number.isFinite(e.x + e.z + e.W)) return;
  const k = Math.max(0.6, Math.min(1.6, 0.6 + e.h / 6));
  if (e.z > 120) { if (valley) valley.swimRing238(e.x, e.z, 1.2 + 0.4 * k); }
  else swimFx238(e.x, e.z, e.W, 12 + Math.round(6 * k), 1.2 + 0.4 * k);
  particles.burst('spray', R240.v.set(e.x, e.W + 0.05, e.z), 10 + Math.round(8 * k), { speed: 1.6 + 1.2 * k, up: 2.0 + 1.2 * k, spread: 0.5 });
  sfx.swimEnter238(Math.min(1.6, k));
  cam.trauma = Math.max(cam.trauma, 0.05 + 0.08 * k);
  log('reach240 plunge ' + e.h.toFixed(2) + ' m');
}
const lens240Ground = (x, z) => supportH238(x, z, Infinity, heightAt);
const lens240In = (x, y, z) => !!(valley && CAM236.on && inRock236(x, y, z, 0.08));
function lens240Clear(x, y, z) {
  const H = hunter.pos, hx = H.x, hy = H.y + 1.5, hz = H.z;
  if (lens240In(x, y, z)) return false;
  if (valley && CAM236.on && rockSeg236(hx, hy, hz, x - hx, y - hy, z - hz, 0.1) < 1) return false;
  const mx = (x + hx) / 2, mz = (z + hz) / 2, g = lens240Ground(mx, mz);
  return !(Number.isFinite(g) && (y + hy) / 2 < g + 0.1);
}
function lens240(dt) {
  const S = R240.lens, L = REACH240.lens;
  if (!REACH240.on || G.forging || titleBlend || !hunter || hunter.state === 'dead' || hunter.state === 'ride238') { S.w = 0; S.on = false; return; }
  const P = camera.position, H = hunter.pos, hx = H.x, hy = H.y + 1.5, hz = H.z;
  let goal = 0;
  let bad = lensBad240(P.x, P.y, P.z, hx, hy, hz, lens240Ground, lens240In);
  if (bad && Math.hypot(P.x - hx, P.y - hy, P.z - hz) < L.min && !lens240In(P.x, P.y, P.z) && !(P.y < lens240Ground(P.x, P.z) + L.over)) {
    const y = H.y + 1.2;
    bad = lens240Ground(hx + 1.2, hz) > y || lens240Ground(hx - 1.2, hz) > y || lens240Ground(hx, hz + 1.2) > y || lens240Ground(hx, hz - 1.2) > y;
  }
  if (bad) {
    let bx = P.x - hx, bz = P.z - hz;
    const bl = Math.hypot(bx, bz);
    if (bl > 0.05) { bx /= bl; bz /= bl; } else { bx = Math.sin(cam.yaw); bz = Math.cos(cam.yaw); }
    const i = lensPick240(hx, hy, hz, bx, bz, lens240Ground, lens240Clear, S.i, S.p);
    if (i >= 0) { S.i = i; goal = 1; }
  }
  const k = 1 - Math.exp(-L.rate * Math.min(Math.max(dt, 0), 0.1));
  S.w += (goal - S.w) * (Number.isFinite(k) ? k : 1);
  if (!Number.isFinite(S.w) || S.w < 1e-3) { S.w = 0; if (!goal) S.i = -1; }
  if (S.w > 0 && Number.isFinite(S.p[0] + S.p[1] + S.p[2])) {
    if (goal && !S.on && S.w > 0.5) { S.on = true; REACH240.n.lensLifts++; }
    P.lerp(R240.v.set(S.p[0], S.p[1], S.p[2]), S.w);
  }
  if (!goal && S.w < 0.5) S.on = false;
}
window.__reach240 = { REACH240, R240, read: () => ({ ...readout240(), lens: { w: +R240.lens.w.toFixed(2), i: R240.lens.i }, ms: +R240.ms.toFixed(1) }), reachAt: reach240At, tops: reach240Tops };
const SLASH102M = {
  bladeFrom: 0.35,
  depth: 0.85,
  shoveRate: 22,
};
const _b102a = new THREE.Vector3(), _b102b = new THREE.Vector3(), _b102p = new THREE.Vector3(), _b102s = new THREE.Vector3();
function bladeContact102(best) {
  hunter.bladePoints(_b102a, _b102b);
  _b102a.lerp(_b102b, SLASH102M.bladeFrom);
  _b102s.subVectors(_b102b, _b102a);
  const l2 = _b102s.lengthSq();
  let pick = null, pd = Infinity;
  for (const s of beast.hurtSpheres()) {
    const u = l2 > 1e-8 ? Math.max(0, Math.min(1, _b102p.subVectors(s.c, _b102a).dot(_b102s) / l2)) : 1;
    _b102p.copy(_b102a).addScaledVector(_b102s, u);
    const d = _b102p.distanceTo(s.c) - s.r;
    if (d < pd) { pd = d; pick = { c: s.c, r: s.r, p: _b102p.clone() }; }
  }
  if (!pick || !(pd < 1.2)) return null;
  const dir = pick.p.sub(pick.c), dl = dir.length();
  if (!(dl > 1e-4)) return null;
  return pick.c.clone().addScaledVector(dir, Math.min(dl, pick.r * SLASH102M.depth) / dl);
}
function shove102(dt) {
  const S = G.shove102;
  if (!S || !beast.alive || !beast.root.visible || beast.state === 'charging' || beast.state === 'gore' || !(S.left > 0.002)) { G.shove102 = null; return; }
  const m = S.left * (1 - Math.exp(-SLASH102M.shoveRate * dt));
  if (!Number.isFinite(m)) { G.shove102 = null; return; }
  beast.pos.x += S.x * m; beast.pos.z += S.z * m; S.left -= m;
}
function resolveSwing(charge, reach, opt = {}) {
  if (critters) critters.swing(hunter, charge, reach, Math.round(swingDamage(hunter.weaponId, charge, { level: levelOf(hunter.weaponId) }) * (opt.dmgMul ?? 1)));
  if (hunt170 && hunt170.swing(charge, reach, opt)) return;
  if (!beast.alive || !beast.root.visible) return;
  const fwd = hunter.forward();
  let best = null;
  for (const s of beast.hurtSpheres()) {
    const to = s.c.clone().sub(hunter.pos).setY(0);
    const d = to.length() - s.r;
    const ang = Math.abs(Math.atan2(Math.sin(Math.atan2(to.x, to.z) - hunter.facing), Math.cos(Math.atan2(to.x, to.z) - hunter.facing)));
    if (d < reach && (ang < 1.15 || d < 0.4)) {
      const score = d - (s.head ? 0.35 : 0);
      if (!best || score < best.score) best = { ...s, score };
    }
  }
  if (!best) { log('swing miss c=' + charge.toFixed(2)); return; }
  const lv = levelOf(hunter.weaponId);
  const vis = SLASH102.on ? bladeContact102(best) : null;
  const sneak = !!beast.sneakReady;
  const open258 = REVISIT258.on && /^(stagger|recover|skid)$|Recover$/.test(beast.state);
  const dmg = Math.round(swingDamage(hunter.weaponId, charge, { weakSpot: best.head, level: lv }) * (beast.hitMul ? beast.hitMul(best.head) : 1) * (opt.dmgMul ?? 1)
    * bladeMul258(hunter.weaponId, !!beast.old234, open258, REVISIT234.rainNow));
  const contact = vis || best.c.clone().addScaledVector(fwd, -best.r * 0.7);
  if (!vis) contact.y = best.head ? best.c.y : beast.pos.y + 1.1 * BEAST_SCALE;
  hunter.bladePoints(tmpA, tmpB);
  const sweep = trail.tip.length ? tmpB.clone().sub(trail.tip[0]) : new THREE.Vector3();
  if (sweep.lengthSq() < 1e-6) sweep.set(-fwd.z, 0, fwd.x);
  sweep.normalize();
  trail.cut(contact);
  const res = beast.takeHit(dmg, hunter.pos, { at: contact, blade: sweep, head: best.head, charge, weapon: hunter.weaponId });
  if (CLIMB294.on && !res.killed) T294.struck = true;
  hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId });
  {
    const ax = tmpB.clone().sub(tmpA), l2 = ax.lengthSq();
    const u = l2 > 1e-6 ? contact.clone().sub(tmpA).dot(ax) / l2 : 0.6;
    if (GORE72.on) hunter.gore72Hit(charge, Math.max(0.35, Math.min(1, 0.35 + 0.65 * u)));
  }
  if (opt.above295 > 0) { TREE295.n.hits++; addFloat('飛びかかり', beast.pos.clone().setY(beast.pos.y + 2.4 * BEAST_SCALE), 'head'); log('tree295 blow from above ' + opt.above295.toFixed(2) + ' m x' + (opt.dmgMul ?? 1).toFixed(2)); }
  if (sneak) { addFloat(`不意打ち ×${LIFE.sneakMul}`, beast.pos.clone().setY(beast.pos.y + 3.1 * BEAST_SCALE), 'head'); log('sneak hit ' + dmg); }
  if (!res.killed && beast.state !== 'charging' && beast.state !== 'gore') {
    const d = (0.12 + charge * 0.4) * SLASH.beast.push * (opt.push ?? 1);
    if (SLASH102.on) G.shove102 = { x: fwd.x, z: fwd.z, left: d };
    else beast.pos.addScaledVector(fwd, d);
  }
  playImpact(contact, sweep, charge, res.killed, opt);
  addFloat(String(dmg), contact.clone().setY(contact.y + 0.6), float234(charge, best.head));
  $('boss').style.display = 'block';
  log(`hit ${dmg} c=${charge.toFixed(2)} head=${best.head} hp=${beast.hp}`);
  if (R98.hunt) { R98.hunt.hits++; R98.hunt.dmg += dmg; if (res.staggered) R98.hunt.staggers++; if (res.broke) R98.hunt.breaks++; }
  if (res.staggered) R98.flash = 1;
  if (res.killed) onKill();
  if (CAM217.on && !res.killed && (res.broke || charge >= 0.9)) { cam217.brk = CAM217.after; cam217.hits++; }
  if (res.broke) broke203(contact, charge, beast.pos.x, beast.pos.y + 2.6 * BEAST_SCALE, beast.pos.z);
  else if (res.felled) felled219(contact, charge, beast.pos.x, beast.pos.y + 2.6 * BEAST_SCALE, beast.pos.z);
  else if (res.staggered) addFloat('怯んだ！', beast.pos.clone().setY(beast.pos.y + 2.6 * BEAST_SCALE), 'head');
}
const BREAK203 = { stop: 0.06, trauma: 0.3, fov: 2.5, ring: 1.25, col: 0xffc070 };
function broke203(at, charge, fx, fy, fz) {
  G.hitstop = (G.hitstop || 0) + BREAK203.stop;
  cam.trauma = Math.min(1, (cam.trauma || 0) + BREAK203.trauma);
  cam.fovPunch = (cam.fovPunch || 0) + BREAK203.fov;
  if (at && Number.isFinite(at.x + at.y + at.z)) {
    shock.spawn(at, BREAK203.ring + 0.3 * charge, BREAK203.col);
    particles.burst('spark', at, 14, { speed: 5, up: 3, spread: 0.6 });
    sfx.at(at.x, at.z).impact?.();
  }
  if (Number.isFinite(fx + fy + fz)) addFloat('予兆を砕いた！', new THREE.Vector3(fx, fy, fz), 'big');
  log('break203 c=' + (Number(charge) || 0).toFixed(2));
}
const FELL219 = { stop: 0.07, trauma: 0.38, fov: 3, dust: 22 };
function felled219(at, charge, fx, fy, fz) {
  G.hitstop = (G.hitstop || 0) + FELL219.stop;
  cam.trauma = Math.min(1, (cam.trauma || 0) + FELL219.trauma);
  cam.fovPunch = (cam.fovPunch || 0) + FELL219.fov;
  if (Number.isFinite(fx + fy + fz)) {
    const g = new THREE.Vector3(fx, heightAt(fx, fz) + 0.15, fz);
    particles.burst('dust', g, FELL219.dust, { speed: 3.2, up: 1.4, spread: 1 });
    sfx.at(fx, fz).impact?.();
    addFloat('薙ぎ倒した！', new THREE.Vector3(fx, fy, fz), 'big');
  }
  log('fell219 c=' + (Number(charge) || 0).toFixed(2));
}
function gore72Flick() {
  const T = trail.tip;
  if (T.length < 3) return;
  const n = hunter.gore72Flick();
  if (!n) return;
  const dir = T[0].clone().sub(T[2]);
  if (dir.lengthSq() < 1e-8) return;
  dir.normalize();
  for (let i = 0; i < n; i++) {
    const p = T[Math.min(T.length - 1, Math.floor(Math.random() * Math.min(6, T.length)))];
    particles.burst('bladeFlick', p, 1, { speed: 3.5 + Math.random() * 2.5, up: 0.4, spread: 0.18, dir, size: 0.8 + Math.random() * 0.5 });
  }
}
function gore72Drips() {
  const E = hunter.g72.events;
  while (E.length) {
    const e = E.shift();
    if (GORE72.on) particles.burst('bladeDrip', e.pos, 1, { speed: 0.02, up: 0, spread: 0.03, size: e.size / 0.04 });
  }
}
function playImpact(contact, sweep, charge, killed, opt = {}) {
  const fwd = hunter.forward();
  const lv = levelOf(hunter.weaponId);
  G.hitShake = (0.5 + charge) * SLASH.beast.shudder;
  G.hitstop = (impactStop(charge)
    + Math.max(0, hitstopFor(charge, hunter.weaponId) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (killed ? SLASH.hitstop.killAdd : 0);
  G.hitRelease = 0;
  G.release = { at: contact.clone(), dir: sweep.clone(), charge, killed: !!killed };
  const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
  cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1));
  cam.fovPunch = C.fov + C.fovCharge * charge;
  cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweep.clone() };
  G.impact = { k: 1, t: 0, charge };
  beast.flashGain = SLASH.beast.flash;
  sfx.hit(charge, charge >= 1 || killed);
  beast.jolt = (HIT_JOLT[0] + HIT_JOLT[1] * charge) * SLASH.beast.jolt; beast.joltT = 0;
  hunter.bladePoints(tmpA, tmpB);
  const right = new THREE.Vector3(Math.cos(cam.yaw + cam.occSwing), 0, -Math.sin(cam.yaw + cam.occSwing));
  const side = Math.sign(tmpB.clone().sub(hunter.pos).dot(right)) || 1;
  const fan = (s, u, f) => right.clone().multiplyScalar(side * s).addScaledVector(fwd, f).setY(u);
  const GO = SLASH.gore;
  const along = (u, s) => sweep.clone().multiplyScalar(0.9).add(right.clone().multiplyScalar(side * s)).setY(u);
  const nBlood = Math.round(GO.blood + GO.bloodCharge * charge);
  stains.budget = 3 + Math.round(charge * 4);
  particles.burst('blood', contact, Math.round(nBlood * 0.65), { speed: GO.bloodSpeed * (0.8 + 0.5 * charge), up: 2.5 + charge * 1.5, spread: 0.35, dir: along(0.55, 0.5) });
  particles.burst('blood', contact, nBlood - Math.round(nBlood * 0.65), { speed: GO.bloodSpeed * 0.6, up: 2, spread: 0.6, dir: fan(SPRAY.side * 0.8, 0.4, 0.2) });
  particles.burst('mist', contact, Math.round(GO.mist + GO.mistCharge * charge), { speed: 1.2, up: 0.4, spread: 0.4, size: 0.7 + 0.6 * charge, dir: along(0.2, 0.3) });
  particles.burst('hair', contact, Math.round(GO.hair + GO.hairCharge * charge), { speed: 2.5 + charge * 2, up: 2.2, spread: 0.6, dir: along(0.5, 0.4) });
  particles.burst('quill', contact.clone().setY(contact.y + 0.25 * BEAST_SCALE), Math.round(GO.quill + GO.quillCharge * charge), { speed: 3.5 + charge * 2, up: 3.5, spread: 0.7, dir: along(0.6, 0.3) });
  const nSpark = Math.round((10 + Math.round(charge * 16)) * GO.spark);
  particles.burst('spark', contact, Math.round(nSpark * 0.7), { speed: 4 + charge * 5, up: 3 + charge * 2, spread: 0.45, dir: fan(SPRAY.side, SPRAY.up, 0.25) });
  particles.burst('spark', contact, nSpark - Math.round(nSpark * 0.7), { speed: 3 + charge * 3, up: 3, spread: 0.45, dir: fan(-SPRAY.side * 0.7, SPRAY.up, 0.2) });
  particles.burst('chip', contact, 3 + Math.round(charge * 3), { speed: 3, up: 3, spread: 0.6, dir: fan(SPRAY.side * 0.8, 0.4, 0.4) });
  particles.burst('fleck', contact, 4 + Math.round(charge * 6), { speed: 2.5 + charge * 2, up: 2.5, spread: 0.5, dir: fan(SPRAY.side, 0.5, 0.3) });
  particles.burst('dust', contact.clone().addScaledVector(right, side * 0.3), 2 + Math.round(charge * 3), { speed: 1, up: 0.6, spread: 0.4, size: 0.5 + 0.6 * charge, dir: fan(0.6, 0.2, 0.2) });
  if (hunter.weaponId !== 'hunter') particles.burst('ember', contact, 8 + 4 * lv, { speed: 2, up: 2, dir: fan(0.5, 0.3, 0) });
  if (charge >= 0.5 || killed) {
    shock.spawn(contact, 0.4 + charge * 0.7, hunter.weaponId !== 'hunter' ? 0xff8a3a : 0xffd9a0);
    hitFlash.spawn(contact.clone().addScaledVector(tmpB.copy(camera.position).sub(contact).normalize(), 0.35), charge, hunter.weaponId !== 'hunter' ? 0xffb070 : 0xffe2c0);
  }
  G.release.side = side; G.release.right = right;
  if (killed && FELL91.on) {
    const F = FELL91;
    G.hitstop += F.stopAdd;
    cam.trauma = Math.min(1, cam.trauma + F.trauma);
    cam.fovPunch += F.fov;
    cam.impact.push *= F.push; cam.impact.kick *= 1.25; cam.impact.drop *= 1.4;
    particles.burst('blood', contact, Math.round(F.blood * 0.6), { speed: GO.bloodSpeed * 1.25, up: 4, spread: 0.3, dir: along(0.8, 0.35) });
    particles.burst('blood', contact, F.blood - Math.round(F.blood * 0.6), { speed: GO.bloodSpeed * 0.8, up: 2.5, spread: 0.55, dir: fan(SPRAY.side, 0.5, 0.3) });
    particles.burst('mist', contact, F.mist, { speed: 1.6, up: 0.6, spread: 0.5, size: 1.4, dir: along(0.3, 0.3) });
    stains.budget += 4;
    sfx.killBlow(charge);
  }
}
function releaseImpact(r) {
  if (r.fx233) { fx233Release(r); return; }
  const I = IMPACT, c = r.charge, GU = I.gush;
  sfx.hitRelease(c, c >= 1 || r.killed, I.sound.release);
  const right = r.right || new THREE.Vector3(Math.cos(cam.yaw + cam.occSwing), 0, -Math.sin(cam.yaw + cam.occSwing)), side = r.side || 1;
  const along = (u, s) => r.dir.clone().multiplyScalar(0.9).add(right.clone().multiplyScalar(side * s)).setY(u);
  const g91 = r.killed && FELL91.on ? FELL91.gush : 1;
  if (g91 > 1) sfx.at(beast.pos.x, beast.pos.z).killGive(1);
  if (beast.root.visible) {
    const nB = Math.round((GU.blood + GU.bloodCharge * c) * g91);
    stains.budget = Math.max(stains.budget, 2 + Math.round(c * 3));
    particles.burst('blood', r.at, nB, { speed: GU.speed + GU.speedCharge * c, up: 1.2 + c, spread: 0.22, dir: along(GU.lift, 0.15) });
    particles.burst('hair', r.at, Math.round((GU.hair + GU.hairCharge * c) * g91), { speed: 3 + c * 2.5, up: 1.5, spread: 0.35, dir: along(GU.lift + 0.1, 0.2) });
    if (g91 > 1) particles.burst('drip', r.at, 6, { speed: 0.8, up: 0.2, spread: 0.5 });
    particles.burst('dust', r.at, Math.round(GU.dust + GU.dustCharge * c), { speed: 1.4 + c, up: 0.5, spread: 0.3, size: 0.55 + 0.7 * c, dir: along(0.15, 0.1) });
  }
  const M = I.smear;
  if (c >= M.minCharge || g91 > 1) stains.smear(r.at, r.dir, (M.len + M.lenCharge * c) * (g91 > 1 ? FELL91.smear : 1), (M.width + M.widthCharge * c) * (g91 > 1 ? FELL91.smear : 1));
  G.hitRelease = r.killed ? 0 : I.stop.release;
}
function addFloat(text, pos, cls) {
  if (set338) { text = set338.float(text, cls); if (text === null) return; }
  const f = floatText($('labels'), text, cls);
  f.pos = pos.clone();
  for (const o of G.floats) {
    if (o.t < 0.4 && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < 1.5 && Math.abs(o.pos.y + o.t * 0.9 - f.pos.y) < 0.35)
      f.pos.y = o.pos.y + o.t * 0.9 + 0.35;
  }
  G.floats.push(f);
}
function project(pos, el, clampEdge = false) {
  tmpA.copy(pos).project(camera);
  const behind = tmpA.z > 1;
  let x = (tmpA.x * 0.5 + 0.5) * innerWidth, y = (-tmpA.y * 0.5 + 0.5) * innerHeight;
  if (clampEdge) {
    if (behind) { x = innerWidth - x; y = innerHeight - 40; }
    x = Math.max(30, Math.min(innerWidth - 30, x));
    y = Math.max(40, Math.min(innerHeight - 40, y));
  } else if (behind) { el.style.display = 'none'; return null; }
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  return { x, y, el };
}
function spreadIcons(icons, mark, dt) {
  const W = 60, H = 78;
  const group = icons.map((_, i) => i);
  const root = (i) => (group[i] === i ? i : (group[i] = root(group[i])));
  for (let i = 0; i < icons.length; i++) for (let j = i + 1; j < icons.length; j++)
    if (Math.abs(icons[i].x - icons[j].x) < W && Math.abs(icons[i].y - icons[j].y) < H) group[root(i)] = root(j);
  const rows = new Map();
  icons.forEach((p, i) => { const r = root(i); if (!rows.has(r)) rows.set(r, []); rows.get(r).push(p); });
  const k = 1 - Math.exp(-12 * dt);
  for (const row of rows.values()) {
    row.sort((a, b) => a.order - b.order);
    let cx = row.reduce((s, p) => s + p.x, 0) / row.length;
    const half = (row.length - 1) * W / 2;
    cx = Math.max(30 + half, Math.min(innerWidth - 30 - half, cx));
    row.forEach((p, i) => {
      const want = cx - half + i * W - p.x;
      p.it.offX = p.it.offX === undefined ? want : p.it.offX + (want - p.it.offX) * k;
      p.x += p.it.offX;
      p.el.style.left = p.x + 'px';
    });
  }
  if (!mark) return;
  let top = Infinity;
  for (const p of icons) if (Math.abs(p.x - mark.x) < W + 30 && mark.y > p.y - 70 && mark.y < p.y + H) top = Math.min(top, p.y);
  if (top < Infinity) mark.el.style.top = Math.max(40, top - 70) + 'px';
}
const lockMark = document.createElement('div');
lockMark.className = 'lockon';
const threat = document.createElement('div');
threat.className = 'threat';
threat.style.display = 'none';
const tmpT = new THREE.Vector3();
function updateTracking(dt) {
  if (!(G.huntActive && beast.root.visible && beast.tracking) || hunter.state === 'dead') { G.track = null; return; }
  const T = G.track ||= { far: 0, ref: Infinity, lost: false, hold: 0, arrow: 0, cd: 0, at: null };
  const F = FLEE, d = Math.hypot(hunter.pos.x - beast.pos.x, hunter.pos.z - beast.pos.z);
  if (d < T.ref - 1.5 || d <= F.lostR) { T.ref = d; T.far = 0; } else { T.ref = Math.max(T.ref === Infinity ? d : T.ref, d); T.far += dt; }
  T.hold = Math.max(0, T.hold - dt);
  if (T.far > F.lostAfter) { T.lost = true; T.hold = F.lostHold; }
  else if (T.hold <= 0) T.lost = false;
  T.cd -= dt; T.arrow = Math.max(0, T.arrow - dt);
  if (T.lost && d > F.arrowR && T.cd <= 0) { T.arrow = F.arrowShow; T.cd = F.arrowShow + F.arrowEvery; }
  if (d <= F.arrowR) T.arrow = 0;
  T.at = T.arrow > 0 ? trailAhead(beast.fleeTrail, F.arrowAhead) : null;
}
function trailAhead(pts, ahead) {
  if (!pts || !pts.length) return beast.pos;
  let bi = 0, bd = Infinity;
  pts.forEach((p, i) => { const d = Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z); if (d < bd) { bd = d; bi = i; } });
  if (bd > 12) return pts[bi];
  return pts[Math.min(pts.length - 1, bi + Math.ceil(ahead / FLEE.trailStep))];
}
function updateThreat() {
  const tracking = beast.tracking;
  const aim = tracking ? G.track?.at : beast.pos;
  const show = G.huntActive && beast.alive && beast.root.visible && beast.noticed && !cam.lock && !uiOpen && !G.forging &&
    hunter.state !== 'dead' && (tracking ? !!aim : hunter.pos.distanceTo(beast.pos) < 30);
  if (show) {
    tmpT.copy(aim).setY(heightAt(aim.x, aim.z) + 0.8 * BEAST_SCALE).project(camera);
    const edge = threat.style.display === 'none' ? 0.9 : 0.8;
    const onScreen = tmpT.z < 1 && Math.abs(tmpT.x) < edge && Math.abs(tmpT.y) < edge;
    if (!onScreen) {
      if (!threat.parentNode) $('labels').appendChild(threat);
      tmpT.copy(aim).setY(heightAt(aim.x, aim.z) + 0.8 * BEAST_SCALE).applyMatrix4(camera.matrixWorldInverse);
      const a = Math.atan2(tmpT.x / camera.aspect, tmpT.y);
      const rx = innerWidth / 2 - 46, ry = innerHeight / 2 - 46;
      threat.style.left = innerWidth / 2 + Math.sin(a) * rx + 'px';
      threat.style.top = innerHeight / 2 - Math.cos(a) * ry + 'px';
      threat.style.transform = `rotate(${a}rad)`;
      threat.classList.toggle('tell', /Tell$|^(charging|sweep|kick|gore|scoop)$/.test(beast.state));
      threat.style.display = '';
      return;
    }
  }
  threat.style.display = 'none';
}
const aim345 = new THREE.Vector3();
const LK181 = { kind: '', ref: null, p: new THREE.Vector3(), h: 1.1, close: 2.2, on: false, talk: false, last: false, who: null, free: false, yaw: 0, probe: new THREE.Vector3() };
function lockPos181(kind, ref, out) {
  const H = hunter.pos, F = FIX181.lock;
  if (kind === 'boar') {
    if (!beast || !beast.alive || !beast.root.visible || H.distanceTo(beast.pos) > F.boar) return false;
    out.copy(beast.pos); LK181.h = 1.1 * BEAST_SCALE; LK181.close = 2.2 * BEAST_SCALE; return true;
  }
  if (kind === 'nushi') {
    if (!nushi || !nushi.alive || !nushi.root.visible || !nushi.fighting) return false;
    const nk = Number.isFinite(nushi.k219) ? nushi.k219 : 1;
    const f = nushi.state.facing, x = nushi.x + Math.sin(f) * 2.1 * nk, z = nushi.z + Math.cos(f) * 2.1 * nk;
    if (!Number.isFinite(x + z) || Math.hypot(x - H.x, z - H.z) > F.nushi) return false;
    out.set(x, nushi.pos.y + 0.5 * nk, z); LK181.h = 0.3 * nk; LK181.close = 3.2 * nk; return true;
  }
  if (kind === 'hihi') { const p = hunt182 && hunt182.lockPoint(F.hihi ?? 35); if (!p) return false; out.copy(p); LK181.h = 0.2; LK181.close = 2.8; return true; }
  if (kind === 'oni') { const p = oni220 && oni220.lockPoint(F.oni ?? 30); if (!p) return false; out.copy(p); LK181.h = 0.2; LK181.close = 3.0; return true; }
  if (kind === 'apex') { const p = apex220 && apex220.lockPoint(F.apex ?? 40); if (!p) return false; out.copy(p); LK181.h = 0.15; LK181.close = 3.6; return true; }
  if (kind === 'serpent') { const p = serpent221 && serpent221.lockPoint(F.serpent ?? 40); if (!p) return false; out.copy(p); LK181.h = 0.1; LK181.close = 3.4; return true; }
  if (kind === 'lord') { const p = lord326 && lord326.lockPoint(F.lord ?? 40); if (!p) return false; out.copy(p); LK181.h = 0.1; LK181.close = 4.2; return true; }
  if (kind === 'shiomane') { const p = crab331 && crab331.lockPoint(F.shiomane ?? 34); if (!p) return false; out.copy(p); LK181.h = 0.1; LK181.close = 3.6; return true; }
  if (kind === 'eagle') { const p = eagle222 && eagle222.lockPoint(F.eagle ?? 46); if (!p) return false; out.copy(p); LK181.h = 0.1; LK181.close = 4.2; return true; }
  if (kind === 'gama') { const p = area227 && area227.lockPoint(F.gama ?? 34); if (!p) return false; out.copy(p); LK181.h = 0.2; LK181.close = 3.4; return true; }
  if (kind === 'stag') { const p = beast233 && beast233.lockPoint(F.stag ?? 42); if (!p) return false; out.copy(p); LK181.h = 0.2; LK181.close = 3.6; return true; }
  if (kind === 'prey345') {
    const p = holder345(ref); if (!p || !Number.isFinite(ref.x + ref.z) || Math.hypot(ref.x - H.x, ref.z - H.z) > lockR345(p, ref) * F.critter / 26) return false;
    out.set(ref.x, Number.isFinite(ref.y) ? ref.y : heightAt(ref.x, ref.z), ref.z); LK181.h = p.h; LK181.close = p.close; return true;
  }
  if (kind === 'critter') {
    const c = ref;
    if (!c || !c.alive || c.gone || !c.inScene || !Number.isFinite(c.x + c.z) || Math.hypot(c.x - H.x, c.z - H.z) > F.critter) return false;
    out.set(c.x, c.y, c.z); LK181.h = (c.kind === 'crab' ? 0.3 : 0.6) * (c.scale || 1); LK181.close = 1.4; return true;
  }
  return false;
}
function lockTargets181() {
  const H = hunter.pos, F = FIX181.lock, vy = cam.yaw + (cam.occSwing || 0) + Math.PI, out = [];
  const add = (kind, ref, x, z, game = false) => {
    const d = Math.hypot(x - H.x, z - H.z), a = Math.abs(Math.atan2(Math.sin(Math.atan2(x - H.x, z - H.z) - vy), Math.cos(Math.atan2(x - H.x, z - H.z) - vy)));
    if (Number.isFinite(d + a)) out.push({ kind, ref, s: SET345.on ? lockRank345(d, a, F.front, game) : d + a * 2 + (a > F.front ? 100 : 0) });
  };
  if (lockPos181('boar', beast, LK181.probe)) add('boar', beast, LK181.probe.x, LK181.probe.z);
  if (lockPos181('nushi', nushi, LK181.probe)) add('nushi', nushi, LK181.probe.x, LK181.probe.z);
  if (lockPos181('hihi', hihi, LK181.probe)) add('hihi', hihi, LK181.probe.x, LK181.probe.z);
  if (lockPos181('oni', oni220, LK181.probe)) add('oni', oni220, LK181.probe.x, LK181.probe.z);
  if (lockPos181('apex', apex220, LK181.probe)) add('apex', apex220, LK181.probe.x, LK181.probe.z);
  if (lockPos181('serpent', serpent221, LK181.probe)) add('serpent', serpent221, LK181.probe.x, LK181.probe.z);
  if (lockPos181('lord', lord326, LK181.probe)) add('lord', lord326, LK181.probe.x, LK181.probe.z);
  if (lockPos181('shiomane', crab331, LK181.probe)) add('shiomane', crab331, LK181.probe.x, LK181.probe.z);
  if (lockPos181('eagle', eagle222, LK181.probe)) add('eagle', eagle222, LK181.probe.x, LK181.probe.z);
  if (lockPos181('gama', area227, LK181.probe)) add('gama', area227, LK181.probe.x, LK181.probe.z);
  if (lockPos181('stag', beast233, LK181.probe)) add('stag', beast233, LK181.probe.x, LK181.probe.z);
  if (critters && critters.list) for (const c of critters.list) if (F.kinds.includes(c.kind) && lockPos181('critter', c, LK181.probe)) add('critter', c, c.x, c.z, c.kind === 'deer');
  if (SET345.on) for (const p of PREY345) if (p.lockR) for (const b of p.list) if (lockPos181('prey345', b, LK181.probe)) add('prey345', b, LK181.probe.x, LK181.probe.z);
  return out.sort((a, b) => a.s - b.s);
}
function lockAim345() {
  const K = LK181.kind, P = LK181.p;
  if (K === 'prey345') {
    const p = holder345(LK181.ref); if (!p || !p.point) return P;
    aim345.copy(P); p.point(LK181.ref, hunter.pos.x, hunter.pos.z, aim345, hunter.facing); return aim345;
  }
  if (K === 'boar' || K === 'critter' || !hunt170) return P;
  const a = hunt170.aim(); return a && Math.hypot(a.x - P.x, a.z - P.z) < 9 ? a : P;
}
function toggleLock() {
  const L = lockTargets181();
  let t = L[0] || null;
  if (cam.lock) { const i = L.findIndex((e) => e.ref === LK181.ref); t = i >= 0 ? L[i + 1] || null : L.find((e) => e.ref !== LK181.ref) || null; }
  cam.lockYaw = undefined;
  if (!t) { cam.lock = false; return; }
  LK181.kind = t.kind; LK181.ref = t.ref; cam.lock = true; sfx.clank();
  log('lock181 ' + t.kind + (t.kind === 'critter' ? ' ' + t.ref.kind + '#' + t.ref.id : '') + ' of ' + L.length);
}
function frame181(dt) {
  const L = LK181;
  L.on = false; L.talk = false;
  if (cam.lock) {
    if (!L.kind) { L.kind = 'boar'; L.ref = beast; }
    if (lockPos181(L.kind, L.ref, L.p)) { L.on = true; L.last = true; } else cam.lock = false;
  }
  const who = valley && valley.dialogOpen ? valley.dialogue.who : null;
  if (who !== L.who) { L.who = who; L.free = false; if (TALK187.on) document.body.classList.toggle('talk187', !!who); if (who) { talkBox187(); L.yaw = TALK185.on ? talkYaw185(who) : talkYaw181(who); } }
  const tw = TALK187.on && !STEADY299.on && who && !cam.lock && !L.free && !cam.userTurn ? 1 : 0;
  talk187.w += (tw - talk187.w) * (1 - Math.exp(-TALK187.rate * dt));
  if (!Number.isFinite(talk187.w)) talk187.w = 0;
  if (who) talk187.who = who; else if (talk187.w < 1e-3) talk187.who = null;
  if (!who || cam.lock || STEADY299.on) return;
  if (cam.userTurn) L.free = true;
  if (L.free) return;
  L.talk = true; L.last = true;
  L.p.set(who.x, who.root.position.y, who.z); L.h = FIX181.talk.headY; L.close = 0.5;
  const e = Math.atan2(Math.sin(L.yaw - cam.yaw), Math.cos(L.yaw - cam.yaw)), m = FIX181.talk.rate * dt;
  if (Number.isFinite(e)) cam.yaw += Math.max(-m, Math.min(m, e * (1 - Math.exp(-5 * dt))));
}
function talkYaw181(who) {
  const T = FIX181.talk, H = hunter.pos, base = Math.atan2(H.x - who.x, H.z - who.z);
  const from = LK181.probe.set(H.x, H.y + 1.45, H.z), keep = valley ? valley.CAM174.hardLen : 0;
  let best = base + T.tries[0], bestR = -1;
  for (const a of T.tries) {
    const s0 = Math.sign(Math.atan2(Math.sin(cam.yaw - base), Math.cos(cam.yaw - base))) || 1;
    for (const s of [s0, -s0]) {
      const y = base + s * a, dx = Math.sin(y), dz = Math.cos(y);
      const room = Math.min(occlusionDistance(from, dx, dz, T.clear + 1), valley ? valley.camClear(from, dx, dz, T.clear + 1, Math.tan(cam.pitch)) : 1e9);
      if (room >= T.clear) { if (valley) valley.CAM174.hardLen = keep; log(`talk181 ${who.id} yaw off ${(s * a).toFixed(2)} room ${room.toFixed(1)}`); return y; }
      if (room > bestR) { bestR = room; best = y; }
    }
  }
  if (valley) valley.CAM174.hardLen = keep;
  log(`talk181 ${who.id} no clear side, best room ${bestR.toFixed(1)}`);
  return best;
}
const TALK185 = { on: !/[?&]talk185=0/.test(location.search), tries: [0.6, 0.8, 1.0, 1.2, 0.45, 1.4], sepMin: 0.75, edgeA: 0.6, edgeAs185: [0.6], edge: 2.4, headPad: 1.0, lookK: 0.42 };
const talk185 = { p: new THREE.Vector3(), q: new THREE.Vector3(), from: new THREE.Vector3() };
const TALK187 = { on: !/[?&]talk187=0/.test(location.search), dist: 3.6, pitch: 0.2, rate: 3, spkNdc: 0.12, headNdc: 0.8, boxPad: 18, boxNdc: -0.45, edgeAs: [0.3, 0.5, 0.72], edge: 3.2, open: 6, anglePen: 0.35, sidePref: 0.05 };
const talk187 = { w: 0, boxNdc: -0.45, need: 0, who: null };
function talkBox187() {
  const el = document.getElementById('dlg164'), K = TALK187;
  let n = K.boxNdc;
  if (el && innerHeight > 0) { const b = el.getBoundingClientRect(); if (b.height > 10 && Number.isFinite(b.top)) n = 1 - 2 * (b.top - K.boxPad) / innerHeight; }
  talk187.boxNdc = THREE.MathUtils.clamp(Number.isFinite(n) ? n : K.boxNdc, -0.9, 0.2);
}
function talkAim187(aim) {
  const w = talk187.w, who = talk187.who;
  if (!(w > 1e-3) || !who || !who.root) return;
  const c = camera.position, H = hunter.pos, K = TALK187;
  const lh = Math.hypot(aim.x - c.x, aim.z - c.z);
  if (!(lh > 0.3)) return;
  const ux = (aim.x - c.x) / lh, uz = (aim.z - c.z) / lh;
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const sy = who.root.position.y, top = who.def && who.def.sit ? 1.15 : 1.7;
  const dS = Math.max(0.3, (who.x - c.x) * ux + (who.z - c.z) * uz), dH = Math.max(0.3, (H.x - c.x) * ux + (H.z - c.z) * uz);
  const foot = Math.min(Math.atan2(sy + 0.03 - c.y, dS), Math.atan2(H.y + 0.03 - c.y, dH));
  const head = Math.max(Math.atan2(sy + top - c.y, dS), Math.atan2(H.y + 1.85 - c.y, dH));
  const lpMax = foot - Math.atan(talk187.boxNdc * tanH);
  const lpMin = head - Math.atan(K.headNdc * tanH);
  const goal = Math.max(lpMin, Math.min(lpMax, Math.atan2(sy + top * 0.5 - c.y, dS) - Math.atan(K.spkNdc * tanH)));
  const lp = Math.atan2(aim.y - c.y, lh);
  const y = c.y + lh * Math.tan(THREE.MathUtils.clamp(lp + (goal - lp) * w, -1.2, 1.2));
  talk187.need = Number.isFinite(goal - lp) ? goal - lp : 0;
  if (Number.isFinite(y)) aim.y = y;
}
function talkYaw185(who) {
  const T = FIX181.talk, K = TALK185, S = talk185, H = hunter.pos, on7 = TALK187.on;
  const base = Math.atan2(H.x - who.x, H.z - who.z), keep = valley ? valley.CAM174.hardLen : 0;
  if (!Number.isFinite(base)) return cam.yaw;
  const pitch = on7 ? TALK187.pitch : Number.isFinite(cam.pitch) ? cam.pitch : 0.38, rise = Math.tan(pitch), cp = Math.cos(pitch);
  const reach = Math.min(Math.max(3.2, on7 ? TALK187.dist : cam.dist || 6) * cp, T.clear + 1);
  const headY = who.root.position.y + T.headY;
  const from = S.from.set(H.x, H.y + 1.45, H.z);
  const s0 = Math.sign(Math.atan2(Math.sin(cam.yaw - base), Math.cos(cam.yaw - base))) || 1;
  let best = base + s0 * K.tries[0], bestS = -1e9, bestA = s0 * K.tries[0], bestRoom = 0, bestSep = 0, bestSee = 0, bestEdge = 0;
  let passS = -1e9, passY = best, passA = 0, passOpen = 0, passRoom = 0, passSep = 0;
  for (const a of K.tries) for (let k = 0; k < 2; k++) {
    const s = k ? -s0 : s0, y = base + s * a, dx = Math.sin(y), dz = Math.cos(y);
    const room = Math.min(occlusionDistance(from, dx, dz, reach), valley ? valley.camClear(from, dx, dz, reach, rise) : 1e9);
    const r = Math.max(0.7, Math.min(reach, room - 0.2));
    const rx = Math.cos(y), rz = -Math.sin(y), lat = (who.x - H.x) * rx + (who.z - H.z) * rz;
    const sh = (Math.sign(lat) || 1) * SHOULDER_OFF * THREE.MathUtils.clamp((r / cp - 0.7) / 2.5, 0, 1);
    const P = S.p.set(H.x + dx * r + rx * sh, H.y + 1.45 + rise * r + 0.3, H.z + dz * r + rz * sh);
    const ux = who.x - P.x, uz = who.z - P.z, L = Math.hypot(ux, uz) || 1e-3;
    const hx = H.x - P.x, hz = H.z - P.z, along = (hx * ux + hz * uz) / L;
    const sep = along <= 0 || along >= L ? 9 : Math.abs(hx * uz - hz * ux) / L;
    const sl = Math.max(0.1, L - K.headPad), ex = ux / L, ez = uz / L;
    const P0 = S.q.set(P.x, P.y - 0.3, P.z);
    const sight = Math.min(occlusionDistance(P, ex, ez, sl), valley ? valley.camClear(P0, ex, ez, sl, (headY - P.y) / L) : 1e9);
    const see = THREE.MathUtils.clamp(sight / sl, 0, 1);
    const lx = H.x + (who.x - H.x) * K.lookK - P.x, lz = H.z + (who.z - H.z) * K.lookK - P.z;
    const ly = Math.atan2(lx, lz);
    let edge = 1, open = 0, nOpen = 0;
    const eAs = on7 ? TALK187.edgeAs : K.edgeAs185, eL = on7 ? TALK187.edge : K.edge, oL = on7 ? TALK187.open : eL;
    for (let e = -1; e <= 1; e += 2) for (let j = 0; j < eAs.length; j++) for (let v = 0; v < (on7 ? 2 : 1); v++) {
      const ey = ly + e * eAs[j], edx = Math.sin(ey), edz = Math.cos(ey);
      const c = Math.min(occlusionDistance(P, edx, edz, oL), valley ? valley.camClear(P0, edx, edz, oL, v ? -0.35 : 0) : 1e9);
      edge = Math.min(edge, THREE.MathUtils.clamp(c / eL, 0, 1));
      open += THREE.MathUtils.clamp(c / oL, 0, 1); nOpen++;
    }
    open = nOpen ? open / nOpen : 1;
    const roomK = THREE.MathUtils.clamp(room / T.clear, 0, 1), sepK = THREE.MathUtils.clamp(sep / K.sepMin, 0, 1);
    const score = roomK * 2 + sepK * 2 + see * 2.5 + edge + (on7 ? open : 0);
    if (!Number.isFinite(score)) continue;
    if (on7 && roomK >= 1 && sepK >= 1 && see >= 0.999 && edge >= 0.999) {
      const ps = open - TALK187.anglePen * Math.abs(a - K.tries[0]) + (k ? 0 : TALK187.sidePref);
      if (Number.isFinite(ps) && ps > passS) { passS = ps; passY = y; passA = s * a; passOpen = open; passRoom = room; passSep = sep; }
      continue;
    }
    if (roomK >= 1 && sepK >= 1 && see >= 0.999 && edge >= 0.999) {
      if (valley) valley.CAM174.hardLen = keep;
      log(`talk185 ${who.id} yaw off ${(s * a).toFixed(2)} room ${room.toFixed(1)} sep ${sep.toFixed(2)} clear`);
      return y;
    }
    if (score > bestS + 1e-6) { bestS = score; best = y; bestA = s * a; bestRoom = room; bestSep = sep; bestSee = see; bestEdge = edge; }
  }
  if (valley) valley.CAM174.hardLen = keep;
  if (passS > -1e8) { log(`talk187 ${who.id} yaw off ${passA.toFixed(2)} room ${passRoom.toFixed(1)} sep ${passSep.toFixed(2)} open ${passOpen.toFixed(2)} clear`); return passY; }
  log(`talk185 ${who.id} best yaw off ${bestA.toFixed(2)} room ${bestRoom.toFixed(1)} sep ${bestSep.toFixed(2)} see ${bestSee.toFixed(2)} edge ${bestEdge.toFixed(2)}`);
  return Number.isFinite(best) ? best : cam.yaw;
}
const NPC185 = { hushR: 10, hushNushi: 30 };
const npc185 = { list: [{ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }, { x: 0, z: 0 }], n: 0 };
function npcThreat185(x, z) {
  const s = npc185;
  if (s.n < s.list.length && Number.isFinite(x + z)) { s.list[s.n].x = x; s.list[s.n].z = z; s.n++; }
}
function npcThreats185(np) {
  const H = hunter.pos, s = npc185;
  s.n = 0;
  let hush = false;
  if (beast && beast.alive && beast.root.visible && beast.noticed && beast.state !== 'flee' && beast.state !== 'dead' && beast.awareness !== 'returning' && beast.awareness !== 'calm') {
    npcThreat185(beast.pos.x, beast.pos.z);
    if (Math.hypot(beast.pos.x - H.x, beast.pos.z - H.z) < NPC185.hushR) hush = true;
  }
  if (nushi && nushi.fighting) {
    npcThreat185(nushi.x, nushi.z);
    if (nushi.T211 && nushi.T211.on ? nushi.menace : Math.hypot(nushi.x - H.x, nushi.z - H.z) < NPC185.hushNushi) hush = true;
  }
  if (hihi && hihi.fighting) { npcThreat185(hihi.x, hihi.z); if (Math.hypot(hihi.x - H.x, hihi.z - H.z) < NPC185.hushNushi) hush = true; }
  if (oni220 && oni220.fighting) { npcThreat185(oni220.x, oni220.z); if (Math.hypot(oni220.x - H.x, oni220.z - H.z) < NPC185.hushNushi) hush = true; }
  const cl = critters && critters.list;
  if (cl) for (let i = 0; i < cl.length; i++) {
    const c = cl[i];
    if (!c.alive || c.gone || c.mood !== 'attacking') continue;
    npcThreat185(c.x, c.z);
    if (Math.hypot(c.x - H.x, c.z - H.z) < NPC185.hushR) hush = true;
  }
  np.threats = s.list; np.threatN = s.n; np.hush = hush && hunter.state !== 'dead';
}
const marker = document.createElement('div');
marker.className = 'marker';
marker.innerHTML = '<span></span>';
let last = performance.now();
let started = false;
let clock = 0;
const WARM225 = { on: new URLSearchParams(location.search).get('warm225') !== '0', q: [], seen: new WeakSet(), done: 0, ms: 0 };
function warmTex225(t) {
  if (!WARM225.on || !t || !t.isTexture || WARM225.seen.has(t)) return;
  WARM225.seen.add(t);
  WARM225.q.push(t);
}
const WARMP271 = { on: !/[?&]warmp271=0\b/.test(location.search), q: [], n: 0 };
function warmProg271(root) { if (WARMP271.on && root && root.isObject3D) WARMP271.q.push(root); }
function warmProgFrame271(draw) {
  return function (s, c) {
    if (s === scene && WARMP271.q.length) {
      for (const root of WARMP271.q.splice(0)) {
        const shown = [];
        root.traverse((o) => { if (!o.visible) { o.visible = true; shown.push(o); } });
        try { renderer.compile(root, c, scene); WARMP271.n++; } catch (e) { log('warmp271 compile failed: ' + e.message); }
        for (const o of shown) o.visible = false;
      }
    }
    return draw.call(this, s, c);
  };
}
function warmWait225(list) {
  return new Promise((res) => {
    const t0 = performance.now();
    const up = () => { for (let i = 0; i < list.length; i++) if (!renderer.properties.get(list[i]).__webglInit) return false; return true; };
    const check = () => { if (!WARM225.on || !renderer || up() || performance.now() - t0 > 3000) res(); else { if (WARM225.q.length) warmStep225(); requestAnimationFrame(check); } };
    check();
  });
}
function warmStep225() {
  const t = WARM225.q.shift();
  if (!t || !renderer) return;
  const t0 = performance.now();
  try { if (!renderer.properties.get(t).__webglInit) renderer.initTexture(t); } catch (e) { log('ux225 warm failed: ' + e.message); }
  WARM225.done++; WARM225.ms += performance.now() - t0;
}
function frame(now) {
  requestAnimationFrame(frame);
  const rawDt = (now - last) / 1000;
  const realDt = Math.min(0.05, rawDt);
  last = now;
  if (set338) set338.frame(now);
  if (WARM225.q.length) warmStep225();
  if (!started) {
    if (title.on) { resGov.sample(rawDt, true); titleTick(realDt); } else post.render(scene, camera);
    return;
  }
  resGov.sample(rawDt, !uiOpen);
  if (slow378 && slow378.sample(rawDt, !uiOpen && !document.hidden)) { saveSettings({ slow378: (Number(SETTINGS.slow378) || 0) + 1 }); const t378 = TEXT378.slow(QUALITY.level); toast238(t378[0], t378[1], 9000); log('lite378 slow: told'); }
  if (uiOpen && !G.forging) { post.render(scene, camera); return; }
  tick(realDt);
}
const title = { on: false, shot: 0, t: 0, deaf: false, look: new THREE.Vector3(), lookSet: false, fireT: 0, pose: { pos: [0, 0, 0], look: [0, 0, 0] } };
let titleBlend = null;
const titleAudio = { x: 0, z: 0, mood: 'explore', forging: false, forgeHeat: 0, wx: null };
const titleIn = { move: new THREE.Vector2(), yaw: Math.PI, sprint: false, attack: false, dodge: false };
const titleFocus = new THREE.Vector3(), titleView = new THREE.Vector3(), titleDir = new THREE.Vector3();
const blendCam = new THREE.PerspectiveCamera();
const pathCentre = (z) => Math.sin(z * 0.08) * 3;
export const TITLE78 = {
  on: true,
  hand: { pos: 0.035, look: 0.06, rate: 1 },
  gold: 0.45,
  goldSun: 0xffc488,
  goldGrade: [1.14, 0.99, 0.8],
  goldShafts: 0.35,
  groundEase: 2.5,
  ambIn: 3.5,
  leaves: { n: 30, near: 2.2, ahead: 9, side: 5, up: [0.4, 3.2], fall: [0.28, 0.6], drift: 0.55, far: 13, size: [0.05, 0.085], glow: 0x2a1806 },
  shots: [
    { name: 'ford', len: 15, fov: [40, 46], clear: { ground: 0.5, fern: 0, collider: 1.0 },
      pts: [[9.0, 0.62, 28.1], [6.6, 0.6, 29.1], [4.2, 0.65, 29.6], [2.6, 0.8, 29.9], [1.9, 1.1, 31.0], [1.6, 1.5, 32.4]],
      look: [[-3, 0.45, 29.8], [-4.5, 0.6, 30.2], [-1, 0.8, 33.5], [1, 1.0, 40], [0.4, 1.2, 48]] },
    { name: 'reveal', len: 14, fov: [48, 42], beast: [0.05, 0.8], clear: { ground: 0.8, fern: 0.6, collider: 1.0 },
      pts: [[1.3, 1.6, 34.2], [0.5, 1.9, 37.4], [-0.5, 2.35, 40.8], [-1.4, 2.9, 44.2]],
      look: [[0.4, 1.6, 44], [-0.4, 1.3, 50], [-0.4, 1.1, 56], [0, 0.9, 60]] },
  ],
};
{
  const old = TITLE_CAM.shots, by = (n) => old.find((s) => s.name === n);
  TITLE_CAM.shots = [...TITLE78.shots, by('clearing'), by('ancient'), by('camp')].filter(Boolean);
}
const t78 = { gold: 0, gy: 0, gyOk: false, heard: false, ambK: 0, ambNow: 0, a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3() };
const T78_GOLD_SUN = new THREE.Color(TITLE78.goldSun), T78_GOLD_GRADE = new THREE.Vector3(...TITLE78.goldGrade);
addEventListener('pointerdown', () => { t78.heard = true; }, true);
addEventListener('keydown', () => { t78.heard = true; }, true);
function relaxPath78(curve, clear) {
  const P = curve.getSpacedPoints(140), n = P.length;
  const near = world.colliders.filter((c) => P.some((p) => Math.abs(p.x - c.x) < c.r + clear + 2 && Math.abs(p.z - c.z) < c.r + clear + 2));
  const push = () => {
    for (let k = 0; k < 6; k++) {
      for (let i = 0; i < n; i++) {
        const p = P[i];
        for (const c of near) {
          const dx = p.x - c.x, dz = p.z - c.z, r = c.r + clear, d2 = dx * dx + dz * dz;
          if (d2 < r * r) { const d = Math.sqrt(d2) || 1e-3; p.x = c.x + dx / d * r; p.z = c.z + dz / d * r; }
        }
      }
    }
  };
  const tmp = P.map((p) => p.clone());
  for (let round = 0; round < 12; round++) {
    push();
    for (let s = 0; s < 4; s++) {
      for (let i = 1; i < n - 1; i++) tmp[i].set((P[i - 1].x + P[i].x * 2 + P[i + 1].x) / 4, P[i].y, (P[i - 1].z + P[i].z * 2 + P[i + 1].z) / 4);
      for (let i = 1; i < n - 1; i++) P[i].copy(tmp[i]);
    }
  }
  push();
  return new THREE.CatmullRomCurve3(P, false, 'centripetal');
}
function title78Pose(shot, u, dt, out) {
  if (!shot._c) {
    const v = (p) => new THREE.Vector3(p[0], p[1], p[2]);
    shot._c = relaxPath78(new THREE.CatmullRomCurve3(shot.pts.map(v), false, 'centripetal'), (shot.clear || TITLE_CAM.clear).collider + 0.1);
    shot._l = new THREE.CatmullRomCurve3(shot.look.map(v), false, 'centripetal');
  }
  const e = titleEase(u);
  const a = shot._c.getPointAt(e, t78.a), b = shot._l.getPointAt(e, t78.b);
  const g = heightAt(a.x, a.z);
  if (!t78.gyOk) { t78.gy = g; t78.gyOk = true; }
  t78.gy += (g - t78.gy) * (1 - Math.exp(-TITLE78.groundEase * dt));
  out.pos[0] = a.x; out.pos[1] = t78.gy + a.y; out.pos[2] = a.z;
  out.look[0] = b.x; out.look[1] = heightAt(b.x, b.z) + b.y; out.look[2] = b.z;
  return out;
}
const leaves78 = { mesh: null, items: [], m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3(), fwd: new THREE.Vector3() };
function leafTexture78() {
  const c = document.createElement('canvas'); c.width = 32; c.height = 48;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(16, 2); g.bezierCurveTo(31, 14, 28, 34, 16, 44); g.bezierCurveTo(4, 34, 1, 14, 16, 2); g.fill();
  g.strokeStyle = 'rgba(150,150,150,1)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(16, 4); g.lineTo(16, 47); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function spawnLeaf78(it, first) {
  const L = TITLE78.leaves, f = leaves78.fwd, r = Math.random;
  const ahead = L.near + r() * L.ahead, side = (r() * 2 - 1) * L.side;
  it.p.set(camera.position.x + f.x * ahead - f.z * side, 0, camera.position.z + f.z * ahead + f.x * side);
  it.p.y = Math.max(camera.position.y, heightAt(it.p.x, it.p.z)) + L.up[0] + r() * (L.up[1] - L.up[0]) * (first ? 1 : 0.6) + (first ? 0 : 1);
  it.fall = L.fall[0] + r() * (L.fall[1] - L.fall[0]);
  it.ph = r() * 6.28; it.w = 1.2 + r() * 1.6; it.spin = (r() - 0.5) * 3;
  it.rx = r() * 6.28; it.ry = r() * 6.28; it.size = L.size[0] + r() * (L.size[1] - L.size[0]);
}
function updateLeaves78(dt, on) {
  const L = TITLE78.leaves;
  if (!leaves78.mesh) {
    if (!on || !L.n) return;
    const mat = new THREE.MeshLambertMaterial({ map: leafTexture78(), alphaTest: 0.5, side: THREE.DoubleSide, emissive: L.glow });
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.66, 1), mat, L.n);
    mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false;
    const pal = [0x8a5a22, 0xa36a2c, 0x6f6a2c, 0x7c3f1c, 0x5d6b2e, 0x9a7a3a];
    const col = new THREE.Color();
    for (let i = 0; i < L.n; i++) {
      mesh.setColorAt(i, col.setHex(pal[i % pal.length]).multiplyScalar(0.8 + Math.random() * 0.3));
      leaves78.items.push({ p: new THREE.Vector3(), fall: 0, ph: 0, w: 1, spin: 0, rx: 0, ry: 0, size: 0.07, live: false });
    }
    scene.add(mesh);
    leaves78.mesh = mesh;
  }
  const mesh = leaves78.mesh;
  mesh.visible = on && TITLE78.on;
  if (!mesh.visible) { for (const it of leaves78.items) it.live = false; return; }
  camera.getWorldDirection(leaves78.fwd); leaves78.fwd.y = 0;
  if (leaves78.fwd.lengthSq() < 1e-6) leaves78.fwd.set(0, 0, 1);
  leaves78.fwd.normalize();
  const W = window.__wind56, gust = W ? 0.22 + (Number(W.gust) || 0) : 0.4, cx = camera.position.x, cz = camera.position.z;
  const n = Math.min(L.n, leaves78.items.length);
  for (let i = 0; i < n; i++) {
    const it = leaves78.items[i];
    if (!it.live) { spawnLeaf78(it, true); it.live = true; }
    it.ph += dt * it.w;
    it.p.x += (0.8 * L.drift * gust + Math.sin(it.ph) * 0.35) * dt;
    it.p.z += (0.6 * L.drift * gust + Math.cos(it.ph * 0.7) * 0.25) * dt;
    it.p.y -= it.fall * (0.75 + 0.5 * Math.sin(it.ph * 1.3) ** 2) * dt;
    it.rx += it.spin * dt; it.ry += it.spin * 0.6 * dt;
    const dx = it.p.x - cx, dz = it.p.z - cz;
    if (it.p.y < heightAt(it.p.x, it.p.z) + 0.03 || dx * dx + dz * dz > L.far * L.far || dx * dx + dz * dz < 0.64 || (dx * leaves78.fwd.x + dz * leaves78.fwd.z) < -1.5) spawnLeaf78(it, false);
    leaves78.e.set(it.rx + Math.sin(it.ph) * 0.6, it.ry, Math.cos(it.ph * 1.1) * 0.8);
    leaves78.q.setFromEuler(leaves78.e);
    leaves78.s.setScalar(it.size);
    leaves78.m.compose(it.p, leaves78.q, leaves78.s);
    mesh.setMatrixAt(i, leaves78.m);
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
}
function titleSummary() {
  const n = G.loot.length;
  return `${weaponName(hunter.weaponId, levelOf(hunter.weaponId))}　・　討伐 ${G.kills}${n ? `　・　森に残した素材 ${n}` : ''}`;
}
function setTitleSave(has) {
  $('startBtn').textContent = has ? '続きから' : '狩りに出る';
  $('saveSum').textContent = has ? titleSummary() : '';
  $('resetSave').style.display = has ? '' : 'none';
}
function titleItems() {
  const conf = $('titleConfirm').classList.contains('on');
  const sel = conf ? '#titleConfirm .tbtn' : '#start .tmenu > .tbtn, #start .tmenu > details > summary';
  return [...document.querySelectorAll(sel)].filter((el) => el.offsetParent !== null && !el.disabled);
}
function selectTitleItem(el, focus) {
  for (const b of document.querySelectorAll('#start .tbtn.sel')) if (b !== el) b.classList.remove('sel');
  if (!el) return;
  el.classList.add('sel');
  if (focus) el.focus({ preventScroll: true });
}
function openTitleConfirm(on) {
  $('titleConfirm').classList.toggle('on', on);
  selectTitleItem(on ? $('cancelReset') : $('resetSave'), true);
}
function setupTitleMenu(saved) {
  setTitleSave(!!saved);
  $('resetSave').onclick = () => openTitleConfirm(true);
  $('cancelReset').onclick = () => openTitleConfirm(false);
  $('confirmReset').onclick = () => {
    $('titleConfirm').classList.remove('on');
    resetSave();
    setTitleSave(false);
    $('load').textContent = '記録を消した';
    $('startBtn').click();
  };
  for (const el of document.querySelectorAll('#start .tbtn')) {
    el.addEventListener('pointerenter', () => selectTitleItem(el, false));
    el.addEventListener('focus', () => selectTitleItem(el, false));
  }
  selectTitleItem($('startBtn'), false);
  addEventListener('keydown', (e) => {
    if (started || !title.on || $('settings').style.display === 'grid' || e.repeat) return;
    const k = e.code;
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'KeyS' || k === 'KeyW' || (($('titleConfirm').classList.contains('on')) && (k === 'ArrowLeft' || k === 'ArrowRight'))) {
      const items = titleItems();
      if (!items.length) return;
      e.preventDefault();
      const cur = items.findIndex((el) => el.classList.contains('sel'));
      const d = (k === 'ArrowUp' || k === 'KeyW' || k === 'ArrowLeft') ? -1 : 1;
      selectTitleItem(items[cur < 0 ? 0 : (cur + d + items.length) % items.length], true);
    } else if (k === 'Enter' || k === 'NumpadEnter') {
      e.preventDefault();
      const el = titleItems().find((b) => b.classList.contains('sel'));
      (el || $('startBtn')).click();
    } else if (k === 'Escape') {
      if ($('titleConfirm').classList.contains('on')) openTitleConfirm(false);
      else if ($('titleHelp').open) { $('titleHelp').open = false; selectTitleItem($('titleHelp').querySelector('summary'), true); }
    }
  });
}
const snap = document.createElement('canvas');
snap.id = 'titleSnap';
snap.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;display:block';
renderer.domElement.after(snap);
const snapCtx = snap.getContext('2d');
let snapK = 0, snapLen = 1;
function takeSnap(len) {
  const c = renderer.domElement, w = Math.max(1, c.width >> 1), h = Math.max(1, c.height >> 1);
  if (snap.width !== w || snap.height !== h) { snap.width = w; snap.height = h; }
  try { snapCtx.drawImage(c, 0, 0, w, h); } catch { return; }
  snapK = 1; snapLen = Math.max(0.05, len);
  snap.style.opacity = '1';
}
function fadeSnap(dt) {
  if (snapK <= 0) return;
  snapK = Math.max(0, snapK - dt / snapLen);
  const e = snapK * snapK * (3 - 2 * snapK);
  snap.style.opacity = snapK > 0 ? e.toFixed(3) : '0';
}
function startTitle() {
  if (title.on || started) return;
  if (PHONE362.on) { const c = TITLE_CAM.shots.find((s) => s.name === 'camp'); if (c) { c.len = 14; c.from = [5.5, 1.75, 1.5]; c.to = [4.0, 1.05, -2.5]; c.lookFrom = [-1.5, 0.75, -3.1]; } }
  title.on = true; title.shot = PHONE362.on ? Math.max(0, TITLE_CAM.shots.findIndex((s) => s.name === 'camp')) : 0; title.t = 0; title.lookSet = false;
  beast.reset(beastHpFor(G.kills + 1), G.kills + 1);
  title.deaf = !!beast.lifeDeaf;
  beast.lifeDeaf = true;
  document.body.classList.add('titling');
  document.documentElement.style.setProperty('--tfade', TITLE_CAM.fadeIn + 's');
  document.documentElement.style.setProperty('--tblend', TITLE_CAM.blend + 's');
  $('start').classList.add('live');
  t78.gyOk = false; t78.ambK = 0;
  setAmbienceLevel(TITLE78.on ? 0 : TITLE_CAM.amb);
  updateTitleWx();
}
function updateTitleWx() {
  const el = $('titleWx');
  if (el) el.textContent = `次の狩り　${wx.live.label || ''}`;
}
function endTitle() {
  if (!title.on) return;
  title.on = false;
  snapK = 0; snap.style.opacity = '0';
  beast.root.visible = false;
  beast.alive = false;
  beast.warn.visible = false;
  beast.lifeDeaf = title.deaf;
  document.body.classList.remove('titling');
  updateLeaves78(0, false);
  $('titleConfirm').classList.remove('on');
}
function titleTick(realDt) {
  const T = TITLE_CAM;
  clock += realDt * 1000;
  const now = clock;
  const shots = T.shots;
  if (title.shot >= shots.length) title.shot = 0;
  const shot = shots[title.shot];
  const dt = realDt;
  if (beast.root.visible && beast.alive) {
    beastCtx.sfx = sfx.at(beast.pos.x, beast.pos.z);
    beastCtx.colliders = world.colliders;
    beast.update(dt, hunter, beastCtx);
  }
  titleIn.yaw = cam.yaw;
  hunter.update(dt, titleIn, { sfx, colliders: world.colliders, bodies: [], aimAt: null });
  title.fireT -= dt;
  if (title.fireT <= 0) {
    title.fireT = 0.25 + Math.random() * 0.5;
    const fp = world.flame.position;
    if (Math.hypot(camera.position.x - fp.x, camera.position.z - fp.z) < T.embersNear) particles.burst('ember', tmpA.set(fp.x, fp.y + 0.6, fp.z), 1 + (Math.random() < 0.3 ? 2 : 0), { speed: 0.35, up: 1.8, spread: 0.25 });
  }
  particles.update(dt);
  stains.update(dt);
  bladeSpots.update(dt);
  scars.update(dt);
  const u = title.t / shot.len;
  const P = shot.pts ? title78Pose(shot, u, realDt, title.pose) : titlePose(shot, u, heightAt, pathCentre, title.pose);
  camera.position.set(P.pos[0], P.pos[1], P.pos[2]);
  const look = tmpB.set(P.look[0], P.look[1], P.look[2]);
  const beastShare = shot.look === 'beast' ? T.beastLook : shot.beast ? THREE.MathUtils.lerp(shot.beast[0], shot.beast[1], titleEase(u)) : 0;
  if (beastShare > 0 && beast.root.visible) {
    tmpA.set(beast.pos.x, beast.pos.y + 0.8 * BEAST_SCALE, beast.pos.z);
    look.lerp(tmpA, beastShare);
    if (!title.lookSet) { title.look.copy(look); title.lookSet = true; }
    title.look.lerp(look, 1 - Math.exp(-T.beastEase * realDt));
    look.copy(title.look);
  }
  if (TITLE78.on) {
    const H = TITLE78.hand, s = now / 1000 * H.rate;
    camera.position.x += H.pos * (Math.sin(s * 0.63) + 0.6 * Math.sin(s * 1.37 + 2.1));
    camera.position.y += H.pos * 0.7 * (Math.sin(s * 0.81 + 1.0) + 0.5 * Math.sin(s * 1.91 + 0.4));
    camera.position.z += H.pos * (Math.sin(s * 0.57 + 3.0) + 0.6 * Math.sin(s * 1.23 + 0.7));
    look.x += H.look * (Math.sin(s * 0.47 + 0.3) + 0.5 * Math.sin(s * 1.13 + 1.9));
    look.y += H.look * 0.6 * (Math.sin(s * 0.71 + 2.4) + 0.5 * Math.sin(s * 1.57));
  }
  const CL = shot.clear || T.clear;
  for (const c of world.colliders) {
    const dx = camera.position.x - c.x, dz = camera.position.z - c.z, r = c.r + CL.collider, d2 = dx * dx + dz * dz;
    if (d2 < r * r) { const d = Math.sqrt(d2) || 1e-3; camera.position.x = c.x + dx / d * r; camera.position.z = c.z + dz / d * r; }
  }
  const fern = CL.fern * THREE.MathUtils.smoothstep(camera.position.z, LAYOUT.forestStartZ - 4, LAYOUT.forestStartZ);
  camera.position.y = Math.max(camera.position.y, heightAt(camera.position.x, camera.position.z) + CL.ground + fern);
  camera.lookAt(look);
  camera.fov = Array.isArray(shot.fov) ? THREE.MathUtils.lerp(shot.fov[0], shot.fov[1], titleEase(u)) : shot.fov;
  camera.updateProjectionMatrix();
  camera.getWorldDirection(titleDir);
  titleFocus.copy(camera.position).addScaledVector(titleDir, T.focusAhead);
  titleFocus.y = heightAt(titleFocus.x, titleFocus.z);
  titleView.copy(camera.position).addScaledVector(titleDir, T.clearReach);
  birds.update(dt, camera.position, titleDir);
  sfx.setListener(camera.position.x, camera.position.z, yawOf(titleDir.x, titleDir.z));
  titleAudio.x = camera.position.x; titleAudio.z = camera.position.z;
  titleAudio.wx = wx.live.audio;
  if (TITLE78.on) {
    if (t78.heard) t78.ambK = Math.min(1, t78.ambK + realDt / Math.max(0.05, TITLE78.ambIn));
    t78.ambNow = T.amb * t78.ambK * t78.ambK * (3 - 2 * t78.ambK);
  } else t78.ambNow = T.amb;
  setAmbienceLevel(t78.ambNow);
  sfx.ambient(realDt, titleAudio);
  updateLeaves78(realDt, true);
  renderWorld(realDt, now, titleFocus, titleView);
  fadeSnap(realDt);
  if (title.wxLabel !== wx.live.label) { title.wxLabel = wx.live.label; updateTitleWx(); }
  title.t += realDt;
  if (title.t >= shot.len) {
    takeSnap(T.dissolve);
    title.shot = (title.shot + 1) % shots.length;
    title.t = 0; title.lookSet = false; t78.gyOk = false;
  }
}
function startTitleExit() {
  const T = TITLE_CAM;
  const far = camera.position.distanceTo(cam.target) > T.blendNear;
  if (far) { post.render(scene, camera); takeSnap(T.blend); }
  else if (snapK > 0) snapLen = Math.min(snapLen, T.blend * 0.9 / snapK);
  titleBlend = { t: 0, far, fromPos: camera.position.clone(), fromQuat: camera.quaternion.clone(), fromFov: camera.fov, amb: t78.ambNow };
}
function applyTitleBlend(realDt) {
  const T = TITLE_CAM, b = titleBlend;
  if (b.far && !b.settled) {
    b.settled = true;
    tmpA.copy(camera.position).sub(cam.target); tmpA.y = 0;
    if (tmpA.lengthSq() < 1e-6) tmpA.set(0, 0, -1);
    tmpA.normalize();
    blendCam.position.copy(camera.position).addScaledVector(tmpA, T.settle.back);
    blendCam.position.y += T.settle.up;
    blendCam.lookAt(tmpB.copy(cam.target).setY(cam.target.y + 0.2));
    b.fromPos.copy(blendCam.position); b.fromQuat.copy(blendCam.quaternion); b.fromFov = camera.fov;
  }
  b.t += realDt;
  const u = Math.min(1, b.t / Math.max(1e-3, T.blend)), w = u * u * (3 - 2 * u);
  if (u >= 1) { finishTitleExit(); return; }
  camera.position.lerpVectors(b.fromPos, tmpA.copy(camera.position), w);
  blendCam.quaternion.copy(camera.quaternion);
  camera.quaternion.slerpQuaternions(b.fromQuat, blendCam.quaternion, w);
  camera.fov = b.fromFov + (camera.fov - b.fromFov) * w;
  camera.updateProjectionMatrix();
  fadeSnap(realDt);
  setAmbienceLevel(b.amb + (1 - b.amb) * w);
}
function finishTitleExit() {
  titleBlend = null;
  snapK = 0; snap.style.opacity = '0';
  $('start').style.display = 'none';
  $('start').classList.remove('leaving');
  document.body.classList.remove('titling');
  setAmbienceLevel(1);
}
const audioState = { x: 0, z: 0, mood: 'explore', forging: false, forgeHeat: 0 };
const SHOULDER_OFF = 0.65;
const SHOULDER_LEAN = 0.5;
const SHOULDER_NEAR = 12;
const SHOULDER_SWITCH = 0.2;
const SHOULDER_EASE = 2.5;
const camPivot = new THREE.Vector3();
const FIGHTCAM = {
  on: new URLSearchParams(location.search).get('fightcam109') !== '0',
  engageNear: 15, engageNoticed: 24, fadeM: 4, wRate: 2,
  drop: 0.24, floor: 0.12, distK: 0.72, minDist: 3.4,
  closeAdd: 1.3, chargeAdd: 1.1, sideAdd: 1.4, distRate: 2.2,
  look: 0.4, lookRate: 2.5, fov: 6,
  cone: 0.32, rate: 1.1, maxRate: 0.9, idle: 2.5, moveK: 0.55, velEase: 3,
};
const fightCam = { w: { x: 0, v: 0 }, d: { x: 0, v: 0 }, lk: { x: 0, v: 0 }, yv: 0, goal: 0, sep: 0, err: 0 };
const FRAME117 = {
  on: new URLSearchParams(location.search).get('frame117') !== '0',
  chargeIn: 0.3, chargeFov: 3, chargeVig: 0.16, vigRate: 8,
  footNdc: -0.82, headNdc: 0.86, guardRate: 9,
  rangeNear: 7, rangeFar: 14, rangeFov: 11, rangeDist: 1.3, rangeLook: 0.2, rangeRate: 1.2,
  otsIn: 4.8, otsOut: 6.4, otsAheadIn: 0.7, otsAheadOut: 0.45, otsAdd: 0.6, otsRate: 2.2, otsSwitch: 0.6,
};
const frame117 = { rg: { x: 0, v: 0 }, ots: { x: 0, v: 0 }, aim: { x: 0, v: 0 }, otsOn: false, vig: 0, need: 0 };
const QA119 = {
  on: new URLSearchParams(location.search).get('qa119') !== '0',
  pullW: 42, pullMax: 20, slideMax: 18,
  sideHold: 1.2, sideMax: 3.0, sideSettle: 0.6,
};
const qa119 = { occ: { x: 0, v: 0, live: false }, slide: { c: null, a: 0 }, sideT: 9, pulls: 0, slides: 0, swaps: 0, held: 0 };
function lensSlide119(p, dt) {
  const s = qa119.slide, m = CAM_OCCLUDE.margin;
  let c = s.c;
  if (!c) {
    let deep = 0;
    for (const k of occNear) {
      const d2 = (p.x - k.x) ** 2 + (p.z - k.z) ** 2, R = k.r + m;
      if (d2 >= R * R || d2 < 1e-8) continue;
      const depth = R - Math.sqrt(d2);
      if (depth > deep) { deep = depth; c = k; }
    }
    if (!c) return;
    s.c = c; s.a = Math.atan2(p.z - c.z, p.x - c.x);
    qa119.slides++;
  }
  const R = c.r + m, rx = p.x - c.x, rz = p.z - c.z, rd = Math.hypot(rx, rz);
  if (!(rd < R + 4) || !Number.isFinite(s.a)) { s.c = null; return; }
  const rad = Math.max(R, rd);
  if (rd > 1e-4) {
    const at = Math.atan2(rz, rx), da = Math.atan2(Math.sin(at - s.a), Math.cos(at - s.a));
    const step = QA119.slideMax * dt / rad;
    if (Math.abs(da) <= step) {
      s.a = at;
      if (rd >= R) { s.c = null; return; }
    } else s.a += Math.sign(da) * step;
  }
  p.x = c.x + Math.cos(s.a) * rad; p.z = c.z + Math.sin(s.a) * rad;
}
function springCD(s, goal, w, dt) {
  if (!Number.isFinite(goal)) goal = 0;
  if (!Number.isFinite(s.x) || !Number.isFinite(s.v)) { s.x = goal; s.v = 0; }
  if (!(dt > 0)) return s.x;
  const x = s.x - goal, e = Math.exp(-w * dt), tmp = (s.v + w * x) * dt;
  s.v = (s.v - w * tmp) * e;
  s.x = goal + (x + tmp) * e;
  return s.x;
}
function updateFightCam(realDt) {
  const F = FIGHTCAM, fc = fightCam;
  let goal = 0, sep = 99;
  const ft170 = hunt170 ? hunt170.camTarget() : null, fp = ft170 || beast.pos;
  if (F.on && !STEADY299.on && beast && (ft170 || (G.huntActive && beast.alive && beast.root.visible && beast.noticed && beast.state !== 'flee')) && hunter.state !== 'dead' && !G.forging && !titleBlend) {
    sep = Math.hypot(fp.x - hunter.pos.x, fp.z - hunter.pos.z);
    const R = ft170 ? F.engageNoticed + 3 : F.engageNoticed;
    goal = 1 - THREE.MathUtils.smoothstep(sep, R, R + F.fadeM);
  }
  fc.goal = goal; fc.sep = sep;
  springCD(fc.w, goal, F.wRate, realDt);
  fc.w.x = THREE.MathUtils.clamp(fc.w.x, 0, 1);
  let vGoal = 0;
  if (cam.userTurn || !F.on) fc.yv = 0;
  else if (fc.w.x > 0.02 && !cam.lock && cam.occGoal === 0 && Math.abs(cam.occSwing) < 0.02) {
    const frozen = ft170 ? sep < 3.2 : sep < 2.2 * BEAST_SCALE || beast.state === 'skid' || beast.state === 'gore';
    if (!frozen) {
      const want = Math.atan2(hunter.pos.x - fp.x, hunter.pos.z - fp.z);
      const e = Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw));
      const ex = e - THREE.MathUtils.clamp(e, -F.cone, F.cone);
      fc.err = e;
      const idleK = THREE.MathUtils.smoothstep(cam.turnIdle, F.idle, F.idle + 1);
      const moving = hunter.state === 'move' && hunter.vel && hunter.vel.lengthSq() > 0.25;
      const nearK = 0.45 + 0.55 * THREE.MathUtils.smoothstep(sep, 2.2 * BEAST_SCALE, 6);
      vGoal = THREE.MathUtils.clamp(ex * F.rate, -F.maxRate, F.maxRate) * fc.w.x * idleK * nearK * (moving ? F.moveK : 1);
    }
  }
  if (cam.userTurn || !F.on) return;
  fc.yv += (vGoal - fc.yv) * (1 - Math.exp(-F.velEase * realDt));
  if (!Number.isFinite(fc.yv)) fc.yv = 0;
  cam.yaw += fc.yv * realDt;
}
export const CAM_OCCLUDE = {
  on: true,
  sightPad: 0.25, clearPad: 0.15, nearSkip: 0.9, beastPad: 0.1, beastSkip: 1.6,
  maxSwing: 0.45, lockSwing: 0.3, steps: 9, switchCost: 0.12, endPad: 0.4,
  delay: 0.2, clearHold: 0.45, idle: 0.5,
  swingRate: 3.0, swingMax: 1.1, returnRate: 1.4, returnMax: 0.55,
  minPull: 1.8, pullIn: 6, pullOut: 1.6, pullOutMax: 2.5, pullGap: 0.15,
  margin: 0.25,
};
const occNear = [];
const forgeLook = new THREE.Vector3(), forgeCamPos = new THREE.Vector3(), forgeCamPrev = new THREE.Vector3();
const forgeBladeA = new THREE.Vector3(), forgeBladeB = new THREE.Vector3();
function tick(realDt) {
  if (title.on) endTitle();
  clock += realDt * 1000;
  const now = clock;
  let dt = realDt;
  if (G.hitstop > 0) {
    G.hitstop -= realDt; dt = 0;
    if (G.hitstop <= 0 && G.release) { const r = G.release; G.release = null; releaseImpact(r); }
  } else if (G.hitRelease > 0 && !(G.slowmo > 0)) {
    G.hitRelease -= realDt;
    const S = IMPACT.stop, u = 1 - Math.max(0, G.hitRelease) / Math.max(1e-3, S.release);
    dt = realDt * (S.releaseScale + (1 - S.releaseScale) * u * u);
  } else if (G.slowmo > 0) {
    G.slowmo -= realDt;
    const K = KILL.slowmo, u = 1 - Math.max(0, G.slowmo) / Math.max(1e-3, K.len);
    const e = THREE.MathUtils.clamp((u - K.hold) / Math.max(1e-3, 1 - K.hold), 0, 1);
    dt = realDt * (K.scale + (1 - K.scale) * e * e * (3 - 2 * e));
  } else if (G.gatherSlow > 0) {
    G.gatherSlow -= realDt;
    const R = GATHER.rare, u = Math.max(0, G.gatherSlow) / Math.max(1e-3, R.slow);
    dt = realDt * (R.slowScale + (1 - R.slowScale) * (1 - Math.min(1, u * 3)));
  }
  if (beast && beast.root.visible) beast.p.Body.position.x = G.hitstop > 0 ? (Math.random() - 0.5) * 0.09 * (G.hitShake || 1) - (beast.jolt || 0) * 0.6 * JOLT.shove * beast.flinchDir + (beast.fl64 ? beast.fl64.ch.sx.x : 0) : 0;
  let rot = (keys.has('KeyQ') || keys.has('ArrowLeft') ? 1 : 0) - (keys.has('KeyE') || keys.has('ArrowRight') ? 1 : 0);
  const kt338 = set338 ? set338.keyTurn() : 1; rot *= kt338;
  keep299(S299, cam);
  cam.yaw += rot * 2.4 * realDt;
  if (rot) { cam.lock = false; cam.userTurn = true; cam.turnAcc += 2.4 * realDt; }
  if (!Number.isFinite(cam.turnAcc) || cam.turnAcc > 1e6) cam.turnAcc = 0;
  keep299(S299, cam);
  if (boat248) boat248.camFollow(cam, realDt);
  if (mount238) mount238.camFollow(cam, realDt);
  hold299(S299, cam);
  frame181(realDt);
  if (cam.lock) {
    const lp = LK181.p, close = hunter.pos.distanceTo(lp) < LK181.close || (LK181.kind === 'boar' && ['charging', 'skid', 'gore'].includes(beast.state));
    if (!close || cam.lockYaw === undefined) cam.lockYaw = Math.atan2(hunter.pos.x - lp.x, hunter.pos.z - lp.z) + 0.3;
    const d = Math.atan2(Math.sin(cam.lockYaw - cam.yaw), Math.cos(cam.lockYaw - cam.yaw));
    const maxTurn = 3.2 * realDt;
    cam.yaw += Math.max(-maxTurn, Math.min(maxTurn, d * (1 - Math.exp(-6 * realDt))));
    keep299(S299, cam);
  }
  updateFightCam(realDt);
  tellNudge185(realDt);
  if (oikaku260 && oikaku260.lens) oikaku260.lens(cam, realDt);
  if (trap264 && trap264.lens) trap264.lens(cam, realDt);
  if (hound269 && hound269.lens) hound269.lens(cam, realDt);
  if (oikaku260 && oikaku260.barView) oikaku260.barView(cam, realDt);
  hold299(S299, cam);
  if (keys.has('ArrowUp')) cam.pitch = Math.min(1.15, cam.pitch + realDt * kt338);
  if (keys.has('ArrowDown')) cam.pitch = Math.max(-0.12, cam.pitch - realDt * kt338);
  keep299(S299, cam);
  const move = new THREE.Vector2(
    (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0),
    (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0),
  ).add(touch.move);
  if (G.carcassAll && !G.pendingDrops?.length && !G.loot.some((l) => !l.picked && !l.landed)) { G.carcassAll = false; gatherAll(); }
  if (G.gatherHeld) {
    if (move.lengthSq() === 0 || !(G.autoTarget || G.gather || G.gatherQueue.length || G.carcassAll)) G.gatherHeld = false;
    else move.set(0, 0);
  }
  if (move.lengthSq() > 0 && (G.autoTarget || G.gatherQueue.length || G.carcassAll)) clearGatherQueue();
  const bodyCols = (beast.alive || (beast.state === 'dead' && beast.root.visible)) && beast.state !== 'charging' && beast.state !== 'skid' && beast.state !== 'gore' ? beast.bodyColliders() : [];
  if (G.autoTarget?.picked) { G.autoTarget = null; if (!G.gather) nextGather(); }
  if (!G.autoTarget && !G.gather && G.gatherQueue.length && !hunter.busy) nextGather();
  if (G.autoTarget && !G.gather) {
    const to = G.autoTarget.to.clone().sub(hunter.pos); to.y = 0;
    const dist = to.length();
    const byCorpse = beast.state === 'dead' && bodyCols.some((c) => Math.hypot(G.autoTarget.to.x - c.x, G.autoTarget.to.z - c.z) < c.r + 1.4);
    if (dist < (byCorpse ? GATHER.reachCorpse : GATHER.reach)) { if (!hunter.busy && !uiOpen && !G.forging) beginGather(G.autoTarget); }
    else {
      if (!hunter.busy && dt > 0 && !uiOpen && !G.forging) {
        if (dist < G.autoBest - 0.2) { G.autoBest = dist; G.autoStuck = 0; }
        else G.autoStuck += dt;
        if (G.autoStuck > 1.5 && dist < 3.5) beginGather(G.autoTarget);
        else if (G.autoStuck > 1.5) { G.autoStuck = 0; G.autoBest = dist; G.autoSide = -(G.autoSide || 1); }
      }
      if (G.autoTarget) {
        const near = world.colliders.filter((c) => Math.abs(c.x - hunter.pos.x) < c.r + 1.5 && Math.abs(c.z - hunter.pos.z) < c.r + 1.5);
        const h = autoSteer(to, near.concat(bodyCols));
        const dir = new THREE.Vector3(Math.sin(h), 0, Math.cos(h));
        const vy = cam.yaw + cam.occSwing;
        const f = new THREE.Vector3(-Math.sin(vy), 0, -Math.cos(vy)), r = new THREE.Vector3(Math.cos(vy), 0, -Math.sin(vy));
        move.set(dir.dot(r), dir.dot(f));
      }
    }
  }
  if (G.c81) carveWalk81(move, dt, bodyCols);
  const locked = uiOpen || G.forging || hunter.state === 'dead' || !!(field218 && field218.busy);
  const input = {
    move: locked ? (forgeWalkMove() || new THREE.Vector2()) : move,
    yaw: cam.yaw + cam.occSwing,
    sprint: keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.run,
    attack: !locked && (mouse.left || keys.has('KeyJ')),
    dodge: !locked && dodgeBuf > 0,
    dive: !locked && keys.has('KeyC'), rise: !locked && keys.has('Space'),
    jump: !locked && jumpBuf238 > 0, vert: !locked && !G.autoTarget && !G.c81 && !G.gather,
    lock5: !!cam.lock,
    rope: ROPE241.on && !locked && (keys.has('KeyT') || ropeHeld241), ropeGo: ROPE241.on && !locked && ropeBuf241 > 0, viewEl: -cam.pitch,
  };
  if (set338) set338.input(input, locked, touch.run);
  if (touch335.dive || touch335.rise) { input.dive = input.dive || (!locked && touch335.dive); input.rise = input.rise || (!locked && touch335.rise); }
  if (WEDGE299.on && dt > 0) turnKeys299(input.move, unwedge299(W299, dt, hunter.pos, input.move.x, input.move.y, input.yaw, input.vert && hunter.state === 'move' && !(hunter.v238 && hunter.v238.hold5) && !(mount238 && mount238.riding) && !(boat248 && boat248.aboard), world.colliders));
  if (bow275) bow275.input(input);
  dodgeBuf -= realDt;
  ropeBuf241 -= realDt;
  jumpBuf238 -= realDt;
  if (FELL91.on && G.killCam && G.killCam.t > FELL91.skipAfter && G.killCam.hold > G.killCam.t
    && (input.attack || input.dodge || (!G.autoTarget && !G.c81 && input.move.lengthSq() > 0.04))) G.killCam.hold = G.killCam.t;
  if (dt > 0) {
    const capsule = beast.bodyCapsule();
    const ctx = { sfx, colliders: world.colliders, bodies: capsule ? [] : bodyCols, capsule, capsuleOpt: capsule ? sepOpt(dt, capsule) : null, aimAt: (hunt170 && hunt170.aim()) || (beast.alive && beast.root.visible ? beast.pos : null),
      flow: !locked && !G.autoTarget && !G.c81 && !G.gather };
    const big345 = ctx.aimAt;
    if (critters) ctx.aimAt = critters.aimAt(hunter, ctx.aimAt, WEAPONS[hunter.weaponId].reach, aimK345());
    if (SET345.on) ctx.aimAt = aimPrey345(hunter, ctx.aimAt, WEAPONS[hunter.weaponId].reach, aim345, !!big345 && ctx.aimAt === big345);
    if (TREE295.on) ctx.plungeAt = hunter.v238 && (hunter.v238.air || TREE295.aloft || hunter.state === 'vert') ? prey295(ctx.aimAt) : null;
    if (set338 && set338.lockAim() && cam.lock && LK181.on) { ctx.aimAt = SET345.on ? lockAim345() : LK181.p; ctx.lock345 = SET345.on; }
    const prevState = hunter.state, st345 = hunter.st;
    if (boat248) boat248.step(dt, { move: input.move, sprint: input.sprint, locked });
    if (mount238) mount238.step(dt, { move: input.move, yaw: input.yaw, sprint: input.sprint, locked, callKey: keys.has('KeyB'), hop: FIX252.on && input.jump });
    if (FIX252.on && mount238 && mount238.riding && input.jump) jumpBuf238 = 0;
    const evs = hunter.update(dt, input, ctx);
    keep345(hunter, st345);
    if (mount238) mount238.after();
    if (boat248) boat248.after();
    if (TREE295.on) { if (reach295 === undefined) reach295 = createReach295({ hunter }); if (reach295) reach295.after(dt); }
    if (bow275) bow275.after(dt);
    if (night279) night279.after(dt);
    if (armor229) armor229.step(dt);
    if ((hunter.state === 'dodge' || hunter.state === 'tech') && prevState !== hunter.state) dodgeBuf = 0;
    if (hunter.v238 && hunter.v238.usedJump) { hunter.v238.usedJump = false; jumpBuf238 = 0; }
    if (hunter.state === 'vert' && prevState !== 'vert') dodgeBuf = 0;
    if (hunter.r241 && hunter.r241.usedGo) { hunter.r241.usedGo = false; ropeBuf241 = 0; jumpBuf238 = 0; dodgeBuf = 0; }
    if (rope241) rope241.step(dt, performance.now() / 1000, input.yaw, input.viewEl);
    reach240Frame(dt, input);
    teach243Frame(dt, input, locked);
    crag245Frame(dt, input, locked);
    tree327Frame(dt, locked);
    limb249Frame(dt, input, locked);
    fix252Frame(dt);
    let trailActive = false, trailStrength = 1, trailLook = null;
    for (const e of evs) {
      if (e.type.startsWith('gather')) { if (valley && valley.gatherEvent(e)) continue; if (G.c81 && G.c81.phase === 'carve') carveEvent81(e); else gatherEvent(e); continue; }
      if (e.type === 'hitCheck') { const t223 = traits223 ? traits223.pre(e) : false; resolveSwing(e.charge, e.reach, e); if (t223) traits223.post(e); }
      if (e.type === 'trail') { trailActive = e.active; trailStrength = e.strength; trailLook = e.look || null; }
      if (e.type === 'chargeFull') { particles.burst('spark', hunter.socket.getWorldPosition(tmpA), 12, { speed: 2, up: 2 }); cam.fovPunch = -2; }
      if (e.type === 'chargeStage') { particles.burst('spark', hunter.socket.getWorldPosition(tmpA), 5, { speed: 1.5, up: 1.5 }); cam.fovPunch = -1; }
      if (e.type === 'quick219') { const p = hunter.socket.getWorldPosition(tmpA); particles.burst('dust', p, 6, { speed: 1.6, up: 1.2 }); addFloat('返し', p.clone().setY(p.y + 0.9), ''); log('quick219 charge'); }
      if (e.type === 'slam') {
        hunter.bladePoints(tmpA, tmpB);
        tmpB.y = heightAt(tmpB.x, tmpB.z) + 0.1;
        particles.burst('dust', tmpB, 6 + Math.round(e.charge * 10), { speed: 2.5, up: 1.5 });
        particles.burst('chip', tmpB, 4, { speed: 2, up: 3 });
        shock.spawn(tmpB, 0.5 + e.charge * 0.5, 0xd8b68a);
        sfx.stomp(e.charge * 0.6);
        cam.trauma = Math.max(cam.trauma, 0.15 + e.charge * 0.15);
      }
      if (e.type === 'downLand') {
        const g = e.pos.clone(); g.y = heightAt(g.x, g.z) + 0.12;
        particles.burst('slump', g, 5, { speed: 1.5, up: 0.35, spread: 0.8, size: 0.7, dir: e.dir });
        particles.burst('dust', g, 10, { speed: 2.6, up: 1.1, spread: 0.9, dir: e.dir });
        particles.burst('clod', g, 5, { speed: 2.2, up: 2.2, spread: 0.6, dir: e.dir });
        particles.burst('grit', g, 6, { speed: 2.4, up: 1.6, spread: 0.7, dir: e.dir });
        cam.trauma = Math.max(cam.trauma, 0.3);
        sfx.bodyFall(0.45);
        sfx.hoofScrape();
        hunter.addGrime('auto', undefined, { region: 'land' });
      }
      if (e.type === 'downSlide') {
        const g = e.pos.clone(); g.y = heightAt(g.x, g.z) + 0.1;
        particles.burst('dust', g, 2, { speed: 1.2 * e.k + 0.4, up: 0.5, spread: 0.35, size: 0.6, dir: e.dir });
        if (Math.random() < 0.6) particles.burst('grit', g, 1, { speed: 1.5, up: 1.2, spread: 0.4, dir: e.dir });
        hunter.addGrime('auto', GRIME.slide * e.k, { region: 'slide' });
      }
      if (e.type === 'downKneel') {
        const g = e.pos.clone(); g.y = heightAt(g.x, g.z) + 0.08;
        particles.burst('dust', g, 4, { speed: 0.9, up: 0.4, spread: 0.4, size: 0.6 });
        sfx.step(0.12);
        hunter.addGrime('auto', GRIME.kneel, { region: 'knee' });
      }
      if (e.type.endsWith('241')) { ropeEvent241(e); continue; }
      if (e.type === 'stall247') { const t247 = swimText247(e.x, e.z, TC243.places ? TC243.places.list : null, EDGE362.on ? [EDGE362.swim] : null); toast238(t247[0], t247[1], 3600); log('rope247 swimmer stalled at ' + e.x.toFixed(1) + ', ' + e.z.toFixed(1)); continue; }
      if (e.type === 'dive330') { if (dive330) dive330.event(e); continue; }
      if ((e.type.endsWith('238') && e.type !== 'swim238') || e.type === 'wall239') { vertEvent238(e); continue; }
      if (e.type === 'release') { cam.trauma = Math.max(cam.trauma, 0.12 + e.charge * 0.2); particles.burst('dust', hunter.pos.clone().setY(hunter.pos.y + 0.1), 4 + Math.round(e.charge * 8), { speed: 1.6, up: 1 }); }
      if (e.type === 'swim238') swimEvent238(e);
    }
    gatherAfterUpdate(prevState);
    if (G.c81 && G.c81.phase === 'carve' && hunter.state !== 'gather') carveEnd81(hunter.gatherExit === 'done' ? 'done' : 'skip:' + hunter.state);
    if (trailActive) {
      hunter.bladePoints(tmpA, tmpB);
      const w = hunter.weapon, em = w?.baseGlow > 0 && w.edges[0]?.emissive;
      if (em) trail.edge.copy(em).multiplyScalar(0.7); else trail.edge.setRGB(0, 0, 0);
      trail.weaponId = hunter.weaponId;
      trail.push(tmpA, tmpB, trailStrength, dt, trailLook);
    }
    else {
      if (G.g72Trail && hunter.state === 'swing') gore72Flick();
      trail.fade(dt);
    }
    G.g72Trail = trailActive;
    gore72Drips();
    sfx.setListener(camera.position.x, camera.position.z, cam.yaw + cam.occSwing);
    if (G.shove102) shove102(dt);
    if (beast.root.visible) {
      beastCtx.sfx = sfx.at(beast.pos.x, beast.pos.z);
      beastCtx.colliders = world.colliders;
      const lb177 = LAYOUT.bounds, z177 = lb177.maxZ, far177 = !!(beast.home && beast.home.custom && beast.home.z > z177);
      if (far177) lb177.maxZ = ROAD177.boarMaxZ;
      if (CLIMB294.on) treed294Frame(dt);
      let bev;
      try { bev = beast.update(dt, hunter, beastCtx); } finally { lb177.maxZ = z177; }
      for (const e of bev) {
        if (e.type === 'hitPlayer') T294.hit = true;
        if (e.type === 'hitPlayer') {
          sfx.chargeStop();
          sfx.hurt();
          G.hitstop = 0.09;
          G.hitShake = 0;
          cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.8 : 0.5));
          $('vignette').style.opacity = 1;
          addFloat(hound269?.forestHitLabel274(e.dmg) ?? '-' + e.dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch');
          particles.burst('dust', hunter.pos.clone().setY(hunter.pos.y + 0.3), 10, { speed: 3, up: 2 });
          if (e.rush) {
            hunter.knock.multiplyScalar(RUSH.knockMul).addScaledVector(e.dir, RUSH.knockCarry);
            const g = hunter.pos.clone(); g.y = heightAt(g.x, g.z) + 0.15;
            particles.burst('dust', g, 8, { speed: 3.2, up: 1.2, spread: 1.2, size: 1.1, dir: e.dir });
            particles.burst('clod', g, 6, { speed: 3, up: 2.5, spread: 0.6, dir: e.dir });
            shock.spawn(g, 1.1, 0xb89a72);
            beastCtx.sfx.tackle();
          }
          if (e.scoop) {
            hunter.knock.multiplyScalar(RAGE.knockMul).addScaledVector(e.dir, RAGE.knockCarry);
            const g = hunter.pos.clone(); g.y = heightAt(g.x, g.z) + 0.15;
            particles.burst('dust', g, 6, { speed: 2.8, up: 1.2, spread: 1, size: 1, dir: e.dir });
            particles.burst('clod', g, 4, { speed: 2.6, up: 2.4, spread: 0.6, dir: e.dir });
            shock.spawn(g, 0.9, 0xb89a72);
            beastCtx.sfx.tackle();
          }
          log(`player hit ${e.dmg} hp=${hunter.hp}`);
        }
        if (e.type === 'rushStep') {
          const d = camera.position.distanceTo(e.pos);
          if (d < RUSH.shakeNear) cam.trauma = Math.max(cam.trauma, RUSH.stepShake * (1 - d / RUSH.shakeNear));
        }
        if (e.type === 'charge89Near') cam.trauma = Math.max(cam.trauma, CHARGE89.nearShake * e.k);
        if (e.type === 'rushCrash') {
          let hit = null, hd = Infinity;
          if (!e.wall) for (const c of world.colliders) { const d = Math.hypot(c.x - e.pos.x, c.z - e.pos.z) - c.r; if (d < hd) { hd = d; hit = c; } }
          const p = e.pos.clone(); if (!e.wall) p.y = heightAt(p.x, p.z) + 0.9 * BEAST_SCALE;
          const back = e.dir.clone().negate().setY(0.3);
          if (hit && hit.thin) {
            particles.burst('splinter', p, RUSH.crashSplinters, { speed: 3.5, up: 2.5, spread: 0.8, dir: back });
            if (TREE295.on && hit.tree295 && hit.tree295 === TREE295.at && jolt295(hunter)) { sfx.barkGrip295(1.6); sfx.scrape180(0.35); particles.burst('chip', tmpA.set(hunter.pos.x, hunter.pos.y + 1.4, hunter.pos.z), 6, { speed: 1.6, up: 0.4 }); log('tree295 the trunk struck under him'); }
            const crown = tmpA.set(hit.x, p.y + 4, hit.z);
            particles.burst('leaf', crown, RUSH.crashLeaves, { speed: 0.8, up: 0.2, spread: 2.5 });
            if (CHARGE89.on) {
              sfx.at(hit.x, hit.z).trunkThud89(CHARGE89.crashThud);
              const n = Math.ceil(CHARGE89.crashLeaves / 2);
              particles.burst('fallLeaf', crown.set(hit.x, p.y + 5.5, hit.z), n, { speed: 0.6, up: 0.1, spread: 3 });
              particles.burst('fallLeaf', crown.set(hit.x, p.y + 3.2, hit.z), n, { speed: 0.7, up: 0.3, spread: 2.4 });
            }
          } else {
            particles.burst('grit', p, RUSH.crashSplinters, { speed: 4, up: 2.5, spread: 0.8, dir: back });
            particles.burst('spark', p, 4, { speed: 3, up: 2 });
          }
          const g = e.pos.clone(); g.y = e.wall ? e.pos.y - 0.9 * BEAST_SCALE + 0.15 : heightAt(g.x, g.z) + 0.15;
          particles.burst('dust', g, RUSH.crashDust, { speed: 2.6, up: 1.2, spread: 1.2, size: 1.1 });
          shock.spawn(g, 1.3, 0xb89a72);
          if (CHARGE89.on) {
            const fb = tmpA.copy(e.pos).addScaledVector(e.dir, -1.4 * BEAST_SCALE);
            scars.spawn(fb, Math.atan2(e.dir.x, e.dir.z), 1.3, 0.5, RUSH.scarLife * 1.3);
            fb.y = heightAt(fb.x, fb.z) + 0.15;
            particles.burst('turf', fb, 6, { speed: 2.4, up: 2.4, spread: 0.9 });
            particles.burst('wake', fb, 3, { speed: 1.2, up: 0.4, spread: 1.2 });
          }
          log('charge crash ' + (e.wall ? 'cliff' : hit?.thin ? 'tree' : 'rock'));
        }
        if (e.type === 'roar') {
          cam.trauma = Math.max(cam.trauma, 0.35); $('boss').style.display = 'block';
          if (beast.old234 && !beast.temperNamed) { beast.temperNamed = true; banner(OLD234.name, '片方の牙が折れ、体じゅうに古傷がある　二度続けて突っこんでくる', 2.4); }
          if (beast.tempered && !beast.temperNamed) { beast.temperNamed = true; banner(TEMPER203.name, 'トゲが熾火のように灯っている　最初から怒り狂っている', 2.4); addFloat('怒り状態！', beast.pos.clone().setY(beast.pos.y + 2.6 * BEAST_SCALE), 'head'); }
          if (birds.flush(beast.pos.x, beast.pos.z, 24, 6, camera.position, camera.getWorldDirection(tmpB))) sfx.at(birds.last.x, birds.last.z).flutter();
        }
        if (e.type === 'rage') {
          cam.trauma = Math.min(1, Math.max(cam.trauma, RAGE.shake));
          cam.fovPunch = 3;
          dustRing(particles, shock, e.pos, { size: RAGE.ringSize, n: RAGE.ringDust });
          $('boss').style.display = 'block';
          if (birds.flush(beast.pos.x, beast.pos.z, 30, 9, camera.position, camera.getWorldDirection(tmpB))) sfx.at(birds.last.x, birds.last.z).flutter();
          addFloat('怒り状態！', beast.pos.clone().setY(beast.pos.y + 2.6 * BEAST_SCALE), 'head');
          log('beast rage');
        }
        if (e.type === 'flee') {
          cam.lock = false;
          G.track = null;
          if (birds.flush(beast.pos.x, beast.pos.z, 18, 5, camera.position, camera.getWorldDirection(tmpB))) sfx.at(birds.last.x, birds.last.z).flutter();
          log(`beast flees to (${e.refuge.x.toFixed(1)}, ${e.refuge.z.toFixed(1)}) hp=${beast.hp}`);
        }
        if (e.type === 'fleeWoods') {
          if (birds.flush(e.pos.x, e.pos.z, 10, 4)) sfx.at(birds.last.x, birds.last.z).flutter();
        }
        if (e.type === 'bay') log(`beast at bay (${e.why}) at (${e.pos.x.toFixed(1)}, ${e.pos.z.toFixed(1)})`);
        if (e.type === 'wild165' && e.state === 'returning' && e.from === 'engaged' && beast.alive && hunter.state !== 'dead') {
          addFloat((beast.old234 ? OLD234.name : beast.tempered ? TEMPER203.name : BEAST.name) + 'は引き返した', tmpA.copy(beast.pos).setY(beast.pos.y + 2.4 * BEAST_SCALE), '');
          if (!hudOwner223()) $('boss').style.display = 'none';
          log(`ux225 boar gave the chase up at (${beast.pos.x.toFixed(1)}, ${beast.pos.z.toFixed(1)}), ${beast.wildInfo().homeDist} m from home`);
        }
        if (e.type === 'rematch98') {
          if (e.n === 1) addFloat(e.kind === 'double' ? '二段突進！' : '溜めずらし！', beast.pos.clone().setY(beast.pos.y + 2.6 * BEAST_SCALE), 'head');
          if (e.kind === 'double') cam.trauma = Math.max(cam.trauma, 0.2);
          log('rematch98 ' + e.kind + ' #' + e.n);
        }
        if (e.type === 'stand') {
          cam.trauma = Math.max(cam.trauma, 0.25);
          beastCtx.sfx.roar(0.6, 1.25);
          log('beast last stand');
        }
        if (e.type === 'treeCrash') {
          const nose = beast.pos.clone().addScaledVector(beast.forwardVec(), 1.8 * BEAST_SCALE);
          let hit = null, hd = Infinity;
          for (const c of world.colliders) { const d = Math.hypot(c.x - nose.x, c.z - nose.z) - c.r; if (d < hd) { hd = d; hit = c; } }
          if (hit && hit.thin && hd < 1.5 && birds.flush(hit.x, hit.z, 0.5, 7)) sfx.at(birds.last.x, birds.last.z).flutter();
        }
        if (e.type === 'shake') cam.trauma = Math.min(1, cam.trauma + e.amount);
        if (e.type === 'dropLoot') dropLoot();
        if (e.type === 'beastKneel') {
          for (const leg of ['LegFL', 'LegFR']) particles.burst('dust', beast.legWorld(leg), Math.ceil(KILL.fall.kneelDust / 2), { speed: 1.2, up: 0.5, spread: 0.6 });
          beastCtx.sfx.hoofScrape();
        }
        if (e.type === 'beastFall') {
          const F = KILL.fall, p = e.pos.clone();
          p.y = heightAt(p.x, p.z) + 0.15;
          for (const s of [-1, 0, 1]) {
            const q = p.clone().addScaledVector(e.dir, s * 0.9 * BEAST_SCALE);
            particles.burst('slump', q, Math.round(F.dust / 3), { speed: F.dustSpeed, up: 0.35, spread: 1.4, size: F.dustSize, dir: e.dir.clone().multiplyScalar(s * 0.5) });
          }
          particles.burst('dust', p, F.kick, { speed: 3.2, up: 1.4, spread: 1.2, size: 0.8 });
          particles.burst('chip', p, F.clods, { speed: 2.4, up: 2.6, spread: 1 });
          shock.spawn(p, 1.4, 0xb89a72);
          cam.trauma = Math.min(1, cam.trauma + F.shake);
          beastCtx.sfx.bodyFall(1);
          if (FELL91.on) {
            particles.burst('leaf', p, FELL91.fallLeaves, { speed: 2.6, up: 2.4, spread: 1.3 });
            particles.burst('turf', p, FELL91.fallTurf, { speed: 2.2, up: 2.2, spread: 1.1 });
            beastCtx.sfx.fellGround(1);
            cam.fovPunch += FELL91.fallFov;
          }
          log('beast fell');
        }
        if (e.type === 'beastBreath') {
          const snout = beast.p.Head.getWorldPosition(tmpB).addScaledVector(beast.forwardVec(), 0.45 * BEAST_SCALE);
          snout.y = Math.max(snout.y - 0.1 * BEAST_SCALE, heightAt(snout.x, snout.z) + 0.15);
          particles.burst('breath', snout, KILL.fall.breath, { speed: 0.6, up: 0.15, spread: 0.2, size: 0.8 + 0.6 * e.k });
          beastCtx.sfx.deathBreath(e.k);
        }
        if (e.type === 'treeCrash' && G.huntActive && hunter.state !== 'dead') {
          G.huntCrash = Math.min(99, (G.huntCrash | 0) + 1);
          if (R98.hunt) R98.hunt.crashes = G.huntCrash;
          if (beast.tempered && G.huntCrash <= 2) addFloat(`熾芯が熾った ${G.huntCrash}/2`, beast.pos.clone().setY(beast.pos.y + 2.9 * BEAST_SCALE), 'item');
          log('tree crash #' + G.huntCrash);
        }
        if (e.type === 'treeCrash' && G.huntCrash === 1 && G.huntActive && hunter.state !== 'dead') {
          addFloat('牙が欠けた！', beast.pos.clone().setY(beast.pos.y + 2.4 * BEAST_SCALE), 'item');
          const fw = beast.forwardVec();
          particles.burst('chip', beast.pos.clone().addScaledVector(fw, 1.15 * BEAST_SCALE).add(tmpB.set(-fw.z, 0, fw.x).multiplyScalar(0.2 * BEAST_SCALE)).setY(beast.pos.y + 0.55 * BEAST_SCALE), 10, { speed: 3, up: 2 });
          log('tree crash');
        }
      }
    }
    sepAfterBeast(dt);
    if (hunt170) hunt170.update(dt);
    if (traits223) traits223.tick(dt);
    if (critters) critters.update(dt, hunter);
    if (desert283) desert283.update(dt);
    if (night279) night279.update(dt);
  if (bow275) bow275.update(dt);
    updateTracking(dt);
    if (spring302) spring302.update(dt);
  if (cook286) cook286.update(dt);
  if (bay335) bay335.update(dt);
  if (bay336) bay336.update(dt);
  if (prints344) prints344.frame(dt);
    G.fireT = (G.fireT || 0) - dt;
    if (G.fireT <= 0) {
      G.fireT = 0.25 + Math.random() * 0.5;
      const fp = world.flame.position, fd = Math.hypot(hunter.pos.x - fp.x, hunter.pos.z - fp.z);
      if (fd < 25) particles.burst('ember', tmpA.set(fp.x, fp.y + 0.6, fp.z), 1 + (Math.random() < 0.3 ? 2 : 0), { speed: 0.35, up: 1.8, spread: 0.25 });
    }
    particles.update(dt);
    stains.update(dt);
    bladeSpots.update(dt);
    bloodTrail.update(dt);
    scars.update(dt);
    birds.update(dt, camera.position, camera.getWorldDirection(tmpB));
    updateLoot(dt);
    updateForge(dt);
    if (G.awaitReturn && !G.loot.some((l) => !l.picked) && atHome299(hunter.pos.x, hunter.pos.z, LAYOUT.gateZ - 3)) G.awaitReturn = false;
    { let left235 = false; for (let i = 0; i < G.loot.length && !left235; i++) if (!G.loot[i].picked) left235 = true; tickFirstHunt235(G.kills, G.awaitReturn, left235, hunter.pos.x, hunter.pos.z, beast.pos.x, beast.pos.z, !beast.alive); }
    if (!G.huntActive && !G.awaitReturn && hunter.pos.z > LAYOUT.forestStartZ && forest299(hunter.pos.x) > 0.99 && !G.loot.some((l) => !l.picked)) startHunt();
    if (G.huntActive && !beast.alive && atHome299(hunter.pos.x, hunter.pos.z, LAYOUT.gateZ - 3)) G.huntActive = false;
    if (G.huntActive && beast.alive && !beast.noticed && beast.hp >= beast.maxHp && atHome299(hunter.pos.x, hunter.pos.z, LAYOUT.gateZ - 3)) { G.huntActive = false; beast.alive = false; beast.root.visible = false; R98.hunt = null; log('hunt170: boar passed by, outing over'); }
    if (atHome299(hunter.pos.x, hunter.pos.z, LAYOUT.gateZ - 3) && hunter.hp < hunter.maxHp && hunter.state === 'move') hunter.hp = Math.min(hunter.maxHp, hunter.hp + 30 * dt);
    if (hunter.state === 'dead') {
      G.deadTimer += dt;
      if (G.deadTimer > 0.3 && G.deadTimer - dt <= 0.3) banner('力尽きた', '', 2);
      if (G.deadTimer > 2.6) { G.deadTimer = 0; respawnAtCamp(); }
    }
  } else if (G.hitstop > 0) trail.fade(realDt * TRAIL_HITSTOP_AGE);
  trail.update();
  {
    const A = audioState;
    A.x = hunter.pos.x; A.z = hunter.pos.z;
    let mood = 'explore';
    if (G.huntActive && beast.root.visible && hunter.state !== 'dead') {
      if (!beast.alive || beast.state === 'dead') mood = 'kill';
      else if (beast.state === 'flee') { mood = 'track'; G.atStand = false; }
      else if (beast.state === 'bay') {
        const d = hunter.pos.distanceTo(beast.pos);
        G.atStand = d < FLEE.standR || (G.atStand && d < FLEE.standR + 4);
        mood = G.atStand ? 'tell' : 'track';
      }
      else if (beast.state === 'chargeTell' || beast.state === 'feint98' || beast.state === 'charging' || beast.state === 'rage') mood = 'tell';
      else if (beast.noticed) mood = 'combat';
    }
    A.mood = hunt170 ? hunt170.mood(mood) : mood;
    A.forging = !!G.forging;
    A.forgeHeat = G.forgeFx ? G.forgeFx.fire : 0;
    A.wx = wx.live.audio;
    A.open = SEA329.on ? 0.92 * seaSound329(realDt, camera.position.x, camera.position.z, cam.yaw + cam.occSwing, hunter.state === 'dead') : 0; if (dive330) dive330.sound(realDt);
    sfx.ambient(realDt, A);
  }
  hold299(S299, cam);
  const charge = hunter.state === 'charge' && !STEADY299.on ? hunter.charge : 0;
  const ride238 = boat248 && boat248.w > 1e-3 ? boat248.camAdd() : mount238 ? mount238.camAdd() : null;
  const lift238 = ride238 && Number.isFinite(ride238.lift) ? ride238.lift : 0;
  const vy247 = ROPE247.on && hunter.state === 'rope241' && realDt > 0 && Number.isFinite(RP241.py) ? (hunter.pos.y - RP241.py) / realDt : 0;
  RP241.py = hunter.pos.y;
  const lead247 = Number.isFinite(vy247) ? Math.max(-0.7, Math.min(0.7, vy247 * ROPE247.cam.lead)) : 0;
  cam.target.lerp(tmpA.copy(hunter.pos).setY(hunter.pos.y + 1.45 + lift238 + lead247 + (set338 ? set338.camH() : 0)), 1 - Math.exp(-10 * realDt));
  const sky223 = eagle222 && !titleBlend && !STEADY299.on ? eagle222.sky223.step(realDt) : 0;
  const FC = FIGHTCAM, fcw = fightCam.w.x;
  let pitchV = fcw > 0 ? Math.max(Math.min(cam.pitch, FC.floor), cam.pitch - FC.drop * fcw) : cam.pitch;
  const dw = STEADY299.on ? 0 : updateDown141(realDt);
  if (dw > 0) {
    const D1 = DOWNCAM141, d1 = down141;
    if (d1.fresh) { d1.fresh = false; d1.lift = Math.max(0, D1.pitch - cam.pitch); }
    if (!Number.isFinite(d1.lift)) d1.lift = 0;
    pitchV = Math.min(1.15, pitchV + (cam.pitch + d1.lift - pitchV) * dw);
    if (!Number.isFinite(pitchV)) pitchV = cam.pitch;
  }
  if (talk187.w > 1e-3) { pitchV += (TALK187.pitch - pitchV) * talk187.w; if (!Number.isFinite(pitchV)) pitchV = cam.pitch; }
  const pitch187 = pitchV;
  if (bank187.s.x > 1e-4) pitchV = Math.min(Math.max(pitchV, BANK187.maxPitch), pitchV + bank187.s.x);
  const lw216 = springCD(lift216.w, hunt182 && !titleBlend && !STEADY299.on ? hunt182.liftFrame() : 0, LIFT216M.rate, realDt);
  const l216 = Number.isFinite(lw216) ? Math.max(0, Math.min(1, lw216)) : 0;
  if (l216 > lift216.peak) lift216.peak = l216;
  if (l216 > 1e-3) { const p216 = pitchV + (LIFT216M.pitch - pitchV) * l216; if (Number.isFinite(p216)) pitchV = Math.max(pitchV, Math.min(1.15, p216)); }
  const w217 = CAM217.on && !STEADY299.on ? win217(realDt) : 0;
  if (w217 > 1e-3) { const p217 = pitchV + CAM217.pitch * w217; if (Number.isFinite(p217)) pitchV = Math.max(pitchV, Math.min(1.15, p217)); }
  if (sky223 > 1e-3) pitchV = eagle222.sky223.pitch(pitchV);
  const vc238 = VERT238.on ? vertCam238(hunter, realDt) : 0;
  if (vc238 > 1e-3) {
    pitchV = Math.min(1.15, pitchV + VERT238.cam.pitch * vc238);
    const K = hunter.v238.cl;
    if (K.yawT < VERT238.cam.yawFor && cam.turnIdle > 0.8 && !cam.lock) { let d = hunter.facing + Math.PI - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const ny = cam.yaw + d * (1 - Math.exp(-VERT238.cam.yawRate * realDt)) * vc238; if (Number.isFinite(ny)) cam.yaw = ny; }
  }
  const rc241 = ROPE241.on ? ropeCam241(hunter, realDt) : 0;
  if (rc241 > 1e-3) {
    const R = hunter.r241;
    pitchV = Math.min(1.15, pitchV + ROPE241.cam.pitch * rc241);
    if ((R.a.kind === 'rappel' || (R.phase === 'travel' && R.travelT < 1.2)) && (R.phase === 'taut' || R.phase === 'travel' || R.phase === 'rappel') && cam.turnIdle > 0.8 && !cam.lock) {
      let d = hunter.facing + Math.PI - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      const ny = cam.yaw + d * (1 - Math.exp(-VERT238.cam.yawRate * realDt)) * rc241;
      if (Number.isFinite(ny)) cam.yaw = ny;
    }
  }
  if (ROPE247.on && hunter.r241) {
    const R = hunter.r241, on247 = hunter.state === 'rope241' && R.a.kind !== 'rappel' && R.phase !== 'windup';
    RP241.pw += ((on247 ? 1 : 0) - RP241.pw) * (1 - Math.exp(-(on247 ? 4 : 2) * realDt));
    if (!Number.isFinite(RP241.pw)) RP241.pw = 0;
    if (RP241.pw > 1e-3 && pitchV < ROPE247.cam.pitch) { const p247 = pitchV + (ROPE247.cam.pitch - pitchV) * RP241.pw; if (Number.isFinite(p247)) pitchV = p247; }
  }
  if (ride238 && ride238.pitch > 0 && Number.isFinite(ride238.pitch)) pitchV = Math.min(1.15, pitchV + ride238.pitch);
  const vw245 = STEADY299.on ? 0 : CR245.V.w;
  if (vw245 > 1e-3) {
    const p245 = pitchV + (CRAG245.view.pitch - pitchV) * vw245;
    if (Number.isFinite(p245)) pitchV = Math.min(1.15, p245);
    if (CR245.V.steer && !cam.lock) {
      const k245 = 1 - Math.exp(-CRAG245.view.yawRate * realDt);
      let d = viewYaw245(hunter.pos.x, hunter.pos.z) - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      const ny = cam.yaw + d * k245, np = cam.pitch + (CRAG245.view.rest - cam.pitch) * k245;
      if (Number.isFinite(ny)) cam.yaw = ny;
      if (Number.isFinite(np)) cam.pitch = np;
    }
  }
  if (STEADY299.on) { hold299(S299, cam); pitchV = cam.pitch; }
  const cp = Math.cos(pitchV);
  const F7 = FRAME117, f7 = frame117;
  const ft185 = hunt170 ? hunt170.camTarget() : null, fb185 = ft185 || beast.pos;
  {
    let dGoal = 0, rgGoal = 0;
    if (fcw > 0.001 && beast) {
      const bx = fb185.x - hunter.pos.x, bz = fb185.z - hunter.pos.z, bd = Math.hypot(bx, bz) || 1;
      const vy0 = cam.yaw + cam.occSwing;
      const ahead = -(bx * Math.sin(vy0) + bz * Math.cos(vy0)) / bd;
      const fAlive = ft185 ? true : beast.alive;
      if (F7.on) {
        rgGoal = fcw * THREE.MathUtils.smoothstep(bd, F7.rangeNear, F7.rangeFar) * THREE.MathUtils.smoothstep(ahead, 0.3, 0.7);
        if (!f7.otsOn && fAlive && bd < F7.otsIn && ahead > F7.otsAheadIn) f7.otsOn = true;
        else if (f7.otsOn && (!fAlive || bd > F7.otsOut || ahead < F7.otsAheadOut)) f7.otsOn = false;
      } else f7.otsOn = false;
      const st = ft185 ? '' : beast.state;
      const charging = st === 'chargeTell' || st === 'charging' || st === 'feint98' || st === 'skid';
      const fd = Math.max(FC.minDist, cam.dist * FC.distK) +
        FC.closeAdd * (1 - THREE.MathUtils.smoothstep(bd, 2.0 * BEAST_SCALE, 5.5)) +
        FC.chargeAdd * (charging ? THREE.MathUtils.smoothstep(bd, 4, 9) : 0) +
        FC.sideAdd * (1 - THREE.MathUtils.smoothstep(bd, 8, 14)) * (1 - THREE.MathUtils.smoothstep(ahead, 0.3, 0.8));
      dGoal = (Math.min(fd, 10.5) - cam.dist) * fcw;
      springCD(fightCam.lk, fcw * THREE.MathUtils.smoothstep(ahead, 0.1, 0.5) * THREE.MathUtils.smoothstep(bd, 2, 4) * Math.min(1, 8 / bd), FC.lookRate, realDt);
    } else { springCD(fightCam.lk, 0, FC.lookRate, realDt); f7.otsOn = false; }
    springCD(f7.rg, rgGoal, F7.rangeRate, realDt);
    springCD(f7.ots, f7.otsOn ? 1 : 0, F7.otsRate, realDt);
    f7.rg.x = THREE.MathUtils.clamp(f7.rg.x, 0, 1); f7.ots.x = THREE.MathUtils.clamp(f7.ots.x, 0, 1);
    springCD(fightCam.d, dGoal + F7.rangeDist * f7.rg.x, FC.distRate, realDt);
  }
  const f7rg = f7.rg.x;
  let want = Math.max(0.9, cam.dist + fightCam.d.x - charge * (F7.on ? F7.chargeIn : 0.9));
  if (vc238 > 1e-3) want += VERT238.cam.back * vc238;
  if (vc238 > 1e-3 && VERT238.cam.dist < 1) { const w239 = want * (1 - (1 - VERT238.cam.dist) * vc238); if (Number.isFinite(w239)) want = Math.max(0.9, w239); }
  if (rc241 > 1e-3) { const b241 = Math.max(ROPE241.cam.backMin, Math.min(ROPE241.cam.backMax, hunter.r241.camLen * ROPE241.cam.back)) * rc241; if (Number.isFinite(b241)) want += b241; }
  if (vw245 > 1e-3) want += CRAG245.view.back * vw245;
  if (talk187.w > 1e-3) { want += (TALK187.dist - want) * talk187.w; if (!Number.isFinite(want)) want = Math.max(0.9, cam.dist); }
  { const v268 = trap264 && trap264.view268; if (v268 && v268.w > 1e-3 && want > v268.dist) { const w268 = want + (v268.dist - want) * v268.w; if (Number.isFinite(w268)) want = Math.max(0.9, w268); } }
  if (l216 > 1e-3 && want > LIFT216M.dist) { const w216 = want + (LIFT216M.dist - want) * l216; if (Number.isFinite(w216)) want = Math.max(0.9, w216); }
  if (sky223 > 1e-3) want = eagle222.sky223.want(want);
  if (SWIM238.on) {
    const cw = SWFX238.camW + ((hunter.state === 'swim' ? 1 : 0) - SWFX238.camW) * (1 - Math.exp(-SWIM238.cam.rate * realDt));
    SWFX238.camW = Number.isFinite(cw) ? Math.max(0, Math.min(1, cw)) : 0;
    if (SWFX238.camW > 1e-3) want = Math.max(0.9, want * (1 - (1 - SWIM238.cam.dist) * SWFX238.camW));
  }
  if (ride238 && ride238.dist > 0 && Number.isFinite(ride238.dist)) want += ride238.dist;
  if (STEADY299.on) want = Math.max(0.9, cam.dist);
  if (bow275 && bow275.camW > 1e-3) { const w275 = want + (Math.min(want, 2.6) - want) * bow275.camW; if (Number.isFinite(w275)) want = Math.max(0.9, w275); }
  const vy = updateOccludeSwing(realDt, want * cp, Math.tan(pitchV));
  const sx = Math.cos(vy), sz = -Math.sin(vy);
  let shoulderW = 0;
  const fr181 = LK181.on || LK181.talk, sp181 = fr181 ? LK181.p : fb185;
  if (fr181 || ft185 || (beast.alive && beast.root.visible)) {
    const bx = sp181.x - hunter.pos.x, bz = sp181.z - hunter.pos.z, bd = Math.hypot(bx, bz) || 1;
    const ahead = -(bx * Math.sin(vy) + bz * Math.cos(vy)) / bd;
    const lateral = (bx * sx + bz * sz) / bd;
    shoulderW = fr181 ? 1 : STEADY299.on ? 0 : (1 - THREE.MathUtils.smoothstep(bd, SHOULDER_NEAR, SHOULDER_NEAR + 2)) * THREE.MathUtils.smoothstep(ahead, 0.25, 0.55);
    if (STEADY299.on) cam.side = 1;
    else if (Math.abs(lateral) > (f7.ots.x > 0.1 ? F7.otsSwitch : SHOULDER_SWITCH) && bd > (fr181 ? LK181.close : 2.2 * BEAST_SCALE)) {
      const to = Math.sign(lateral);
      if (!QA119.on || !cam.side) cam.side = to;
      else if (to !== cam.side) {
        if (qa119.sideT >= QA119.sideHold && hunter.state !== 'dodge') { cam.side = to; qa119.sideT = 0; qa119.swaps++; }
        else qa119.held++;
      }
    }
  }
  qa119.sideT = Math.min(99, (Number.isFinite(qa119.sideT) ? qa119.sideT : 99) + realDt);
  cam.side = cam.side || 1;
  if (set338 && set338.shoulder()) cam.side = set338.shoulder();
  const nearK = THREE.MathUtils.clamp(((cam.occ ?? cam.dist) - 0.7) / 2.5, 0, 1);
  if (bow275 && bow275.camW > 0.05) cam.side = 1;
  const sWant = (Math.max(SHOULDER_OFF * shoulderW, set338 ? set338.shoulderOff() : 0) + F7.otsAdd * f7.ots.x) * nearK;
  let sGoal = sWant > 0.01 ? cam.side * Math.min(sWant, Math.max(0, Math.min(occlusionDistance(cam.target, sx * cam.side, sz * cam.side, sWant), valley ? valley.camClear(cam.target, sx * cam.side, sz * cam.side, sWant, 0) : 1e9) - 0.05)) : 0;
  if (insideCollider(cam.target.x + sx * sGoal, cam.target.z + sz * sGoal)) sGoal = 0;
  const sNow = cam.shoulder || 0;
  let sNext = sNow + (sGoal - sNow) * (1 - Math.exp(-(Math.abs(sGoal) < Math.abs(sNow) - 0.01 ? 10 : SHOULDER_EASE) * realDt));
  if (QA119.on && (sGoal * sNow < 0 || qa119.sideT < QA119.sideSettle)) { const lim = QA119.sideMax * realDt; sNext = sNow + Math.max(-lim, Math.min(lim, sNext - sNow)); }
  cam.shoulder = Number.isFinite(sNext) ? sNext : 0;
  const pivot = camPivot.set(cam.target.x + sx * cam.shoulder, cam.target.y, cam.target.z + sz * cam.shoulder);
  if (vc238 > 1e-3 && MOVE239.on) { const K = hunter.v238.cl, o239 = MOVE239.cam.off * vc238; if (Number.isFinite(K.nx + K.nz + o239)) { pivot.x += K.nx * o239; pivot.z += K.nz * o239; } }
  if (rc241 > 1e-3 && hunter.r241.camFace > 1e-3) { const R = hunter.r241, o241 = ROPE241.cam.off * R.camFace * (R.a.kind === 'rappel' ? 1 : -1); if (Number.isFinite(R.dx + R.dz + o241)) { pivot.x += R.dx * o241; pivot.z += R.dz * o241; } }
  const vdx = Math.sin(vy), vdz = Math.cos(vy);
  let blocked = Math.min(occlusionDistance(pivot, vdx, vdz, want * cp, Math.tan(pitchV)), valley ? valley.camClear(pivot, vdx, vdz, want * cp, Math.tan(pitchV)) : 1e9) / cp;
  {
    const in7 = SIGHT299.on && !(valley && pivot.z > FIX181.gorgeIn) && !G.forging;
    if (in7) { sight299(sightH302, pivot.x, pivot.y, pivot.z, vdx, vdz, want * cp, Math.tan(pitchV), G299, Math.tan(Math.min(1.3, Math.atan2(Math.sin(pitchV) * want + 0.1, cp * want) + STEADY299.tilt + SIGHT299.steep)), hunter.state === 'ride238' ? SIGHT299.ride : SIGHT299.min); G299.by = G299.s < want * cp - 0.01 && G299.s / cp + 0.2 < blocked; if (G299.by) { blocked = G299.s / cp + 0.2; SIGHT299.n.near++; } } else G299.by = false;
    G299.up += ((in7 ? G299.lift : 0) - G299.up) * (1 - Math.exp(-SIGHT299.rate * realDt));
    if (!Number.isFinite(G299.up)) G299.up = 0;
  }
  bankLift187(pivot, vdx, vdz, want, pitch187, blocked, realDt);
  const soft = updateOccludeSoft(realDt, pivot, vdx, vdz, want, cp);
  const stagD235 = stagBlock235(pivot, vdx, vdz, want, cp, Math.tan(pitchV), vy, realDt);
  let desired = Math.max(0.7, Math.min(want, blocked - 0.2, soft, stagD235));
  if (GROUND195M.on) desired = sideRoom195(pivot, vdx, vdz, desired, cp);
  const q9 = QA119.on && CAM_OCCLUDE.on, qs = qa119.occ;
  let outFast = false;
  if (cam.occ !== undefined && desired > cam.occ && crossesTrunk(pivot, vdx, vdz, cam.occ * cp, desired * cp)) {
    const O = CAM_OCCLUDE;
    const tIn = O.on ? trunkEntry(pivot, vdx, vdz, cam.occ * cp, desired * cp, O.sightPad) : -1;
    if (tIn !== null && tIn >= O.minPull * cp) desired = cam.occ;
    else if (tIn !== null) { if (q9) outFast = true; else cam.occ = desired; }
  }
  if (cam.occ === undefined) { cam.occ = desired; qs.v = 0; }
  else if (q9 && (desired < cam.occ || outFast)) {
    const max299 = G299.by ? SIGHT299.pull : QA119.pullMax;
    const from = cam.occ, lim = max299 * realDt;
    if (!(qs.v * (desired - from) >= 0)) qs.v = 0;
    qs.x = from;
    let to = springCD(qs, desired, QA119.pullW, realDt);
    if (Math.abs(to - from) > lim) { to = from + Math.sign(to - from) * lim; qs.v = Math.sign(to - from) * max299; }
    if (!Number.isFinite(to)) { to = desired; qs.v = 0; }
    if (Math.abs(desired - from) > 0.5 && !qs.live) { qs.live = true; qa119.pulls++; }
    cam.occ = to;
  }
  else {
    qs.v = 0; qs.live = false;
    if (desired < cam.occ) cam.occ += (desired - cam.occ) * (1 - Math.exp(-CAM_FOLIAGE.pull.inRate * realDt));
    else cam.occ += Math.min((desired - cam.occ) * (1 - Math.exp(-CAM_FOLIAGE.pull.outRate * realDt)), CAM_FOLIAGE.pull.outMax * realDt);
  }
  const hard174 = valley ? valley.CAM174.hardLen / cp : 1e9;
  if (hard174 < cam.occ) { cam.occ = Math.max(0.3, hard174); qs.v = 0; }
  if (!q9 && cam.occ > desired && insideCollider(pivot.x + vdx * cp * cam.occ, pivot.z + vdz * cp * cam.occ)) cam.occ = desired;
  const dist = cam.occ;
  { const D = cam213.dbg; D.want = want; D.blocked = blocked; D.soft = soft; D.desired = desired; D.hard = hard174; D.occ = dist; D.swing = cam.occSwing; D.goal = cam.occGoal; D.center = occState.center; D.pitch = pitchV; }
  { const pr = Math.hypot(cp * desired, Math.sin(pitchV) * desired + 0.3 + cam.target.y - hunter.pos.y - CAM204.rock.headY); cam213.pred = Number.isFinite(pr) ? pr : 9; }
  const lift = Math.max(0, Math.min(Math.max(0, want - dist) * 0.12,
    cp * dist * Math.tan(Math.max(pitchV, 0.5)) - Math.sin(pitchV) * dist - 0.1));
  camera.position.set(
    pivot.x + vdx * cp * dist,
    cam.target.y + Math.sin(pitchV) * dist + 0.3 + lift,
    pivot.z + vdz * cp * dist,
  );
  if (CAM213.on) crane213(pivot, vdx, vdz, realDt);
  else if (CAM204.on) { const up204 = lensLift204(pivot, vdx, vdz, cp * dist, realDt); if (up204 > 1e-4) camera.position.y += up204; }
  stagLift235(cp * dist, realDt);
  rockLift235Cam(realDt);
  if (CAM209.on) pin209(realDt, LK181.on ? LK181.p : fb185, fcw);
  let killW = 0;
  const kc = G.killCam;
  if (kc) {
    const K = KILL.cam;
    kc.t += realDt;
    if (Math.abs(Math.atan2(Math.sin(cam.yaw - kc.yaw), Math.cos(cam.yaw - kc.yaw))) > 1e-4) kc.hold = Math.min(kc.hold, kc.t);
    kc.yaw = cam.yaw;
    const ease = Math.min(1, kc.t / Math.max(1e-3, K.rise));
    killW = ease * ease * (3 - 2 * ease) * (kc.t < kc.hold ? 1 : Math.exp(-K.ret * (kc.t - kc.hold)));
    if (!beast.root.visible || (kc.t > kc.hold && killW < 0.002)) { G.killCam = null; killW = 0; }
    else {
      const yf = vy + kc.side * K.orbit;
      const free = !insideCollider(pivot.x + Math.sin(yf) * cp * dist, pivot.z + Math.cos(yf) * cp * dist) &&
        occlusionDistance(pivot, Math.sin(yf), Math.cos(yf), dist * cp) >= dist * cp - 0.05;
      kc.o ??= free ? 1 : 0;
      kc.o += ((free ? 1 : 0) - kc.o) * (1 - Math.exp(-6 * realDt));
      const yo = vy + kc.side * K.orbit * killW * kc.o;
      const nx = pivot.x + Math.sin(yo) * cp * dist, nz = pivot.z + Math.cos(yo) * cp * dist;
      if (!insideCollider(nx, nz)) { camera.position.x = nx; camera.position.z = nz; }
      tmpA.set(beast.pos.x, beast.pos.y + 0.7 * BEAST_SCALE, beast.pos.z).sub(camera.position);
      const dl = tmpA.length(), step = Math.min(K.pull * killW, dl * 0.2);
      if (dl > 1 && !insideCollider(camera.position.x + tmpA.x * step / dl, camera.position.z + tmpA.z * step / dl)) camera.position.addScaledVector(tmpA, step / dl);
    }
  }
  const fernFloor = 0.65 * THREE.MathUtils.smoothstep(camera.position.z, LAYOUT.forestStartZ - 4, LAYOUT.forestStartZ);
  camera.position.y = Math.max(heightAt(camera.position.x, camera.position.z) + 0.5 + fernFloor, camera.position.y) + G299.up;
  if (cam.lock || LK181.talk) {
    cam.lookK = (cam.lookK || 0) + (1 - (cam.lookK || 0)) * (1 - Math.exp(-6 * realDt));
  } else cam.lookK = (cam.lookK || 0) * Math.exp(-6 * realDt);
  if (!fr181 && cam.lookK < 0.01) LK181.last = false;
  tmpB.set(pivot.x + sx * cam.shoulder * SHOULDER_LEAN, cam.target.y + 0.2, pivot.z + sz * cam.shoulder * SHOULDER_LEAN);
  if (dw > 0) tmpB.y -= (1.65 - DOWNCAM141.aimY) * dw * Math.max(0, Math.min(1, (dist - DOWNCAM141.aimNear) / Math.max(0.1, DOWNCAM141.aimFar - DOWNCAM141.aimNear)));
  const lookF = (LK181.talk ? FIX181.talk.look : 0.33) * cam.lookK + (FIGHTCAM.look * Math.max(0, fightCam.lk.x) + F7.rangeLook * f7rg) * (1 - cam.lookK);
  if (lookF > 0.001 && beast) tmpB.lerp(LK181.last ? tmpA.set(LK181.p.x, LK181.p.y + LK181.h, LK181.p.z) : ft185 ? tmpA.set(ft185.x, ft185.y + 1.0, ft185.z) : tmpA.set(beast.pos.x, beast.pos.y + 1.1 * BEAST_SCALE, beast.pos.z), lookF);
  if (killW > 0) tmpB.lerp(tmpA.set(beast.pos.x, beast.pos.y + 0.6 * BEAST_SCALE, beast.pos.z), (FELL91.on ? FELL91.look : KILL.cam.look) * killW);
  { const v268 = trap264 && !STEADY299.on && trap264.view268; if (v268 && v268.w > 1e-3 && Number.isFinite(v268.bx + v268.by + v268.bz)) tmpB.lerp(tmpA.set(v268.bx, v268.by, v268.bz), v268.look * v268.w); }
  {
    let need = 0;
    const cpos = camera.position, lh = Math.hypot(tmpB.x - cpos.x, tmpB.z - cpos.z);
    const gw = Math.max(fcw, charge > 0 ? 1 : 0) * (1 - killW);
    if (F7.on && gw > 0.001 && lh > 0.3) {
      const tanH = Math.tan(THREE.MathUtils.degToRad(0.5 * ((set338 ? set338.fov() : 55) - charge * F7.chargeFov - FIGHTCAM.fov * fcw - F7.rangeFov * f7rg)));
      const lp = Math.atan2(tmpB.y - cpos.y, lh), fh = Math.max(0.3, Math.hypot(hunter.pos.x - cpos.x, hunter.pos.z - cpos.z));
      const foot = Math.atan2(hunter.pos.y + 0.03 - cpos.y, fh), top = Math.atan2(hunter.pos.y + 2.05 - cpos.y, fh);
      need = Math.max(0, (lp - foot) - Math.atan(-F7.footNdc * tanH));
      let room = Math.atan(F7.headNdc * tanH) - (top - lp);
      if (fcw > 0.001 && beast && (ft185 || (beast.alive && beast.root.visible))) {
        const bh = Math.max(0.3, Math.hypot(fb185.x - cpos.x, fb185.z - cpos.z));
        room = Math.min(room, Math.atan(F7.headNdc * tanH) - (Math.atan2(fb185.y + (ft185 ? 1.6 : 1.35 * BEAST_SCALE) - cpos.y, bh) - lp));
      }
      need = Math.min(need, Math.max(0, room)) * gw;
    }
    f7.need = need;
    springCD(f7.aim, Number.isFinite(need) ? need : 0, F7.guardRate, realDt);
    if (f7.aim.x > 1e-4 && lh > 0.3) {
      const lp = Math.atan2(tmpB.y - cpos.y, lh) - Math.min(f7.aim.x, 0.6);
      const y = cpos.y + lh * Math.tan(lp);
      if (Number.isFinite(y)) tmpB.y = y;
    }
  }
  talkAim187(tmpB);
  if (CAM217.on) aim217(tmpB, w217, realDt);
  if (sky223 > 1e-3) eagle222.sky223.aim(tmpB);
  const im = cam.impact, yIm299 = Math.atan2(camera.position.x - tmpB.x, camera.position.z - tmpB.z);
  if (im && im.k > 0.002) {
    im.t += realDt;
    if (G.hitstop <= 0) im.k *= Math.exp(-SLASH.cam.ret * realDt);
    const e = im.k * Math.min(1, im.t / Math.max(1e-3, SLASH.cam.rise));
    tmpA.copy(im.at).sub(camera.position);
    const dl = tmpA.length();
    if (dl > 0.5) camera.position.addScaledVector(tmpA, Math.min(im.push * e, dl * 0.25) / dl);
    camera.position.addScaledVector(im.dir, im.kick * e);
    tmpB.addScaledVector(im.dir, im.kick * e * 0.6);
    camera.position.y = Math.max(camera.position.y - (im.drop || 0) * e, heightAt(camera.position.x, camera.position.z) + 0.5);
  }
  const kick299 = Math.atan2(camera.position.x - tmpB.x, camera.position.z - tmpB.z) - yIm299;
  keepLensOffBeasts185(camera.position);
  if (CAM_OCCLUDE.on) {
    if (QA119.on) lensSlide119(camera.position, realDt);
    else qa119.slide.c = null;
    keepLensOutside(camera.position, CAM_OCCLUDE.margin);
  }
  lensGuard236(realDt);
  lens240(realDt);
  if (SWIM238.on) {
    const q = waterAt238(camera.position.x, camera.position.z), top = q.surface + SWIM238.cam.over;
    if (DIVE330.on && (hunter.state === 'swim' || LIVE330.lens)) { if (hunter.state !== 'swim') { LIVE330.lens = false; LIVE330.shift = 0; } camera.position.y = diveLens330(camera.position.y, q.depth > 0.02 ? q.surface : -1e4, q.depth > 0.02 ? (inSea329(camera.position.x, camera.position.z) ? TIDE329.level : q.surface) : -1e4, q.depth, realDt); }
    else if (q.depth > 0.02 && Number.isFinite(top) && camera.position.y < top) { camera.position.y = top; SWFX238.lifts++; }
  }
  if (STEADY299.on) {
    const w299 = (1 - (cam.lookK || 0)) * (1 - killW);
    if (CAM343M.on) boom343(pivot, vdx, vdz, pitchV, want, dw > 0 || hunter.state === 'swim' || LIVE330.lens || hunter.state === 'dead' ? 0 : w299, realDt); else boom343S.k = 0;
    level299(camera.position.x, camera.position.z, tmpB, vy + (Number.isFinite(kick299) ? kick299 : 0), w299);
    tilt299(camera.position.x, camera.position.y, camera.position.z, tmpB, Math.atan2(Math.sin(pitchV) * want + 0.1, cp * want), w299, T299, realDt, boom343S.k);
  }
  const forgeW = updateForgeFx(realDt);
  cta113Frame(realDt);
  if (forgeW > 0) {
    const S = FORGE_SCENE.cam, fx = G.forgeFx, A = FST.anvil, H = hunter.pos;
    const ay = heightAt(A.x, A.z) + 0.9;
    const look = forgeLook.set(A.x + (H.x - A.x) * S.lookK, ay + (H.y + 1.2 - ay) * S.lookK, A.z + (H.z - A.z) * S.lookK);
    const shot = forgeCamPos.copy(fx.shot);
    const f = G.forging, rv = f ? (f.revealed ? 1 : 0) : 1;
    if (fx.f113) {
      const b = f && f.blade, pres = !!(b && f.f113 && f.t >= f.T.present);
      if (pres && Number.isFinite(b.userData.dx113)) {
        const P = FORGE113, bp = b.position, U = b.userData;
        const px = U.from113.x + U.dx113 * P.camDist, pz = U.from113.z + U.dz113 * P.camDist;
        if (Number.isFinite(px + pz + bp.y)) {
          fx.pv.set(px, Math.max(bp.y + P.camUp, heightAt(px, pz) + 0.5), pz);
          fx.pl.copy(bp);
        }
      }
      fx.pw = (fx.pw || 0) + ((pres ? 1 : 0) - (fx.pw || 0)) * (1 - Math.exp(-(pres ? 3.2 : 4.5) * realDt));
      if (rv > 0) look.lerp(tmpA.set(H.x, H.y + 1.3, H.z), 0.5);
      if (b && b.userData.from113) fx.po.copy(b.userData.from113);
      if (fx.pw > 1e-3) {
        const o = fx.po, w = fx.pw;
        const a0 = Math.atan2(shot.x - o.x, shot.z - o.z), r0 = Math.hypot(shot.x - o.x, shot.z - o.z);
        const a1 = Math.atan2(fx.pv.x - o.x, fx.pv.z - o.z), r1 = Math.hypot(fx.pv.x - o.x, fx.pv.z - o.z);
        let da = a1 - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
        const a = a0 + da * w, r = r0 + (r1 - r0) * w, y = shot.y + (fx.pv.y - shot.y) * w + FORGE113.crane * Math.sin(Math.PI * w);
        if (Number.isFinite(a + r + y)) shot.set(o.x + Math.sin(a) * r, y, o.z + Math.cos(a) * r);
        look.lerp(fx.pl, w);
      }
    } else if (rv > 0) {
      hunter.bladePoints(forgeBladeA, forgeBladeB);
      const blade = forgeBladeA.lerp(forgeBladeB, 0.5);
      look.lerp(blade.lerp(tmpA.set(H.x, H.y + 1.25, H.z), 0.5), 0.75);
      const dl = shot.distanceTo(look);
      if (dl > S.push + 1) shot.addScaledVector(tmpA.copy(look).sub(shot).normalize(), S.push);
    }
    fx.dolly = (fx.dolly ?? 0) + (rv - (fx.dolly ?? 0)) * (1 - Math.exp(-5 * realDt));
    if (fx.f113) forgeCamPrev.copy(shot);
    else forgeCamPrev.lerpVectors(fx.shot, shot, fx.dolly);
    fx.lookS = fx.lookS ? fx.lookS.lerp(look, 1 - Math.exp(-6 * realDt)) : look.clone();
    camera.position.lerp(forgeCamPrev, forgeW);
    tmpB.lerp(fx.lookS, forgeW);
  }
  const c81W = STEADY299.on ? 0 : carveCam81(realDt);
  if (c81W > 0) { camera.position.lerp(C81CAM.shot, c81W); tmpB.lerp(C81CAM.look, c81W); }
  const m185W = STEADY299.on ? 0 : mineCam185(realDt);
  if (m185W > 0) { camera.position.lerp(mine185.shot, m185W); tmpB.lerp(mine185.look, m185W); }
  const lift198 = MINE198.on && (mine185.k === mine198K || mine185.k === mine204K) ? 1 + (MINE198.lift - 1) * m185W * mine185.shade : 1;
  post.shadeLiftK = Number.isFinite(lift198) ? lift198 : 1;
  if (oikaku260 && oikaku260.barLift) { const b262 = oikaku260.barLift(); if (b262 > post.shadeLiftK) post.shadeLiftK = b262; }
  if (ROPE241.on && hunter.r241 && (!STEADY299.on || keys.has('KeyT') || ropeHeld241)) { const k241 = ropeLook241(hunter, realDt, RP241.look); if (k241 > 1e-3) tmpB.lerp(tmpA.set(RP241.look[0], RP241.look[1], RP241.look[2]), k241); }
  if (LIMB249.on && hunter.r241) {
    const d9 = camera.position.distanceTo(tmpA.set(hunter.pos.x, hunter.pos.y + 1.1, hunter.pos.z));
    L249.camW += (camChest249(d9, RP241.pw) - L249.camW) * (1 - Math.exp(-LIMB249.cam.rate * realDt));
    if (!Number.isFinite(L249.camW)) L249.camW = 0;
    if (L249.camW > 1e-3) { tmpB.lerp(tmpA, Math.min(1, L249.camW)); LIMB249.n.cam++; }
  }
  if (FIX252.on) {
    let w252 = 0;
    if (hunter.state === 'rope241' && hunter.r241 && hunter.r241.phase !== 'windup') {
      w252 = frame252(camera.position.x, camera.position.y, camera.position.z, tmpB.x, tmpB.y, tmpB.z, hunter.pos.x, hunter.pos.y + 1.1, hunter.pos.z, Math.tan(camera.fov * Math.PI / 360), camera.aspect);
    }
    X252.camW += (w252 - X252.camW) * (1 - Math.exp(-(w252 > X252.camW ? 18 : FIX252.cam.rate) * realDt));
    if (!Number.isFinite(X252.camW)) X252.camW = 0;
    if (X252.camW > 1e-3) { tmpB.lerp(tmpA.set(hunter.pos.x, hunter.pos.y + 1.1, hunter.pos.z), Math.min(1, X252.camW)); FIX252.n.cam++; }
  }
  if (bow275 && bow275.camW > 1e-3) bow275.look(tmpB);
  if (oikaku260 && oikaku260.lookLean) oikaku260.lookLean(tmpB);
  camera.lookAt(tmpB);
  cam.trauma = Math.max(0, cam.trauma - realDt * 1.6);
  const sh = cam.trauma * cam.trauma * SLASH.cam.shake * (set338 ? set338.shake() : 1);
  camera.rotateZ((Math.random() - 0.5) * 0.06 * sh);
  camera.rotateX((Math.random() - 0.5) * 0.05 * sh);
  camera.rotateY((Math.random() - 0.5) * 0.05 * sh);
  const gi = G.impact;
  if (gi && gi.k > 0.002) {
    gi.t += realDt;
    const KP = gi.kill ? KILL.post : null;
    if (G.hitstop <= 0) { gi.after = (gi.after || 0) + realDt; if (!KP || gi.after > KP.hold) gi.k *= Math.exp(-(KP ? KP.decay : SLASH.post.decay) * realDt); }
    const e = gi.k * Math.min(1, gi.t / Math.max(1e-3, SLASH.post.rise));
    post.impactVignette = e * (SLASH.post.vignette + SLASH.post.vignetteCharge * gi.charge + (KP ? KP.vignette : 0));
    post.impactContrast = e * (SLASH.post.contrast + SLASH.post.contrastCharge * gi.charge + (KP ? KP.contrast : 0));
  } else { post.impactVignette = 0; post.impactContrast = 0; }
  f7.vig += ((F7.on && hunter.state === 'charge' ? hunter.charge * F7.chargeVig : 0) - f7.vig) * (1 - Math.exp(-F7.vigRate * realDt));
  if (!Number.isFinite(f7.vig)) f7.vig = 0;
  if (f7.vig > 0.002) post.impactVignette = Math.max(post.impactVignette, f7.vig * (1 - forgeW));
  cam.fovPunch *= Math.exp(-8 * realDt);
  camera.fov = (set338 ? set338.fov() : 55) - charge * (F7.on ? F7.chargeFov : 6) + cam.fovPunch * (set338 ? set338.shake() : 1) - FORGE_SCENE.cam.fov * forgeW - FIGHTCAM.fov * fightCam.w.x * (1 - forgeW) - F7.rangeFov * f7rg * (1 - forgeW);
  if (bow275 && bow275.zoom > 1e-3) camera.fov -= bow275.zoom;
  { const v268 = trap264 && !STEADY299.on && trap264.view268; if (v268 && v268.w > 1e-3 && Number.isFinite(v268.fov)) camera.fov -= Math.max(0, v268.fov0 - v268.fov) * v268.w * (1 - forgeW); }
  camera.updateProjectionMatrix();
  if (titleBlend) applyTitleBlend(realDt);
  chargeRing.update(hunter.pos, hunter.state === 'charge' ? hunter.charge : 0, now / 1000, hunter.state === 'charge', heightAt);
  if (fish223) { fish223.update(realDt); fish223.frame(realDt); }
  renderWorld(realDt, now, hunter.pos, cam.target);
  updateHUD(realDt);
  if (field218) field218.update(realDt);
  if (outer298) outer298.update(realDt);
  if (story218) story218.update(realDt);
  if (caravan305) caravan305.update(realDt);
  if (trail307) trail307.update(realDt);
  if (spire316) spire316.update(realDt);
  if (shrine311) shrine311.update();
  if (keep319) keep319.update(realDt);
  if (hide314) hide314.update(realDt);
  if (story223) story223.update(realDt);
  if (map221) map221.update(realDt);
}
function renderWorld(realDt, now, focus, viewTarget) {
  if (!wxForced && !G.huntActive && atHome299(hunter.pos.x, hunter.pos.z, LAYOUT.gateZ - 3) && !(trap264 && trap264.holdsDusk())) {
    const want = night279 && night279.night() ? 'night' : weather234(G.quest231, weatherForHunt(G.kills + 1));
    if (want !== wx.target) { wx.set(want); log('weather -> ' + want); }
  }
  wx.update(realDt);
  REVISIT234.rainNow = wx.target === 'rain' ? 1 : 0;
  const W = wx.live;
  setSun(W.sunDir, W.sunDist, W.shadowFar);
  sun.intensity = W.sun;
  hemiLight.color.copy(W.hemiSky); hemiLight.groundColor.copy(W.hemiGround);
  renderer.toneMappingExposure = (post.enabled && !post.gradeOld ? LIGHT.exposure : LIGHT.exposureOld) * W.exposure;
  if (FIX208M.on && !post.enabled && post.shadeLiftK > 1.001) {
    const e208 = 1 + (Math.min(4, post.shadeLiftK) - 1) * FIX208M.lowExp;
    if (Number.isFinite(e208)) renderer.toneMappingExposure *= e208;
  }
  if (set338) renderer.toneMappingExposure *= set338.bright();
  post.grade.shade.set(...W.grade.shade); post.grade.sun.set(...W.grade.sun); post.grade.greenSat.value = W.grade.greenSat;
  WX_UNIFORMS.uWxWet.value = W.wet;
  WX_UNIFORMS.uWxSheen.value.set(...W.sheen);
  WX_UNIFORMS.uWxPool.value.set(...W.pool);
  WX_UNIFORMS.uWxZenith.value.set(...W.sky.zenith); WX_UNIFORMS.uWxHoriz.value.set(...W.sky.horizon);
  WX_UNIFORMS.uWxSun.value.set(...W.sky.sun); WX_UNIFORMS.uWxCloud.value.set(W.sky.cloud[0], W.sky.cloud[1], 0, 0);
  WX_UNIFORMS.uWxCloudCol.value.set(...W.sky.cloudCol); WX_UNIFORMS.uWxOver.value.set(...W.sky.over);
  WX_WORLD.fleck = W.fleck; WX_WORLD.ribbons = W.ribbons;
  if (rain) rain.update(now / 1000, W.rain, camera, focus, heightAt, renderer.getDrawingBufferSize(WX_BUF).y);
  camera.getWorldDirection(SHADOW_FWD); SHADOW_FWD.y = 0;
  if (SHADOW_FWD.lengthSq() < 1e-6) SHADOW_FWD.set(0, 0, 1);
  SHADOW_FWD.normalize().multiplyScalar(LIGHT.shadowAhead).add(focus);
  {
    const lx = SHADOW_FWD.dot(SUN_AXIS_X), ly = SHADOW_FWD.dot(SUN_AXIS_Y);
    SHADOW_FWD.addScaledVector(SUN_AXIS_X, Math.round(lx / SHADOW_TEXEL) * SHADOW_TEXEL - lx)
      .addScaledVector(SUN_AXIS_Y, Math.round(ly / SHADOW_TEXEL) * SHADOW_TEXEL - ly);
  }
  sun.target.position.copy(SHADOW_FWD);
  sun.position.copy(SHADOW_FWD).add(SUN_OFFSET);
  world.flame.flicker(now / 1000);
  world.fire.intensity *= W.fire; world.forgeLight.intensity *= W.fire;
  world.update(now / 1000, focus, camera.position);
  sign74Frame(now / 1000);
  if (G.forgeFx && G.forgeFx.fire > 0) {
    const k = G.forgeFx.fire, F = FORGE_SCENE.fire;
    if (!FST.field) world.forgeLight.intensity *= 1 + F.boost * k * (0.92 + 0.08 * Math.sin(now * 0.031));
    const u = forgeCoalUniform();
    if (u) u.value *= 1 + F.coal * k;
  }
  const deep = THREE.MathUtils.smoothstep(focus.z, 8, 40) * forest299(focus.x);
  scene.fog.color.copy(W.fogCamp).lerp(W.fogForest, deep);
  scene.background.copy(scene.fog.color);
  sky.position.copy(camera.position);
  sky.material.uniforms.uHorizon.value.copy(scene.fog.color);
  sky.material.uniforms.uTime.value = now / 1000;
  const open = Math.max(valley ? valleyOpen(focus.z) : 0, seaK329(focus.x, focus.z), 1 - THREE.MathUtils.smoothstep(Math.hypot(focus.x - LAYOUT.clearing.x, focus.z - LAYOUT.clearing.z), LAYOUT.clearingRadius - 6, LAYOUT.clearingRadius + 2));
  scene.fog.near = 28 - deep * 10 + open * 8; scene.fog.far = (LIGHT.fogFar - deep * LIGHT.fogFarDeep + open * 12) * W.fogFar;
  if (valley && valley.npcs) npcThreats185(valley.npcs);
  if (valley) valley.update(realDt, now / 1000, camera.position, fogFor345(scene.fog));
  sun.color.copy(W.sunCamp).lerp(W.sunForest, deep);
  const closed = deep * (1 - open);
  hemiLight.intensity = (LIGHT.hemi + LIGHT.hemiDeep * closed) * W.hemi * (1 + (W.hemiForest - 1) * closed);
  if (oikaku260 && oikaku260.barHemi) hemiLight.intensity *= oikaku260.barHemi();
  post.shaftStrength = THREE.MathUtils.lerp(THREE.MathUtils.lerp(LIGHT.shaftCamp, LIGHT.shaftDeep, deep), LIGHT.shaftOpen, open) * W.shafts;
  { const k281 = desertFrame281(focus, scene, realDt, hemiLight, sun, sky); if (k281) post.shaftStrength *= 1 - 0.8 * k281; }
  if (desert283) desert283.frame(realDt, now / 1000, focus, { camera, scene, sunDir: SUN_AXIS_Z, renderer, cam });
  if (spring302) spring302.frame(realDt, focus, scene);
  lensFrame359(camera, air360(focus.x, focus.z));
  if (cull359) cull359.frame(realDt, camera);
  if (outer297) outer297.frame(realDt, focus, camera, scene);
  if (sea329) sea329.frame(realDt, focus, camera, scene, hemiLight, sky);
  if (south361) south361.frame(realDt, focus, camera, scene);
  fogSet345(scene.fog, camera.far);
  t78.gold += ((title.on && TITLE78.on ? 1 : 0) - t78.gold) * Math.min(1, realDt / Math.max(0.1, TITLE_CAM.blend * 0.5));
  if (t78.gold > 0.002) {
    const k = t78.gold * TITLE78.gold * Math.min(1, W.sun / 4.4);
    sun.color.lerp(T78_GOLD_SUN, k);
    post.grade.sun.lerp(T78_GOLD_GRADE, k);
    post.shaftStrength *= 1 + TITLE78.goldShafts * k / Math.max(1e-3, TITLE78.gold);
  }
  post.groundY = focus.y;
  const sl276 = bow275 && bow275.sight && !title.on ? bow275.sight() : null;
  seeFrame299(camera, viewTarget, on327 && !title.on ? TREE295.aloft : 0, realDt);
  world.clearView(camera.position, viewTarget, hound269 && hound269.sight && !title.on && !sl276 ? hound269.sight() : sl276);
  if (CAM209.on && valley && valley.clearTrunks209) valley.clearTrunks209(camera.position, viewTarget, cam209.fight.on && !title.on ? cam209.fight : null, CAM209.fade);
  shock.update(realDt, camera);
  hitFlash.update(realDt, camera);
  particles.face(camera);
  if (dive330) { const q3 = waterAt238(camera.position.x, camera.position.z); dive330.life330(realDt, camera.position); dive330.frame(realDt, q3.surface, inSea329(camera.position.x, camera.position.z) ? TIDE329.level : q3.surface, Math.min(1, W.sun / 4.4), renderer); }
  if (PHONE362.on) { frame362(scene.fog.far); pump362(); }
  mirror284().render();
  if (PHONE362.on) { const S = sun.shadow; S.autoUpdate = false; if (++shade362 % PHONE362.sunEvery === 0) S.needsUpdate = true; }
  if (!PHONE362.on || sun.shadow.needsUpdate) shadowCull105();
  const draw271 = WARMP271.q.length ? renderer.render : null;
  if (draw271) renderer.render = warmProgFrame271(draw271);
  try { post.render(scene, camera); } finally { if (dive330) dive330.after(); shadowRestore105(); if (draw271) renderer.render = draw271; }
}
const occState = { center: 0, blockT: 0, clearT: 0, can: false, pulled: false, first: null, lockOn: false, vel: 0 };
let on327 = null;
function gatherOccluders(cx, cz, reach, py, rise) {
  occNear.length = 0;
  for (const c of world.colliders) {
    if (c.low || c.prop || c === on327) continue;
    const lim = reach + c.r + 1.2;
    if (Math.abs(c.x - cx) < lim && Math.abs(c.z - cz) < lim) {
      if (rise !== undefined && underLens190(c, py, rise, Math.hypot(c.x - cx, c.z - cz) - c.r - 0.35)) continue;
      occNear.push(c);
    }
  }
}
function segBlocked(ax, az, bx, bz, pad, qx, qz, skip) {
  const sx = bx - ax, sz = bz - az, l2 = sx * sx + sz * sz || 1e-6;
  for (const c of occNear) {
    const qdx = c.x - qx, qdz = c.z - qz;
    if (qdx * qdx + qdz * qdz < (c.r + skip) ** 2) continue;
    const k = Math.max(0, Math.min(1, ((c.x - ax) * sx + (c.z - az) * sz) / l2));
    const px = ax + sx * k - c.x, pz = az + sz * k - c.z, r = c.r + pad;
    if (px * px + pz * pz < r * r) return true;
  }
  return false;
}
function occTest(o, hd, pad, lockOn) {
  const O = CAM_OCCLUDE, y = cam.yaw + o, sh = cam.shoulder || 0;
  const px = cam.target.x + Math.cos(y) * sh, pz = cam.target.z - Math.sin(y) * sh;
  const ex = px + Math.sin(y) * hd, ez = pz + Math.cos(y) * hd;
  occ204.last = false;
  for (const c of occNear) if ((ex - c.x) ** 2 + (ez - c.z) ** 2 < (c.r + O.endPad) ** 2) return 3;
  if (segBlocked(px, pz, ex, ez, pad, px, pz, O.nearSkip)) return 1;
  if (occ204.swing && rockShort204(px, pz, y, hd)) { occ204.last = true; return 1; }
  if (lockOn && segBlocked(ex, ez, beast.pos.x, beast.pos.z, O.beastPad, beast.pos.x, beast.pos.z, O.beastSkip * BEAST_SCALE)) return 2;
  return 0;
}
const occ204 = { on: false, swing: false, rise: 0, pad: 0, last: false, frames: 0, lift: { x: 0, v: 0 }, liftN: 0 };
const c204From = new THREE.Vector3();
function rockShort204(px, pz, y, hd) {
  if (!valley || !Number.isFinite(px + pz + y + hd + occ204.rise)) return false;
  const need = Math.min(hd, CAM204.rock.need + occ204.pad);
  if (!(need > 0.3)) return false;
  c204From.set(px, cam.target.y, pz);
  const keep = valley.CAM174.hardLen;
  let room = valley.camClear(c204From, Math.sin(y), Math.cos(y), need, occ204.rise);
  const hard209 = valley.CAM174.hardLen;
  valley.CAM174.hardLen = keep;
  if (cam209.pin && CAM209.on) room = Math.min(room, hard209, rockCols209(c204From, Math.sin(y), Math.cos(y), need, occ204.rise));
  return Number.isFinite(room) && room < need - 0.05;
}
function rockCols209(from, dx, dz, maxLen, rise) {
  let best = maxLen;
  for (const c of occNear) {
    if (c.thin || c.npc) continue;
    const fx = from.x - c.x, fz = from.z - c.z, r = c.r + 0.35, cc = fx * fx + fz * fz - r * r;
    if (cc < 0) continue;
    const b = fx * dx + fz * dz, disc = b * b - cc;
    if (disc <= 0) continue;
    const t = -b - Math.sqrt(disc);
    if (t > 0 && t < best && !underLens190(c, from.y, rise, t)) best = t;
  }
  return best;
}
function lensLift204(pivot, dx, dz, hp, dt) {
  const R = CAM204.rock, s = occ204.lift, P = camera.position, H = hunter.pos;
  let goal = 0;
  if (occ204.on && !G.forging && Number.isFinite(P.x + P.y + P.z + hp + dx + dz)) {
    const h = Math.hypot(P.x - H.x, P.z - H.z), v = P.y - (H.y + R.headY);
    if (h < R.min && Math.hypot(h, v) < R.min) {
      const full = Math.min(R.maxLift, Math.sqrt(R.min * R.min - h * h) - v + 0.05);
      const keep = valley.CAM174.hardLen;
      for (let i = 0; i < 2 && full > 0.01; i++) {
        const up = i === 0 ? full : full * R.lift;
        if (!(hp > 0.05)) { goal = up; break; }
        const rise = (P.y + up - pivot.y - 0.3) / hp;
        const room = Math.min(occlusionDistance(pivot, dx, dz, hp, rise), valley.camClear(pivot, dx, dz, hp, rise));
        if (Number.isFinite(room) && room >= hp - 0.05) { goal = up; break; }
      }
      valley.CAM174.hardLen = keep;
    }
  }
  if (goal > 0 && !(s.x > 1e-3)) occ204.liftN++;
  springCD(s, goal, goal > s.x ? R.rate : R.downRate, dt);
  if (!Number.isFinite(s.x) || s.x < 0) { s.x = 0; s.v = 0; }
  if (s.x > R.maxLift) { s.x = R.maxLift; s.v = Math.min(0, s.v); }
  return s.x;
}
const CAM343M = { on: !/[?&]cam343=0\b/.test(location.search), from: 0.17, to: 0.3, ground: 0.4, step: 0.25, pad: 0.12, min: 0.3,
  rise: 1.15, riseK: 0.55, riseRate: 14, head: 0.04, inRate: 18, outRate: 5, outMax: 3.2, kRate: 10 };
const boom343S = { k: 0, L: NaN, r: 0, x: NaN, z: NaN, n: 0, over: 0, free: 9 };
function boom343(pivot, vdx, vdz, p, want, w, dt) {
  const C = CAM343M, S = boom343S, P = camera.position, cp = Math.cos(p), sp = Math.sin(p), t = dt > 0 ? Math.min(dt, 0.1) : 0;
  const is = Math.atan2(P.y - tmpB.y, Math.hypot(P.x - tmpB.x, P.z - tmpB.z)), d = Math.abs(is - Math.atan2(sp * want + 0.1, cp * want));
  const goal = Number.isFinite(d) && w > 1e-3 ? Math.min(1, w) * THREE.MathUtils.smoothstep(d, C.from, C.to) : 0;
  const cut = !(Math.abs(pivot.x - S.x) + Math.abs(pivot.z - S.z) < 3);
  S.x = pivot.x; S.z = pivot.z;
  if (cut) { S.k = goal; S.L = NaN; } else { if (goal > 0.5 && S.k < 0.01) S.n++; S.k += (goal - S.k) * (1 - Math.exp(-C.kRate * t)); }
  if (!(S.k > 1e-3)) { S.k = 0; S.L = NaN; return; }
  const y0 = cam.target.y + 0.3, rise = Math.tan(p), keep = valley ? valley.CAM174.hardLen : 0;
  let free = Math.min(want, Math.min(occlusionDistance(pivot, vdx, vdz, want * cp, rise), valley ? valley.camClear(pivot, vdx, vdz, want * cp, rise) : 1e9) / cp);
  if (valley) valley.CAM174.hardLen = keep;
  for (let s = C.step; s <= free + 1e-6; s += C.step) if (heightAt(pivot.x + vdx * cp * s, pivot.z + vdz * cp * s) + C.ground > y0 + sp * s) { free = s - C.step; break; }
  free = Math.max(C.min, free - C.pad); S.free = free;
  let gr = Math.max(0, C.rise - free) * C.riseK;
  if (gr > 0 && valley) {
    if (!crane213Clear(pivot, pivot.x + vdx * cp * free, y0 + sp * free + gr, pivot.z + vdz * cp * free)) { free = C.head; gr = (C.rise - free) * C.riseK; S.over++; }
    valley.CAM174.hardLen = keep;
  }
  if (!Number.isFinite(S.L)) { S.L = cut ? free : Math.max(C.min, Math.min(cam.occ || free, want)); S.r = cut ? gr : 0; }
  S.r += (gr - S.r) * (1 - Math.exp(-C.riseRate * t));
  if (free < S.L) S.L += (free - S.L) * (1 - Math.exp(-C.inRate * t)); else S.L += Math.min((free - S.L) * (1 - Math.exp(-C.outRate * t)), C.outMax * t);
  const bx = pivot.x + vdx * cp * S.L, bz = pivot.z + vdz * cp * S.L, by = y0 + sp * S.L + S.r;
  P.x += (bx - P.x) * S.k; P.y += (by - P.y) * S.k; P.z += (bz - P.z) * S.k;
}
function crane213(pivot, vdx, vdz, dt) {
  const C = CAM213, s = cam213, o = s.off, P = camera.position, H = hunter.pos, hy = H.y + CAM204.rock.headY;
  const hx = P.x - H.x, hz = P.z - H.z, h = Math.hypot(hx, hz), v = P.y - hy, ld = Math.hypot(h, v);
  s.base = Number.isFinite(ld) ? ld : 9;
  const th = h > 1e-3 ? Math.atan2(hx, hz) : Math.atan2(vdx, vdz);
  let ga = 0, gh = 0, gv = 0;
  if (occ204.on && !G.forging && !titleBlend && valley && Number.isFinite(ld + th + pivot.x + pivot.y + pivot.z) && ld < C.min) {
    const sw = cam.occGoal - cam.occSwing, keep = valley.CAM174.hardLen, side = Math.abs(sw) > 0.05 ? Math.sign(sw) : s.side || 1;
    let ok = false, last = -1;
    for (let i = 0; i < C.over.length && !ok; i++) {
      const h2 = Math.min(h, Math.max(C.hMin, h * (1 - C.over[i])));
      if (Math.abs(h2 - last) < 0.03) continue;
      last = h2;
      const v2 = Math.sqrt(Math.max(0, C.min * C.min - h2 * h2));
      if (crane213Try(pivot, H, hy, th, h2, v2, P.y)) { gh = h2 - h; gv = v2 - v; ok = true; }
    }
    for (let k = 1; k <= C.sideSteps && !ok && !STEADY299.on; k++) {
      for (let j = 0; j < 2 && !ok; j++) {
        const a = (j ? -side : side) * C.sideStep * k, h2 = Math.max(h, C.sideH);
        const v2 = Math.max(v, Math.sqrt(Math.max(0, C.min * C.min - h2 * h2)));
        if (crane213Try(pivot, H, hy, th + a, h2, v2, P.y)) { ga = a; gh = h2 - h; gv = v2 - v; s.side = Math.sign(a); ok = true; }
      }
    }
    if (!ok) {
      const up = Math.min(C.maxUp, (Math.sqrt(Math.max(0, C.min * C.min - h * h)) - v) * C.part);
      if (up > 0.01 && crane213Clear(pivot, P.x, P.y + up, P.z)) gv = up;
      s.fails++;
    }
    valley.CAM174.hardLen = keep;
  }
  const act = Math.abs(ga) + Math.abs(gh) + gv > 0.01;
  if (act && !s.up) s.n++;
  s.up = act;
  if (act && s.prev - s.base > C.cut) { o.h.x = gh; o.v.x = gv; o.h.v = 0; o.v.v = 0; s.cuts++; }
  s.prev = s.base;
  if (act) { const k = 1 - Math.exp(-C.rate * (dt > 0 ? dt : 0)); o.h.x += (gh - o.h.x) * k; o.v.x += (gv - o.v.x) * k; o.h.v = 0; o.v.v = 0; }
  else { springCD(o.h, 0, C.downRate, dt); springCD(o.v, 0, C.downRate, dt); }
  const wa = act ? C.aRate : C.downRate, a0 = o.a.x, lim = C.aMax * (dt > 0 ? dt : 0);
  springCD(o.a, ga, wa, dt);
  if (Math.abs(o.a.x - a0) > lim) { o.a.x = a0 + Math.sign(o.a.x - a0) * lim; o.a.v = Math.sign(o.a.v) * Math.min(Math.abs(o.a.v), C.aMax); }
  if (!Number.isFinite(o.a.x + o.h.x + o.v.x)) { o.a.x = o.h.x = o.v.x = 0; o.a.v = o.h.v = o.v.v = 0; }
  if (Math.abs(o.a.x) + Math.abs(o.h.x) + Math.abs(o.v.x) > 1e-4) {
    const r = Math.max(0.05, h + o.h.x), t = th + o.a.x;
    P.x = H.x + Math.sin(t) * r; P.z = H.z + Math.cos(t) * r; P.y += o.v.x;
  }
}
function crane213Try(pivot, H, hy, t, h2, v2, py) {
  const cx = H.x + Math.sin(t) * h2, cz = H.z + Math.cos(t) * h2, cy = hy + v2;
  if (!Number.isFinite(cx + cy + cz) || cy - py > CAM213.maxUp || heightAt(cx, cz) + 0.5 > cy) return false;
  return crane213Clear(pivot, cx, cy, cz);
}
function crane213Clear(pivot, x, y, z) {
  const lx = x - pivot.x, lz = z - pivot.z, hp = Math.hypot(lx, lz);
  if (!(hp > 0.05)) return true;
  const dx = lx / hp, dz = lz / hp, rise = (y - pivot.y - 0.3) / hp;
  const room = Math.min(occlusionDistance(pivot, dx, dz, hp, rise), valley.camClear(pivot, dx, dz, hp, rise));
  return Number.isFinite(room) && room >= hp - 0.05;
}
function pin209(dt, bp, w) {
  const s = cam209, P = camera.position, H = hunter.pos;
  const ld = Math.hypot(P.x - H.x, P.y - (H.y + CAM204.rock.headY), P.z - H.z);
  s.ld = Number.isFinite(ld) ? ld : 9;
  const fight213 = CAM213.on && (fightCam.w.x > CAM204.rock.fightW || !!cam.lock);
  const pre213 = fight213 && cam213.pred < CAM213.pre;
  const low = occ204.on && !G.forging && !titleBlend && ((fight213 ? cam213.base : s.ld) < CAM204.rock.min || pre213);
  s.lowT = low ? Math.min(9, s.lowT + (Number.isFinite(dt) ? dt : 0)) : 0;
  if (!occ204.on || G.forging || titleBlend) s.pin = false;
  else if (!s.pin && (s.lowT >= (fight213 ? CAM213.pinDelay : CAM209.pin.delay) || (pre213 && low))) { s.pin = true; s.pins++; occState.blockT = Math.max(occState.blockT, CAM_OCCLUDE.delay); log(`cam209 pin: lens ${s.ld.toFixed(2)} m off his head at (${H.x.toFixed(1)}, ${H.z.toFixed(1)}): the swing turns off the rock`); }
  else if (s.pin && !low && cam.occGoal === 0 && Math.abs(cam.occSwing) < 0.02) s.pin = false;
  const F = s.fight, fa = CAM209.fade;
  F.on = !!(occ204.on && bp && (w > fa.fightW || cam.lock) && hunter.state !== 'dead' && Number.isFinite(bp.x + bp.z));
  if (F.on) { F.x = bp.x; F.z = bp.z; F.body = fa.body * BEAST_SCALE; }
}
const DOWNCAM141 = {
  on: new URLSearchParams(location.search).get('downcam141') !== '0',
  pitch: 0.5, aimY: 0.5, aimNear: 2, aimFar: 4.5,
  inRate: 6, outRate: 2.2, dead: false,
};
const down141 = { w: { x: 0, v: 0 }, lift: 0, act: false, fresh: false };
function updateDown141(realDt) {
  const D = DOWNCAM141, d = down141, w = d.w;
  const act = D.on && (hunter.state === 'down' || (D.dead && hunter.state === 'dead')) && !G.forging && !titleBlend;
  if (!act && w.x === 0 && w.v === 0) { d.act = false; return 0; }
  if (act && !d.act && w.x < 0.05) d.fresh = true;
  springCD(w, act ? 1 : 0, act ? D.inRate : D.outRate, realDt);
  if (!Number.isFinite(w.x) || !Number.isFinite(w.v)) { w.x = act ? 1 : 0; w.v = 0; }
  if (w.x > 1) { w.x = 1; w.v = Math.min(0, w.v); }
  if (w.x < 0 || (!act && w.x < 1e-4 && Math.abs(w.v) < 1e-3)) { w.x = 0; w.v = 0; }
  d.act = act;
  return w.x;
}
function updateOccludeSwing(realDt, hd, rise) {
  const O = CAM_OCCLUDE, st = occState;
  if (cam.userTurn) {
    cam.userTurn = false; cam.turnIdle = 0;
    if (cam.occSwing) { cam.yaw += cam.occSwing; cam.occSwing = 0; }
    cam.occGoal = 0; st.vel = 0;
  } else cam.turnIdle += realDt;
  gatherOccluders(cam.target.x, cam.target.z, hd + 1, cam.target.y, rise);
  st.lockOn = !!(cam.lock && LK181.kind === 'boar' && beast &&beast.alive && beast.root.visible && !['charging', 'skid', 'gore'].includes(beast.state));
  occ204.on = CAM204.on && !!valley && cam.target.z > FIX181.gorgeIn;
  occ204.swing = occ204.on && (fightCam.w.x > CAM204.rock.fightW || !!cam.lock || (CAM209.on && cam209.pin));
  occ204.rise = Number.isFinite(rise) ? rise : 0;
  occ204.pad = 0;
  if (!O.on || G.forging || titleBlend || STEADY299.on) {
    st.center = 0; st.blockT = 0; st.clearT = 0; cam.occGoal = 0;
  } else {
    let maxS = st.lockOn ? O.lockSwing : O.maxSwing, steps = O.steps;
    occ204.pad = cam.occGoal ? CAM204.rock.clearPad : 0;
    const c0 = occTest(0, hd, O.sightPad + (cam.occGoal ? O.clearPad : 0), st.lockOn);
    occ204.pad = 0;
    if (c0 === 1 && occ204.last) {
      maxS = Math.max(maxS, st.lockOn ? CAM204.rock.lockSwing : CAM204.rock.maxSwing);
      steps = Math.max(steps, CAM204.rock.steps);
      occ204.frames++;
      if (CAM209.on && cam209.pin) { maxS = Math.max(maxS, CAM209.pin.maxSwing); steps = Math.max(steps, CAM209.pin.steps); }
    }
    st.center = c0;
    if (c0) { st.blockT += realDt; st.clearT = 0; } else { st.clearT += realDt; st.blockT = 0; }
    if (cam.turnIdle < O.idle) cam.occGoal = 0;
    else if (c0 && st.blockT >= O.delay && CAM209.on && cam209.pin && cam.occGoal !== 0 && Math.abs(cam.occGoal) <= maxS + 1e-6 && occTest(cam.occGoal, hd, O.sightPad, st.lockOn) === 0) {   }
    else if (c0 && st.blockT >= O.delay) {
      const scan = (side) => {
        let alt = Infinity;
        for (let k = 1; k <= steps; k++) {
          const a = maxS * k / steps, r = occTest(side * a, hd, O.sightPad, st.lockOn);
          if (r === 0) return { full: a, alt: Math.min(alt, a) };
          if (r === 2 && alt === Infinity) alt = a;
          if (r === 3) break;
        }
        return { full: Infinity, alt };
      };
      const R = scan(1), L = scan(-1);
      const pref = Math.sign(cam.occGoal || cam.occSwing);
      const pick = (a, b) => {
        if (a === Infinity && b === Infinity) return 0;
        return a + (pref < 0 ? O.switchCost : 0) <= b + (pref > 0 ? O.switchCost : 0) ? a : -b;
      };
      let g = pick(R.full, L.full);
      if (!g && st.lockOn && c0 !== 2) g = pick(R.alt, L.alt);
      cam.occGoal = g;
    } else if (!c0 && st.clearT >= O.clearHold) cam.occGoal = 0;
  }
  st.can = cam.occGoal !== 0;
  if (!Number.isFinite(cam.occSwing)) cam.occSwing = 0;
  if (!Number.isFinite(st.vel)) st.vel = 0;
  const s = cam.occSwing, g = Number.isFinite(cam.occGoal) ? cam.occGoal : 0;
  const back = g * s >= 0 && Math.abs(g) < Math.abs(s);
  const pin9 = CAM209.on && cam209.pin && !back;
  const occ9 = Number.isFinite(cam.occ) ? Math.max(0.3, cam.occ * Math.cos(cam.pitch)) : 6;
  const pinMax = pin9 ? Math.min(CAM209.pin.swingMax, Math.max(O.swingMax, CAM209.pin.lensMax / occ9)) : O.swingMax;
  const w = back ? O.returnRate : pin9 ? CAM209.pin.swingRate : O.swingRate, vmax = back ? O.returnMax : Number.isFinite(pinMax) ? pinMax : O.swingMax;
  st.vel += (w * w * (g - s) - 2 * w * st.vel) * realDt;
  st.vel = Math.max(-vmax, Math.min(vmax, st.vel));
  cam.occSwing = s + st.vel * realDt;
  if (g === 0 && Math.abs(cam.occSwing) < 2e-4 && Math.abs(st.vel) < 2e-3) { cam.occSwing = 0; st.vel = 0; }
  return cam.yaw + cam.occSwing;
}
function updateOccludeSoft(realDt, pivot, dx, dz, want, cp) {
  const O = CAM_OCCLUDE, st = occState;
  if (!O.on) { cam.occSoft = undefined; st.pulled = false; st.first = null; return Infinity; }
  let target = want;
  st.first = null;
  if ((st.center === 1 || st.center === 3) && st.blockT >= O.delay && (!st.can || cam.turnIdle < O.idle)) {
    const hd = want * cp;
    let first = Infinity;
    for (const c of occNear) {
      const fx = c.x - pivot.x, fz = c.z - pivot.z;
      if (fx * fx + fz * fz < (c.r + O.nearSkip) ** 2) continue;
      const r = c.r + O.sightPad, tc = fx * dx + fz * dz;
      if (tc <= 0) continue;
      const px = fx - dx * tc, pz = fz - dz * tc, pp = px * px + pz * pz;
      if (pp >= r * r) continue;
      const tIn = tc - Math.sqrt(r * r - pp);
      if (tIn < hd && tIn < first) first = tIn;
    }
    if (first < Infinity) {
      st.first = +first.toFixed(2);
      const d = (first - O.pullGap) / cp;
      if (d >= O.minPull) target = Math.min(want, d);
    }
  }
  if (target < want - 1e-3) st.pulled = true;
  if (st.pulled && target >= want - 1e-3 && cam.occ !== undefined && cam.occ < cam.occSoft - 0.05) st.pulled = false;
  if (cam.occSoft === undefined) cam.occSoft = want;
  if (!st.pulled) cam.occSoft = target;
  else if (target < cam.occSoft) cam.occSoft += (target - cam.occSoft) * (1 - Math.exp(-O.pullIn * realDt));
  else {
    cam.occSoft += Math.min((target - cam.occSoft) * (1 - Math.exp(-O.pullOut * realDt)), O.pullOutMax * realDt);
    if (cam.occSoft >= want - 0.01) { cam.occSoft = target; st.pulled = false; }
  }
  return cam.occSoft;
}
function trunkEntry(from, dx, dz, a, b, pad) {
  let best = null;
  for (const c of world.colliders) {
    if (!c.thin) continue;
    const fx = from.x - c.x, fz = from.z - c.z, r = c.r + pad;
    const bb = fx * dx + fz * dz, disc = bb * bb - (fx * fx + fz * fz - r * r);
    if (disc <= 0) continue;
    const s = Math.sqrt(disc);
    if (-bb + s > a && -bb - s < b && (best === null || -bb - s < best)) best = -bb - s;
  }
  return best;
}
function keepLensOutside(p, margin) {
  for (const c of occNear) {
    const fx = p.x - c.x, fz = p.z - c.z, r = c.r + margin, d2 = fx * fx + fz * fz;
    if (d2 >= r * r || d2 < 1e-8) continue;
    const d = Math.sqrt(d2);
    p.x = c.x + (fx / d) * r; p.z = c.z + (fz / d) * r;
  }
}
const stag235 = { on: false, t: 0, top: 0, lift: { x: 0, v: 0 }, up: false, n: 0, pulls: 0, swing: 0, swings: 0, was: false };
function stagHit235(pivot, dx, dz, rise, L, c) {
  return capsuleOnLine235(pivot.x, pivot.y + 0.3, pivot.z, dx, dz, rise, L, c.ax, c.az, c.bx, c.bz, c.r, c.y0, c.y1, QAFIX235.stagOcc.pad);
}
function stagBlock235(pivot, dx, dz, want, cp, rise, vy, dt) {
  stag235.on = false; stag235.swing = 0;
  if (!QAFIX235.on || !beast233 || !beast233.bodyCap235 || !(cp > 1e-3) || !Number.isFinite(want + rise + vy)) return want;
  const c = beast233.bodyCap235();
  if (!c) return want;
  const O = QAFIX235.stagOcc, L = want * cp;
  const t = stagHit235(pivot, dx, dz, rise, L, c);
  if (!(t < L - 0.01)) return want;
  stag235.on = true; stag235.t = t; stag235.top = c.y1; stag235.pulls++;
  if (!STEADY299.on && !cam.lock && (cam.turnIdle || 0) > O.idle && dt > 0) {
    let goal = 0;
    for (let k = 1; k <= O.steps && !goal; k++) for (let j = 0; j < 2 && !goal; j++) {
      const a = (j ? -1 : 1) * k * O.swingMax / O.steps, y = vy + a, sx = Math.sin(y), sz = Math.cos(y);
      if (stagHit235(pivot, sx, sz, rise, L, c) >= L - 0.01 && occlusionDistance(pivot, sx, sz, L, rise) >= Math.min(L, O.clearMin) - 0.05) goal = a;
    }
    if (goal) {
      const lim = O.swingRate * dt, step = Math.max(-lim, Math.min(lim, goal * (1 - Math.exp(-O.swingEase * dt))));
      if (Number.isFinite(step)) { cam.yaw += step; stag235.swing = step; }
    }
  }
  const sw = Math.abs(stag235.swing) > 1e-3;
  if (sw && !stag235.was) stag235.swings++;
  stag235.was = sw;
  return t / cp >= O.minD ? t / cp : want;
}
function stagLift235(hd, dt) {
  const s = stag235, O = QAFIX235.stagOcc;
  let goal = 0;
  if (s.on && Number.isFinite(hd) && s.t > 0.05 && hd > s.t + 0.05) {
    const y0 = cam.target.y + 0.3, need = y0 + (s.top + 0.25 - y0) * hd / s.t - camera.position.y;
    if (Number.isFinite(need)) goal = Math.min(O.lift, Math.max(0, need));
  }
  if (!QAFIX235.on && s.lift.x === 0) return;
  springCD(s.lift, goal, goal > s.lift.x ? 6 : 3, dt);
  if (!Number.isFinite(s.lift.x) || s.lift.x < 0) { s.lift.x = 0; s.lift.v = 0; }
  if (s.lift.x > O.lift) { s.lift.x = O.lift; s.lift.v = Math.min(0, s.lift.v); }
  if (goal > 0 && !s.up) s.n++;
  s.up = goal > 0;
  if (s.lift.x > 1e-4) camera.position.y += s.lift.x;
}
const rock235 = { s: { x: 0, t: 0 }, n: 0, up: false, dl: 9 };
function rockLift235Cam(dt) {
  const P = camera.position, H = hunter.pos, s = rock235.s;
  const dl = Math.hypot(P.x - H.x, P.y - (H.y + CAM204.rock.headY), P.z - H.z);
  rock235.dl = Number.isFinite(dl) ? dl : 9;
  const live = QAFIX235.on && occ204.on && !G.forging && !titleBlend && hunter.state !== 'dead' && (cam213.up || (CAM209.on && cam209.pin));
  if (!live && s.x === 0) { s.t = 0; return; }
  let up = rockLift235(s, rock235.dl, dt, live);
  if (up > 1e-4) {
    c235From.set(H.x, H.y + CAM204.rock.headY - 0.3, H.z);
    for (let k = 0; k < 3 && up > 0.05 && !crane213Clear(c235From, P.x, P.y + up, P.z); k++) up *= 0.5;
    if (!(up > 0.05)) up = 0;
    if (up > 0 && !rock235.up) rock235.n++;
    rock235.up = up > 0;
    P.y += up;
  } else rock235.up = false;
}
const c235From = new THREE.Vector3();
window.__q235 = { stag235, rock235, cam213, camera };
const cam236 = { s: { f: 1 }, up: { x: 0 }, wood: null, woodN: 0, woodTried: false, fills: 0, on: false, goal: 1,
  ms: 0, frames: 0, worst: 0, pulls: 0, rises: 0, rockF: 1, woodF: 1, terrF: 1, upOn: false, riseI: -1, riseLast: -1 };
const c236Up = new THREE.Vector3(), c236M = new THREE.Matrix4(), c236V = new THREE.Vector3();
function build236Wood() {
  cam236.woodTried = true;
  const out = [], xs = [], ys = [], zs = [];
  scene.updateMatrixWorld();
  scene.traverse((o) => {
    if (!o.isInstancedMesh || !CAM236.woodNames.includes(o.name)) return;
    const lod = o.parent && o.parent.parent && o.parent.parent.isLOD ? o.parent.parent : null;
    if (lod && lod.levels.length && lod.levels[0].object !== o.parent) return;
    const pos = o.geometry && o.geometry.attributes.position;
    if (!pos) return;
    const stride = Math.max(1, Math.floor(pos.count / 400));
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, c236M);
      c236M.premultiply(o.matrixWorld);
      xs.length = 0; ys.length = 0; zs.length = 0;
      for (let v = 0; v < pos.count; v += stride) {
        c236V.fromBufferAttribute(pos, v).applyMatrix4(c236M);
        xs.push(c236V.x); ys.push(c236V.y); zs.push(c236V.z);
      }
      logSpheres236(xs, ys, zs, xs.length, out);
    }
  });
  cam236.wood = new Float32Array(out);
  cam236.woodN = out.length / 4;
}
function lensGuard236(dt) {
  if (!CAM236.on || !valley || G.forging || titleBlend) { cam236.on = false; cam236.s.f = 1; cam236.up.x = 0; return; }
  const t0 = performance.now();
  const P = camera.position, H = hunter.pos, C = CAM236;
  if (!cam236.woodTried && H.z > 300) build236Wood();
  let hx = H.x, hz = H.z;
  const hy = H.y + CAM204.rock.headY - 0.2;
  if (MOVE239.on && hunter.v238 && hunter.v238.camW > 1e-3) { const K = hunter.v238.cl, o239 = MOVE239.cam.off * hunter.v238.camW; if (Number.isFinite(K.nx + K.nz + o239)) { hx += K.nx * o239; hz += K.nz * o239; } }
  if (ROPE241.on && hunter.r241 && hunter.r241.camFace > 1e-3) { const R = hunter.r241, o241 = ROPE241.cam.off * R.camFace * (R.a.kind === 'rappel' ? 1 : -1); if (Number.isFinite(R.dx + R.dz + o241)) { hx += R.dx * o241; hz += R.dz * o241; } }
  const ex = P.x - hx, ey = P.y - hy, ez = P.z - hz, L = Math.hypot(ex, ey, ez);
  if (!Number.isFinite(L + hx + hy + hz) || L < 0.05) { cam236.on = false; return; }
  const rf = rockSeg236(hx, hy, hz, ex, ey, ez, C.pad);
  const wf = cam236.woodN ? spheresSeg236(hx, hy, hz, ex, ey, ez, cam236.wood, cam236.woodN, C.woodPad) : 1;
  const t242 = LOOK242.on && H.z > 104;
  const tf = t242 ? terrainSeg242(hx, hy, hz, ex, ey, ez, heightAt) : 1;
  if (tf < Math.min(rf, wf) && !cam236.on) LOOK242.n.lensPulls++;
  cam236.rockF = rf; cam236.woodF = wf; cam236.terrF = tf;
  let goal = Math.min(rf, wf, tf);
  if (goal < 1) goal = Math.max(0, goal - C.margin / L);
  cam236.goal = goal;
  const f = ease236(cam236.s, goal, L, dt);
  if (f < 1 - 1e-4) {
    if (!cam236.on) cam236.pulls++;
    cam236.on = true;
    P.set(hx + ex * f, hy + ey * f, hz + ez * f);
  } else cam236.on = false;
  let upGoal = 0;
  const gl0 = Math.hypot(ex, ez) || 1, d = L * f;
  if (d < C.minD) {
    const R = C.rise, nR = R.length;
    for (let j = -1; j < nR; j++) {
      const i = j < 0 ? cam236.riseI : j;
      if (i < 0 || i >= nR || (j >= 0 && i === cam236.riseI)) continue;
      const ux = ex / gl0 * R[i][0], uy = R[i][1], uz = ez / gl0 * R[i][0];
      if (rockSeg236(hx, hy, hz, ux, uy, uz, C.risePad) >= 1 && (!cam236.woodN || spheresSeg236(hx, hy, hz, ux, uy, uz, cam236.wood, cam236.woodN, C.woodPad) >= 1) && (!t242 || terrainSeg242(hx, hy, hz, ux, uy, uz, heightAt, 0.1) >= 1)) { cam236.riseI = i; upGoal = 1 - Math.max(0, d) / C.minD; break; }
    }
    if (!(upGoal > 0)) cam236.riseI = -1;
  }
  const k = 1 - Math.exp(-C.upRate * Math.min(Math.max(dt, 0), 0.1));
  cam236.up.x += (upGoal - cam236.up.x) * (Number.isFinite(k) ? k : 1);
  if (!Number.isFinite(cam236.up.x) || cam236.up.x < 1e-4) cam236.up.x = 0;
  const ri = cam236.riseI >= 0 ? cam236.riseI : cam236.riseLast;
  if (cam236.up.x > 0 && ri >= 0 && ri < C.rise.length) {
    if (upGoal > 0 && cam236.up.x > 0.5 && !cam236.upOn) cam236.rises++;
    cam236.upOn = upGoal > 0 && cam236.up.x > 0.5;
    cam236.riseLast = ri;
    const w = cam236.up.x, R = C.rise[ri];
    c236Up.set(hx + ex / gl0 * R[0], hy + R[1], hz + ez / gl0 * R[0]);
    if (Number.isFinite(c236Up.x + c236Up.y + c236Up.z)) P.lerp(c236Up, w);
  } else cam236.upOn = false;
  {
    const qx = P.x - hx, qy = P.y - hy, qz = P.z - hz, q = Math.hypot(qx, qy, qz);
    if (q < C.near && L > C.near) {
      if (q > 0.05) P.set(hx + qx * C.near / q, hy + qy * C.near / q, hz + qz * C.near / q);
      else P.set(hx + ex * C.near / L, hy + ey * C.near / L, hz + ez * C.near / L);
    }
  }
  const ms = performance.now() - t0;
  cam236.ms += ms; cam236.frames++; if (ms > cam236.worst) cam236.worst = ms;
}
window.__ledge387 = { LEDGE387, top387, step387 };
window.__cam236 = { CAM236, cam236, ROCK236, rockSeg236, inRock236 };
const LENS185 = { boarPad: 0.45, boarTop: 1.6, nushiPad: 0.5, nushiTop: 2.3 };
const lens185 = { cap: { ax: 0, az: 0, bx: 0, bz: 0, r: 0 }, opt: { lateral: true, side: 1 }, pushes: 0 };
function keepLensOffBeasts185(p) {
  const L = LENS185, cap = lens185.cap, opt = lens185.opt;
  if (beast && beast.alive && beast.root.visible && SEP.on && p.y < beast.pos.y + L.boarTop * BEAST_SCALE) {
    const sx = Math.sin(beast.facing), sz = Math.cos(beast.facing);
    cap.ax = beast.pos.x + sx * SEP.front * BEAST_SCALE; cap.az = beast.pos.z + sz * SEP.front * BEAST_SCALE;
    cap.bx = beast.pos.x + sx * SEP.back * BEAST_SCALE; cap.bz = beast.pos.z + sz * SEP.back * BEAST_SCALE;
    cap.r = SEP.r * BEAST_SCALE;
    if (Number.isFinite(cap.ax + cap.az + cap.bx + cap.bz) && capsuleClear(p, L.boarPad, cap) < 0) {
      opt.side = ((hunter.pos.x - beast.pos.x) * sz - (hunter.pos.z - beast.pos.z) * sx) >= 0 ? 1 : -1;
      const ox = p.x, oz = p.z;
      capsulePush(p, L.boarPad, cap, opt);
      if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lens185.pushes++;
    }
  }
  if (nushi && nushi.alive && nushi.root.visible && p.y < nushi.pos.y + L.nushiTop * (Number.isFinite(nushi.k219) ? nushi.k219 : 1)) {
    const c = nushi.capsule();
    if (c && Number.isFinite(c.ax + c.az + c.bx + c.bz) && capsuleClear(p, L.nushiPad, c) < 0) {
      const f = nushi.state.facing, sx = Math.sin(f), sz = Math.cos(f);
      opt.side = ((hunter.pos.x - nushi.x) * sz - (hunter.pos.z - nushi.z) * sx) >= 0 ? 1 : -1;
      const ox = p.x, oz = p.z;
      capsulePush(p, L.nushiPad, c, opt);
      if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lens185.pushes++;
    }
  }
  if (hunt182) hunt182.lensOff(p);
  if (oni220) oni220.lensOff(p);
  if (apex220) apex220.lensOff(p);
  if (lord326) lord326.lensOff(p);
  if (crab331) crab331.lensOff(p);
  if (serpent221) serpent221.lensOff(p);
  if (eagle222) eagle222.lensOff(p);
  if (area227) area227.lensOff(p);
  if (beast233) beast233.lensOff(p);
}
const TELL185 = { near: 15, rate: 1.8, moveK: 0.65, ease: 4.5, hold: 1.3, inCone: 0.42, letGo: 0.25, ndc: 0.85 };
const tell185 = { key: '', on: false, t: 0, acc: 0, x: 0, z: 0, n: 0, p: new THREE.Vector3() };
function tellNudge185(realDt) {
  const T = TELL185, s = tell185;
  let key = '', px = 0, py = 0, pz = 0;
  const bs = beast ? beast.state : '';
  if (beast && beast.alive && beast.root.visible && beast.noticed && (/Tell$/.test(bs) || bs === 'charging' || bs === 'feint98')) { key = bs === 'charging' || bs === 'feint98' ? 'chargeTell' : bs; px = beast.pos.x; py = beast.pos.y + 0.8 * BEAST_SCALE; pz = beast.pos.z; }
  else if (nushi && nushi.fighting && nushi.telling) { key = nushi.telling; px = nushi.x; py = nushi.pos.y + 0.9; pz = nushi.z; }
  else if (hihi && hihi.fighting && hihi.telling) { key = 'hihi:' + hihi.telling; px = hihi.x; py = hihi.pos.y + 1.1; pz = hihi.z; }
  else if (oni220 && oni220.fighting && oni220.telling) { key = 'oni:' + oni220.telling; px = oni220.x; py = oni220.y + 1.4; pz = oni220.z; }
  else if (apex220 && apex220.wolf.fighting && apex220.wolf.telling) { key = 'apex:' + apex220.wolf.telling; px = apex220.wolf.x; py = apex220.wolf.pos.y + 1.6; pz = apex220.wolf.z; }
  else if (serpent221 && serpent221.snake.fighting && serpent221.telling) { key = 'serpent:' + serpent221.telling; serpent221.headPoint(SERP221_P); px = SERP221_P.x; py = SERP221_P.y; pz = SERP221_P.z; }
  else if (eagle222 && eagle222.fighting && eagle222.telling) { key = 'eagle:' + eagle222.telling; eagle222.tellPoint(EAGLE222_P); px = EAGLE222_P.x; py = EAGLE222_P.y; pz = EAGLE222_P.z; }
  else if (area227 && area227.fighting && area227.telling) { key = 'gama:' + area227.telling; area227.tellPoint(AREA227_P); px = AREA227_P.x; py = AREA227_P.y; pz = AREA227_P.z; }
  else if (beast233 && beast233.fighting && beast233.telling) { key = 'stag:' + beast233.telling; beast233.tellPoint(BEAST233_P); px = BEAST233_P.x; py = BEAST233_P.y; pz = BEAST233_P.z; }
  if (key !== s.key) {
    s.key = key; s.on = false;
    if (key && !cam.lock && hunter.state !== 'dead' && !G.forging && Math.hypot(px - hunter.pos.x, pz - hunter.pos.z) < T.near) {
      s.p.set(px, py, pz).project(camera);
      if (!(s.p.z < 1 && Math.abs(s.p.x) < T.ndc && Math.abs(s.p.y) < 0.98)) { s.on = true; s.t = 0; s.acc = cam.turnAcc; s.n++; log(`tell185 ${key} off-screen: the lens turns to it`); }
    }
  }
  if (!s.on) return;
  s.t += realDt;
  if (!key || cam.lock || s.t > T.hold || cam.turnAcc - s.acc > T.letGo || hunter.state === 'dead') { s.on = false; return; }
  const want = Math.atan2(hunter.pos.x - px, hunter.pos.z - pz), vy = cam.yaw + (cam.occSwing || 0);
  const e = Math.atan2(Math.sin(want - vy), Math.cos(want - vy));
  if (!Number.isFinite(e) || Math.abs(e) < T.inCone) { s.on = false; return; }
  const m = T.rate * realDt * (hunter.state === 'move' ? T.moveK : 1);
  cam.yaw += Math.max(-m, Math.min(m, e * (1 - Math.exp(-T.ease * realDt))));
}
function win217(realDt) {
  const C = CAM217, s = cam217, H = hunter.pos;
  const ok = !!(beast && beast.alive && beast.root.visible && hunter.state !== 'dead' && !G.forging && !titleBlend && !uiOpen && !G.killCam);
  const bd = ok ? Math.hypot(beast.pos.x - H.x, beast.pos.z - H.z) : 99;
  if (ok && hunter.state === 'charge' && hunter.charge >= C.arm && bd < C.near) s.hold = C.hold;
  else s.hold = Math.max(0, (Number.isFinite(s.hold) ? s.hold : 0) - realDt);
  s.brk = Math.max(0, (Number.isFinite(s.brk) ? s.brk : 0) - realDt);
  const on = ok && bd < C.far && (s.hold > 0 || s.brk > 0);
  if (on && !s.live) { s.live = true; s.free = false; s.acc = cam.turnAcc; s.n++; }
  else if (!on && s.live) s.live = false;
  if (s.live && cam.turnAcc - s.acc > C.turnFree) s.free = true;
  const wx = springCD(s.w, s.live && !s.free ? 1 : 0, C.wRate, realDt);
  const w = Number.isFinite(wx) ? Math.max(0, Math.min(1, wx)) : 0;
  if (w < 1e-3) { s.w.x = Math.max(0, s.w.x); return 0; }
  const P = s.head, B = beast;
  if (B.p && B.p.Head) B.p.Head.getWorldPosition(P);
  else P.set(B.pos.x + Math.sin(B.facing) * 0.9 * BEAST_SCALE, B.pos.y + 0.9 * BEAST_SCALE, B.pos.z + Math.cos(B.facing) * 0.9 * BEAST_SCALE);
  if (!Number.isFinite(P.x + P.y + P.z)) P.set(B.pos.x, B.pos.y + 0.9 * BEAST_SCALE, B.pos.z);
  if (!s.free && s.live) {
    const want = Math.atan2(H.x - P.x, H.z - P.z) + 0.3 * (cam.lock ? 1 : cam.side || 1), vy = cam.yaw + (cam.occSwing || 0);
    const e = Math.atan2(Math.sin(want - vy), Math.cos(want - vy));
    if (Number.isFinite(e) && Math.abs(e) > C.turnDead) {
      const m = C.turnRate * realDt * w, d = Math.max(-m, Math.min(m, (e - Math.sign(e) * C.turnDead) * (1 - Math.exp(-4 * realDt))));
      if (Number.isFinite(d)) { cam.yaw += d; if (cam.lock && Number.isFinite(cam.lockYaw)) cam.lockYaw += d; }
    }
  }
  return w;
}
function aim217(a, w, realDt) {
  const C = CAM217, s = cam217, P = camera.position;
  let gx = 0, gy = 0;
  const dx = a.x - P.x, dz = a.z - P.z, lh = Math.hypot(dx, dz);
  if (w > 1e-3 && lh > 0.3) {
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)), tanX = tanV * (camera.aspect || 1.78);
    const a0 = Math.atan2(dx, dz), p0 = Math.atan2(a.y - P.y, lh);
    const hd = s.head, hh = Math.max(0.2, Math.hypot(hd.x - P.x, hd.z - P.z));
    const H = hunter.pos, ch = Math.max(0.2, Math.hypot(H.x - P.x, H.z - P.z));
    const eh = Math.atan2(Math.sin(Math.atan2(hd.x - P.x, hd.z - P.z) - a0), Math.cos(Math.atan2(hd.x - P.x, hd.z - P.z) - a0));
    const ec = Math.atan2(Math.sin(Math.atan2(H.x - P.x, H.z - P.z) - a0), Math.cos(Math.atan2(H.x - P.x, H.z - P.z) - a0));
    gx = fit217(eh, ec, Math.atan(C.headNdc * tanX), Math.atan(C.hunterNdc * tanX));
    const vh = Math.atan2(hd.y - P.y, hh) - p0, vc = Math.atan2(H.y + 1.3 - P.y, ch) - p0;
    gy = fit217(vh, vc, Math.atan(C.headNdcY * tanV), Math.atan(C.hunterNdcY * tanV));
    if (!Number.isFinite(gx)) gx = 0;
    if (!Number.isFinite(gy)) gy = 0;
  }
  ease217(s.sx, gx * w, realDt);
  ease217(s.sy, gy * w, realDt);
  if (Math.abs(s.sx.x) < 1e-4 && Math.abs(s.sy.x) < 1e-4) return;
  const ya = Math.atan2(dx, dz) + s.sx.x, pa = Math.max(-1.3, Math.min(1.3, Math.atan2(a.y - P.y, lh) + s.sy.x));
  const nx = P.x + Math.sin(ya) * lh, nz = P.z + Math.cos(ya) * lh, ny = P.y + Math.tan(pa) * lh;
  if (Number.isFinite(nx + ny + nz)) a.set(nx, ny, nz);
}
function ease217(sp, g, realDt) {
  const from = sp.x, to = springCD(sp, g, CAM217.rate, realDt), step = CAM217.maxRate * realDt;
  if (Math.abs(to - from) > step) { sp.x = from + Math.sign(to - from) * step; sp.v = 0; }
  if (!Number.isFinite(sp.x) || !Number.isFinite(sp.v)) { sp.x = 0; sp.v = 0; }
}
function fit217(e1, e2, l1, l2) {
  const lo = Math.max(e1 - l1, e2 - l2), hi = Math.min(e1 + l1, e2 + l2);
  if (lo <= hi) return Math.max(lo, Math.min(hi, 0));
  return (lo + hi) * 0.5;
}
const BANK187 = { on: !/[?&]bank187=0/.test(location.search), minLens: 2.3, steps: [0.15, 0.3, 0.45, 0.6], gain: 0.4, rate: 4, maxPitch: 1.15 };
const bank187 = { s: { x: 0, v: 0 }, goal: 0, n: 0 };
function bankLift187(pivot, dx, dz, want, p0, blocked, dt) {
  const K = BANK187, s = bank187;
  let goal = 0;
  const need = Math.min(want, FIX190.on ? FIX190.bankMin : K.minLens);
  if (K.on && !STEADY299.on && valley && !G.forging && Number.isFinite(p0 + want + blocked) && pivot.z > FIX181.gorgeIn && (blocked < need - 0.05 || s.s.x > 1e-3 || s.goal > 0)) {
    const occ = occlusionDistance(pivot, dx, dz, want, Math.tan(p0));
    if (occ >= need * Math.cos(p0) - 0.05) {
      const keep = valley.CAM174.hardLen;
      let bestD = 0, bestC = -1, c0 = 0;
      for (let i = -1; i < K.steps.length; i++) {
        const d = i < 0 ? 0 : K.steps[i], p = Math.min(Math.max(p0, K.maxPitch), p0 + d), c = Math.cos(p);
        if (!(c > 0.05)) break;
        const clr = Math.min(occ, valley.camClear(pivot, dx, dz, want * c, Math.tan(p))) / c;
        if (!Number.isFinite(clr)) continue;
        if (i < 0) c0 = clr;
        if (clr >= need - 0.05) { bestD = d; bestC = clr; break; }
        if (clr > bestC) { bestC = clr; bestD = d; }
      }
      goal = bestC >= need - 0.05 || bestC - c0 >= K.gain ? bestD : 0;
      valley.CAM174.hardLen = keep;
    }
  }
  if (goal > 0 && !(s.goal > 0)) s.n++;
  s.goal = goal;
  springCD(s.s, goal, K.rate, dt);
  if (!Number.isFinite(s.s.x) || s.s.x < 0) { s.s.x = Math.max(0, Number.isFinite(s.s.x) ? s.s.x : 0); s.s.v = 0; }
}
function underLens190(c, py, rise, t) {
  if (!FIX190.on || (c.top === undefined && !c.npc) || !Number.isFinite(py + rise + t)) return false;
  const top = c.top !== undefined ? c.top : heightAt(c.x, c.z) + FIX190.npcTop;
  return Number.isFinite(top) && top + FIX190.rockPad < py + 0.3 + Math.max(0, t) * rise;
}
function occlusionDistance(from, dx, dz, maxLen, rise) {
  let best = maxLen;
  for (const c of world.colliders) {
    if (c.low || c.prop || c === on327) continue;
    const fx = from.x - c.x, fz = from.z - c.z;
    const r = c.r + 0.35;
    const cc = fx * fx + fz * fz - r * r;
    if (cc < 0) continue;
    const b = fx * dx + fz * dz;
    const disc = b * b - cc;
    if (disc <= 0) continue;
    const t = -b - Math.sqrt(disc);
    if (rise !== undefined && underLens190(c, from.y, rise, t)) continue;
    if (c.thin || c.npc) {
      const ex = from.x + dx * maxLen - c.x, ez = from.z + dz * maxLen - c.z;
      if (ex * ex + ez * ez > r * r) continue;
    }
    if (t > 0 && t < best) best = t;
  }
  return best;
}
function sideRoom195(pivot, dx, dz, want, cp) {
  const S = GROUND195M.side, z = hunter.pos.z;
  if (!(z > S.zone[0] && z < S.zone[1]) || !(want * cp > S.min) || !Number.isFinite(want + cp)) return want;
  let t = want * cp;
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (const c of world.colliders) {
      if (c.low || c.prop || c.thin || c === on327 || !(c.r > S.big)) continue;
      const fx = pivot.x - c.x, fz = pivot.z - c.z, R = c.r + (GROUND200M.on ? GROUND200M.lens : S.clear);
      const b = fx * dx + fz * dz, cc = fx * fx + fz * fz - R * R;
      if (cc < 0) {
        if (GROUND200M.on && t > S.min + 0.05) {
          const ex = fx + dx * t, ez = fz + dz * t;
          if (ex * ex + ez * ez < R * R) { t = S.min; moved = true; }
        }
        continue;
      }
      const disc = b * b - cc;
      if (disc <= 0) continue;
      const s = Math.sqrt(disc), t1 = -b - s, t2 = -b + s;
      if (t > t1 && t < t2 && t1 > 0) { t = t1; moved = true; }
    }
    if (!moved) break;
  }
  if (!Number.isFinite(t)) return want;
  return Math.min(want, Math.max(t, S.min) / cp);
}
function crossesTrunk(from, dx, dz, a, b) {
  for (const c of world.colliders) {
    if (!c.thin) continue;
    const fx = from.x - c.x, fz = from.z - c.z, r = c.r + 0.35;
    const bb = fx * dx + fz * dz, disc = bb * bb - (fx * fx + fz * fz - r * r);
    if (disc <= 0) continue;
    const s = Math.sqrt(disc);
    if (-bb + s > a && -bb - s < b) return true;
  }
  return false;
}
function insideCollider(x, z) {
  for (const c of world.colliders) if (!c.low && !c.prop && c !== on327 && (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + 0.15) ** 2) return true;
  return false;
}
let hpLag = 1, stLag = 1, bossLag = 1;
const INV223 = { ids: null, n: null, got: undefined, sig: undefined };
let sig231 = NaN;
function sig231Changed() {
  if (!quest231) return false;
  const s = (Number.isFinite(quest231.sig) ? quest231.sig : 0) * 7 + (Number.isFinite(G.inv.sulphur231) ? G.inv.sulphur231 : 0);
  const ch = s !== sig231; sig231 = s; return ch;
}
function invChanged223(got, sig) {
  if (!INV223.ids) {
    INV223.ids = Object.keys(ITEMS).concat(Object.keys(CRITTER_ITEMS), Object.keys(HIHI_ITEMS), Object.keys(BRANCH_ITEMS), Object.keys(ONI_ITEMS), Object.keys(SERPENT_ITEMS), Object.keys(EAGLE_ITEMS), Object.keys(AREA227_ITEMS), Object.keys(BEAST233_ITEMS), LORD326_IDS, CRAB331_IDS, WILD236_IDS);
    INV223.n = new Float64Array(INV223.ids.length).fill(NaN);
  }
  let ch = got !== INV223.got || !(sig === INV223.sig || (sig !== sig && INV223.sig !== INV223.sig));
  INV223.got = got; INV223.sig = sig;
  const ids = INV223.ids, n = INV223.n;
  for (let i = 0; i < ids.length; i++) { const v = G.inv[ids[i]] || 0; if (v !== n[i]) { n[i] = v; ch = true; } }
  return ch;
}
function updateHUD(dt) {
  const hp = hunter.hp / hunter.maxHp, st = hunter.st / hunter.maxSt;
  hpLag = Math.max(hp, hpLag - dt * 0.35);
  stLag = Math.max(st, stLag - dt * 0.6);
  $('hp').querySelector('.fill').style.transform = `scaleX(${hp})`;
  $('hp').querySelector('.lag').style.transform = `scaleX(${hpLag})`;
  $('hp').classList.toggle('low', hp < 0.3 && hp > 0);
  $('st').querySelector('.fill').style.transform = `scaleX(${st})`;
  $('st').querySelector('.lag').style.transform = `scaleX(${stLag})`;
  const b = beast.alive ? beast.hp / beast.maxHp : 0;
  bossLag = Math.max(b, bossLag - dt * 0.3);
  if (b >= bossLag) bossLag = b;
  $('boss').querySelector('.fill').style.transform = `scaleX(${b})`;
  $('boss').querySelector('.lag').style.transform = `scaleX(${bossLag})`;
  if (R98.hunt && beast.alive && beast.noticed && G.huntActive) { R98.hunt.gt += dt; R98.hunt.fightT += dt; } else if (R98.hunt && G.huntActive) R98.hunt.gt += dt;
  const stgBar = R98.bar || (R98.bar = $('boss').querySelector('.stg')), stgFill = R98.fill || (R98.fill = stgBar && stgBar.querySelector('.sfill'));
  if (stgBar) {
    R98.flash = Math.max(0, (R98.flash || 0) - dt / 0.45);
    const sk = REMATCH98.on && beast.alive ? Math.max(R98.flash > 0 ? 1 : 0, Math.min(1, (beast.stagger || 0) / BEAST.staggerAt)) : 0;
    const sv = sk.toFixed(3);
    if (R98.sv !== sv) { R98.sv = sv; stgFill.style.transform = `scaleX(${sv})`; }
    const rd = R98.flash > 0 || sk >= 0.75;
    if (R98.rd !== rd) { R98.rd = rd; stgBar.classList.toggle('ready', rd); }
    const vis = !!REMATCH98.on;
    if (R98.vis !== vis) { R98.vis = vis; stgBar.style.display = vis ? '' : 'none'; }
  }
  if (!beast.alive && bossLag <= 0.001) $('boss').style.display = 'none';
  else if (beast.alive && beast.pos.distanceTo(hunter.pos) > 40) $('boss').style.display = 'none';
  if (hunt170) hunt170.bossHud(dt);
  {
    const nm = R98.nameEl || (R98.nameEl = $('boss').querySelector('.name'));
    R98.nameT = (R98.nameT || 0) - dt;
    if (nm && !(R98.nameT > 0)) {
      R98.nameT = 0.25;
      const cur = nm.textContent, want = beast.old234 ? OLD234.name : beast.tempered ? TEMPER203.name : BEAST.name;
      if (cur !== want && (cur === BEAST.name || cur === TEMPER203.name)) nm.textContent = want;
    }
  }
  HUD.invT = Math.max(0, HUD.invT - dt);
  if (keys.has('KeyI')) HUD.invT = Math.max(HUD.invT, 0.4);
  HUD.gotT = Math.max(0, HUD.gotT - dt);
  const got = HUD.gotT > 0 ? HUD.got : null;
  questUI.update(dt);
  if (quest231) quest231.update(dt);
  if (ura332) ura332.update(dt);
  if (invChanged223(got, questUI.sig) | sig231Changed()) {
    const invIds = Object.keys(ITEMS).concat(Object.keys(CRITTER_ITEMS).filter((id) => G.inv[id] > 0), Object.keys(HIHI_ITEMS).filter((id) => G.inv[id] > 0), Object.keys(BRANCH_ITEMS).filter((id) => G.inv[id] > 0), Object.keys(ONI_ITEMS).filter((id) => G.inv[id] > 0), Object.keys(SERPENT_ITEMS).filter((id) => G.inv[id] > 0), Object.keys(EAGLE_ITEMS).filter((id) => G.inv[id] > 0), LORD326_IDS.filter((id) => G.inv[id] > 0), CRAB331_IDS.filter((id) => G.inv[id] > 0), Object.keys(AREA227_ITEMS).filter((id) => G.inv[id] > 0), Object.keys(BEAST233_ITEMS).filter((id) => G.inv[id] > 0), WILD236_IDS.filter((id) => G.inv[id] > 0), quest231 ? QUEST231_IDS.filter((id) => G.inv[id] > 0) : [], TRAP264.on ? TRAP264_IDS.filter((id) => G.inv[id] > 0) : [], NIGHT279.on ? NIGHT279_IDS.filter((id) => G.inv[id] > 0) : []);
    $('inv').innerHTML = '<small>素材</small>' + invIds.map((id) =>
      `<div class="${id === got ? 'got' : G.inv[id] ? '' : 'none'}"><span>${ITEMS[id].short}</span><b>${G.inv[id]}</b></div>`).join('') + questUI.invHtml() + (quest231 ? quest231.invHtml() : ''); 
  }
  const showInv = !G.forging && (HUD.invT > 0 || hunter.pos.distanceTo(LAYOUT.anvil) < 6 || (field218 && field218.forgeDist(hunter.pos.x, hunter.pos.z) < 6));
  $('inv').classList.toggle('show', showInv);
  if (HUD108.on) updateHints108(dt, st);
  else {
    if (G.huntActive && G.kills === 0) HUD.helpT += dt;
    const helpMode = SETTINGS.help || 'auto';
    $('help').classList.toggle('hide', !(helpMode === 'on' || (helpMode === 'auto' && G.kills === 0 && HUD.helpT < HELP_AUTO_S)));
  }
  if (cam.lock) {
    if (!lockMark.parentNode) labels.appendChild(lockMark);
    lockMark.style.display = '';
    project(tmpA.copy(LK181.p).setY(LK181.p.y + LK181.h), lockMark);
  } else lockMark.style.display = 'none';
  updateThreat();
  const ob = objective181(field218 ? field218.objective(objective()) : objective(), dt);
  if (ob.text !== HUD.obText) { HUD.obText = ob.text; $('objText').innerHTML = ob.text; HUD.obT = 5; }
  HUD.obT = Math.max(0, HUD.obT - dt);
  const obDim = HUD.obT <= 0;
  if (obDim !== HUD108.obDim) { HUD108.obDim = obDim; $('objective').classList.toggle('dim', obDim); }
  let mark = null;
  let markWant = 0;
  if (ob.target) {
    const d = hunter.pos.distanceTo(ob.target);
    let beastSeen = false;
    if (ob.label === '気配' && beast.alive && beast.root.visible && hunter.pos.distanceTo(beast.pos) < 45) {
      tmpT.copy(beast.pos).setY(beast.pos.y + 0.8 * BEAST_SCALE).project(camera);
      beastSeen = tmpT.z < 1 && Math.abs(tmpT.x) < 0.95 && Math.abs(tmpT.y) < 0.95;
    }
    markWant = beastSeen ? 0 : THREE.MathUtils.clamp((d - 4) / 36, 0.15, 0.7);
    HUD.markOp += (markWant - HUD.markOp) * (1 - Math.exp(-6 * dt));
    if (HUD.markOp > 0.02 || markWant > 0) {
      if (!marker.parentNode) $('labels').appendChild(marker);
      marker.style.display = '';
      marker.style.opacity = HUD.markOp.toFixed(2);
      mark = project(tmpA.copy(ob.target).setY(heightAt(ob.target.x, ob.target.z) + 2.5), marker, true);
      const label = `${ob.label} ${Math.round(d)}m`;
      const span = marker.querySelector('span');
      if (span.textContent !== label) span.textContent = label;
    } else marker.style.display = 'none';
  } else { marker.style.display = 'none'; HUD.markOp = 0; }
  let prompt = '';
  const carve81 = carvePrompt81();
  updateCarveLabel81(carve81 === 'near' ? null : carve81);
  updateCards81(dt);
  let use227w = null, pick227 = null;
  if (!uiOpen && !G.forging) {
    if (dive330 && LIVE330.under) prompt = dive330.prompt();
    else if (boat248 && boat248.aboard) prompt = boat248.prompt();
    else if (mount238 && mount238.riding && (!FIX256.on || hunter.state === 'ride238')) prompt = mount238.prompt();
    else if (fish223 && fish223.busy) { prompt = fish223.prompt(); if (FISH227.on) use227w = fishUse227(fish223.phase); }
    else if (carve81 === 'near') prompt = '<kbd>F</kbd> 解体する';
    else if (FISH227.on && (pick227 = fGather227())) { const o227 = fOther227(); if (o227 && FIX252.on) FIX252.n.fBoth++; prompt = fPrompt227(pick227, o227); use227w = pick227.use; }
    else if (nearestLoot(2.6)) prompt = '<kbd>F</kbd> 拾う';
    else if (trap264 && trap264.placing) prompt = trap264.prompt();
    else if (boat248 && boat248.near()) prompt = boat248.prompt();
    else if (mount238 && mount238.near()) prompt = mount238.prompt();
    else if (hunter.pos.distanceTo(LAYOUT.anvil) < 3) prompt = '<kbd>F</kbd> 鍛冶台を使う' + (trap264 ? trap264.benchHint() : '');
    else if (quest231 && quest231.prompt()) prompt = quest231.prompt();
    else if (trap264 && trap264.prompt()) prompt = trap264.prompt();
    else if (hound269 && hound269.prompt()) prompt = hound269.prompt();
    else if (bow275 && bow275.prompt()) prompt = bow275.prompt();
    else if (night279 && night279.prompt()) prompt = night279.prompt();
    else if (field218 && field218.prompt()) prompt = field218.prompt() + (fish223 && !(cook286 && cook286.owns) ? fish223.restHint() : '');
    else if (story218 && story218.prompt()) prompt = story218.prompt();
    else if (story223 && story223.prompt()) prompt = story223.prompt();
    else if (valley && valley.prompt()) prompt = valley.prompt();
    else if (fish223 && fish223.idlePrompt()) prompt = fish223.idlePrompt();
    else if (world && world.sign74 && !hunter.busy && !(beast && beast.state === 'dead') && world.sign74.nearest(hunter.pos)) prompt = '<kbd>F</kbd> 調べる';
  }
  if (prompt) { if (touch363 && touch363.on) prompt = prompt363(prompt); else if (set338) prompt = set338.html(prompt); }
  if (touch363) touch363.tick(dt);
  $('prompt').style.display = prompt ? 'block' : 'none';
  if (prompt && $('prompt').innerHTML !== prompt) $('prompt').innerHTML = prompt;
  else if (!prompt && FIX256.on && $('prompt').innerHTML) $('prompt').innerHTML = '';
  if (FISH227.on) fLight227(pick227 && pick227.kind === 'loot' && F227.n > 1 ? pick227.it.el : null);
  const use = $('tUse'), useLabel = use227w !== null ? (prompt ? use227w : '') : !prompt ? '' : prompt.includes('馬を降りる') ? '降りる' : prompt.includes('馬に乗る') ? '乗る' : prompt.includes('釣る') ? '釣る' : prompt.includes('合わせる') ? '合わせ' : prompt.includes('巻く') ? '巻く' : prompt.includes('焼いている') ? '' : prompt.includes('解体') ? '解体' : prompt.includes('拾う') ? '拾う' : prompt.includes('話す') ? '話す' : prompt.includes('採掘') ? '採掘' : prompt.includes('休めない') ? '' : prompt.includes('休む') ? '休む' : prompt.includes('鍛冶') ? '鍛冶' : use363(prompt);
  if (use.textContent !== useLabel) use.textContent = useLabel;
  use.style.display = useLabel ? '' : 'none';
  if (SEAFIN335.on && DIVE330.on) { const sw = hunter.state === 'swim' && !uiOpen; if (sw !== touch335.shown) { touch335.shown = sw; const a = $('tDive335'), b = $('tRise335'); if (a) a.style.display = sw ? '' : 'none'; if (b) b.style.display = sw ? '' : 'none'; if (!sw) { touch335.dive = false; touch335.rise = false; } } }
  const icons = [], boss181 = bossNear181();
  G.loot.forEach((it, order) => {
    if (it.picked || !it.landed) return;
    const dl = camera.position.distanceTo(it.to);
    tmpA.copy(it.to).setY(it.to.y + 1.4).project(camera);
    if (boss181 || !(dl < ROAD177.lootR) || !(tmpA.z < 1) || Math.abs(tmpA.x) > 1.1 || Math.abs(tmpA.y) > 1.1) { if (it.el.style.display !== 'none') it.el.style.display = 'none'; it.offX = undefined; return; }
    it.el.style.display = '';
    const p = project(tmpA.copy(it.to).setY(it.to.y + 1.4), it.el);
    if (p) icons.push(Object.assign(p, { it, order }));
    else it.offX = undefined;
    it.el.classList.toggle('far', hunter.pos.distanceTo(it.to) > 2.6);
  });
  spreadIcons(icons, mark, dt);
  if (dive330) { const e3 = camera.matrixWorld.elements; dive330.hud(dt, tmpB.set(hunter.pos.x + e3[0] * 0.8, hunter.pos.y + 1.25, hunter.pos.z + e3[2] * 0.8)); }
  for (const f of G.floats) {
    f.t += dt;
    project(tmpA.copy(f.pos).setY(f.pos.y + f.t * 0.9), f.el);
    f.el.style.opacity = String(Math.max(0, 1 - Math.max(0, f.t - 0.5) / 0.5));
    if (f.t > 1) f.el.remove();
  }
  G.floats = G.floats.filter((f) => f.t <= 1);
  const v = $('vignette');
  v.style.opacity = String(Math.max(hunter.hp / hunter.maxHp < 0.3 ? 0.25 : 0, Number(v.style.opacity || 0) - dt * 2.5));
  if (G.banner > 0) { G.banner -= dt; if (G.banner <= 0) { $('banner').style.opacity = 0; if (N340.on) { N340.until = performance.now() + N340.fade; setTimeout(stack340q, N340.fade + 30); } } }
  if (N340.dirty) stack340();
}
const SWFX238 = { p: new THREE.Vector3(), hint: 0, hintSeen: false, camW: 0, lifts: 0 };
window.__swim238 = () => ({ ...swimInfo238(), state: hunter ? hunter.state : null, camW: +SWFX238.camW.toFixed(2), lifts: SWFX238.lifts });
if (SWIM238.on) {
  const hl = document.querySelector('#help br');
  if (hl) hl.insertAdjacentHTML('afterend', '<span class="more299">深い水では泳ぐ（<kbd>Shift</kbd>で速く・<kbd>Space</kbd>でひとかき' + (DIVE330.on ? '・<kbd>C</kbd>でもぐり<kbd>Space</kbd>で浮く' : '') + '）<br></span>');
  for (const tb of document.querySelectorAll('.keys108 table, #titleHelp table')) {
    const row = tb.querySelector('tr');
    if (row) row.insertAdjacentHTML('afterend', '<tr><td>泳ぐ</td><td>深い水では泳ぐ（Shiftで速く、スタミナを使う）' + (DIVE330.on ? '。Cを押す間もぐり、Spaceで浮く' : '') + '</td></tr>');
  }
}
function swimEvent238(e) {
  if (!Number.isFinite(e.x + e.z + e.W)) return;
  const k = Number.isFinite(e.k) ? e.k : 1, gorge = e.z > 120, P = SWFX238.p.set(e.x, e.W + 0.04, e.z);
  const ring = e.kind === 'stroke' ? 0.3 + 0.5 * k : e.kind === 'out' ? 0.7 : 1.2;
  const n = e.kind === 'stroke' ? 3 + Math.round(4 * k) : e.kind === 'out' ? 4 : 9 + Math.round(5 * k);
  if (gorge) { if (valley) valley.swimRing238(e.x, e.z, ring); }
  else swimFx238(e.x, e.z, e.W, n, ring);
  particles.burst('spray', P, Math.max(2, Math.round(n * 0.6)), { speed: 1.2 + 0.6 * k, up: 1.4 + 0.6 * k, spread: 0.35, size: 0.36 });
  if (e.kind === 'stroke') sfx.swimStroke238(k, !!e.fast, !!e.tired);
  else if (e.kind === 'surge') sfx.swimStroke238(1.3, true, false);
  else if (e.kind === 'enter') { sfx.swimEnter238(k); if (!SWFX238.hintSeen) SWFX238.hint = 7; }
  else if (e.kind === 'out') {
    sfx.swimOut238(k);
    P.set(hunter.pos.x, Math.max(e.W, hunter.pos.y) + 1.0, hunter.pos.z);
    particles.burst('spray', P, 6, { speed: 0.5, up: 0.2, spread: 0.3, size: 0.3 });
  }
}
function updateHints108(dt, st) {
  const mode = SETTINGS.help || 'auto';
  const playing = started && !uiOpen && !G.forging;
  const intro286 = mode === 'auto' && HUD108.fresh && !cook286?.restSpitVisible;
  if (playing && intro286 && HUD108.firstT < HUD108.firstS) {
    HUD108.firstT += dt;
    if (HUD108.firstT >= HUD108.firstS) saveSettings({ hints108: 1 });
  }
  if (HUD108.open) { HUD108.openT -= dt; if (HUD108.openT <= 0) HUD108.open = false; }
  const self252 = mode === 'on' || (intro286 && started && HUD108.firstT < HUD108.firstS);
  const full = HUD108.open || (self252 && !(FIX252.on && HUD108.h252));
  const brief = full && !HUD108.open && mode === 'auto';
  if (full && brief !== HUD108.brief) { HUD108.brief = brief; $('help').classList.toggle('brief', brief); }
  if (full !== HUD108.full) { HUD108.full = full; $('help').classList.toggle('hide', !full); }
  const keyHide = full || mode === 'off';
  if (keyHide !== HUD108.keyHide) { HUD108.keyHide = keyHide; $('helpKey108').classList.toggle('hide', keyHide); }
  const fight = G.huntActive && beast.alive && beast.root.visible && beast.noticed;
  if (fight && playing) HUD108.fightT += dt;
  let h = '';
  if (playing && hunter.state !== 'dead' && mode !== 'off') {
    if (hunter.state === 'charge') h = HINT108.release;
    else if (fight && beast.state === 'chargeTell' && hunter.pos.distanceTo(beast.pos) < 30) h = HINT108.dodge;
    else if (fight && (HUD108.fresh || G.kills === 0) && HUD108.fightT < HUD108.learnS && !full) h = HINT108.swing;
    else if (SWFX238.hint > 0 && hunter.state === 'swim') { h = touch363 && touch363.on ? (dive330 ? '端まで倒すと速く泳ぐ　「潜る」と「浮く」は押している間だけ' : '端まで倒すと速く泳ぐ（スタミナを使う）　「回避」でひとかき') : dive330 ? '泳いでいる　<kbd>Shift</kbd> 速く泳ぐ　<kbd>C</kbd> 押している間もぐる（深い所で）　<kbd>Space</kbd> 浮く・ひとかき' : '泳いでいる　<kbd>Shift</kbd> 速く泳ぐ（スタミナを使う）　<kbd>Space</kbd> ひとかき'; SWFX238.hint -= dt; if (SWFX238.hint <= 0) SWFX238.hintSeen = true; }
  }
  if (h !== HUD108.hint) {
    HUD108.hint = h;
    const el = $('hint108');
    if (h) el.innerHTML = h;
    el.classList.toggle('on', !!h);
    el.classList.toggle('warn', h === HINT108.dodge);
  }
  const stFull = st >= 0.999 && stLag >= 0.999;
  if (stFull !== HUD108.stFull) { HUD108.stFull = stFull; $('st').classList.toggle('full', stFull); }
}
const DRAW105 = { on: new URLSearchParams(location.search).get('draw105') !== '0', padK: 1.15, pad: 0.75, below: 12, rescan: 90, mirrorDist: 70, cut: 0, scanned: 0 };
let shade362 = 0;
const d105 = {
  list: [], off: [], keep: new Set(), scanIn: 0, mirror: false,
  fr: new THREE.Frustum(), mfr: new THREE.Frustum(), pm: new THREE.Matrix4(), s: new THREE.Sphere(), t: new THREE.Sphere(),
};
function d105Keep(o) { d105.keep.add(o); }
function d105Collect(o) {
  if (o.isMesh && o.castShadow && o.frustumCulled && !o.isSkinnedMesh && !d105.keep.has(o)) d105.list.push(o);
}
function d105Hits(cx, cy, cz, r, len) {
  const n = Math.min(24, Math.max(1, Math.ceil(len / Math.max(0.5, r))));
  const d = len / n, t = d105.t, A = SUN_AXIS_Z;
  t.radius = Math.sqrt(r * r + d * d * 0.25);
  for (let i = 0; i <= n; i++) {
    t.center.set(cx - A.x * d * i, cy - A.y * d * i, cz - A.z * d * i);
    if (d105.fr.intersectsSphere(t) || (d105.mirror && d105.mfr.intersectsSphere(t))) return true;
  }
  return false;
}
function shadowCull105() {
  DRAW105.cut = 0; PERF123.small = 0;
  if (!DRAW105.on || !sun.castShadow || !renderer.shadowMap.enabled || !(SUN_AXIS_Z.y > 0.05)) return;
  if (--d105.scanIn <= 0) {
    d105.scanIn = DRAW105.rescan; d105.list.length = 0; d105.keep.clear();
    hunter.root.traverse(d105Keep); beast.root.traverse(d105Keep);
    if (PHONE362.on) { d105.scanIn = PHONE362.caster.scan; walk362(d105Collect); } else
    scene.traverse(d105Collect);
    DRAW105.scanned = d105.list.length;
  }
  camera.updateMatrixWorld();
  d105.pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  d105.fr.setFromProjectionMatrix(d105.pm);
  const wx = LAYOUT.clearing.x - 4.5, wz = LAYOUT.clearing.z + 2.5;
  d105.mirror = Math.hypot(camera.position.x - wx, camera.position.z - wz) < DRAW105.mirrorDist;
  if (d105.mirror) {
    const wy = heightAt(wx, wz);
    for (let i = 0; i < 6; i++) {
      const a = d105.fr.planes[i], b = d105.mfr.planes[i];
      b.normal.set(a.normal.x, -a.normal.y, a.normal.z); b.constant = a.constant + 2 * wy * a.normal.y;
    }
  }
  const box = LIGHT.shadowBox, tp = sun.target.position, ground = Math.min(hunter.pos.y, camera.position.y) - DRAW105.below;
  const s = d105.s, off = d105.off, list = d105.list;
  if (!Number.isFinite(ground)) return;
  const small = PERF123.on && PERF123.low, lens = camera.position;
  const k2 = PERF123.casterK * PERF123.casterK, near2 = PERF123.casterNear * PERF123.casterNear;
  let nSmall = 0;
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    if (!o.castShadow) continue;
    const g = o.geometry;
    if (!o.isInstancedMesh && g.boundingSphere === null) g.computeBoundingSphere();
    const bs = o.isInstancedMesh ? o.boundingSphere : g.boundingSphere;
    if (!bs) continue;
    s.copy(bs).applyMatrix4(o.matrixWorld);
    const r = s.radius * DRAW105.padK + DRAW105.pad;
    if (!Number.isFinite(r) || !Number.isFinite(s.center.y)) continue;
    if (small) {
      const ex = s.center.x - lens.x, ey = s.center.y - lens.y, ez = s.center.z - lens.z, d2 = ex * ex + ey * ey + ez * ez;
      if (d2 > near2 && s.radius * s.radius < k2 * d2) { o.castShadow = false; off.push(o); nSmall++; continue; }
    }
    const dx = s.center.x - tp.x, dy = s.center.y - tp.y, dz = s.center.z - tp.z;
    if (Math.abs(dx * SUN_AXIS_X.x + dy * SUN_AXIS_X.y + dz * SUN_AXIS_X.z) > box + r) continue;
    if (Math.abs(dx * SUN_AXIS_Y.x + dy * SUN_AXIS_Y.y + dz * SUN_AXIS_Y.z) > box + r) continue;
    const len = Math.min(160, Math.max(0, s.center.y + r - ground) / SUN_AXIS_Z.y);
    if (d105Hits(s.center.x, s.center.y, s.center.z, r, len)) continue;
    o.castShadow = false; off.push(o);
  }
  DRAW105.cut = off.length;
  PERF123.small = nSmall;
}
function shadowRestore105() {
  const off = d105.off;
  for (let i = 0; i < off.length; i++) off[i].castShadow = true;
  off.length = 0;
}
const PREWARM92 = { on: new URLSearchParams(location.search).get('prewarm92') !== '0', sceneMs: 0, compileMs: 0, craftMs: 0, programs: 0, shown: 0 };
function prewarmScene92() {
  const t0 = performance.now(), p0 = renderer.info.programs.length;
  const shown = [], culled = [], cast = [];
  scene.traverse((o) => {
    if (o.isLight) return;
    if (!o.visible && !o.getObjectByProperty('isLight', true)) { o.visible = true; shown.push(o); }
    if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.frustumCulled) { o.frustumCulled = false; culled.push(o); }
    if (PERF123.on && o.isMesh && o.userData.mush52 && !o.castShadow) { o.castShadow = true; cast.push(o); }
  });
  const draw = renderer.render;
  let compiled = false;
  const first92 = function (s, c) {
    if (s === scene && !compiled) {
      compiled = true;
      const t = performance.now(); renderer.compile(scene, camera); PREWARM92.compileMs = Math.round(performance.now() - t);
      if (PERF123.on) { mirrorWarm123(draw, true); renderer.render = first92; }
    }
    return draw.call(this, s, c);
  };
  renderer.render = first92;
  try { post.render(scene, camera); } catch (e) { log('prewarm92 render failed: ' + e.message); }
  renderer.render = draw;
  mark134('full frame');
  if (PERF123.on) PERF123.mirrorDrawn = mirrorWarm123(draw, false);
  if (!post.enabled && !PERF123.on) {
    const t = performance.now(), p1 = renderer.info.programs.length;
    const cp = camera.position.clone(), cq = camera.quaternion.clone();
    let caught = false;
    renderer.render = function (s, c) {
      if (s === scene && c !== camera && !caught) {
        caught = true;
        const tagged = [];
        scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && !o.children.length && o.layers.test(c.layers)) tagged.push(o); });
        for (const o of tagged) renderer.compile(o, c, scene);
      }
      return draw.call(this, s, c);
    };
    try {
      const wx = LAYOUT.clearing.x - 4.5, wz = LAYOUT.clearing.z + 2.5, wy = heightAt(wx, wz);
      camera.position.set(wx, wy + 3.5, wz - 7);
      camera.lookAt(wx, wy, wz);
      camera.updateMatrixWorld();
      world.renderMirror(renderer, camera);
    } catch (e) { log('prewarm92 mirror warm failed: ' + e.message); }
    renderer.render = draw;
    camera.position.copy(cp); camera.quaternion.copy(cq); camera.updateMatrixWorld();
    PREWARM92.mirrorMs = Math.round(performance.now() - t);
    PREWARM92.mirrorPrograms = renderer.info.programs.length - p1;
  }
  for (const o of shown) o.visible = false;
  for (const o of culled) o.frustumCulled = true;
  for (const o of cast) o.castShadow = false;
  PREWARM92.shown = shown.length;
  PREWARM92.programs = renderer.info.programs.length - p0;
  PREWARM92.sceneMs = Math.round(performance.now() - t0);
}
const PERF123 = {
  on: new URLSearchParams(location.search).get('perf123') !== '0',
  low: QUALITY.level === 'low',
  casterK: PHONE362.on ? PHONE362.caster.k : 0.04,
  casterNear: PHONE362.on ? PHONE362.caster.near : 8,
  mirrorEvery: 3,
  mirrorFar: 60,
  froth: false, spawnMs: 0, mirrorSet: 0, mirrorDrawn: false, mirrorMs: 0, small: 0,
};
const p123Only = { list: [], traverse(f) { for (let i = 0; i < this.list.length; i++) f(this.list[i]); }, traverseVisible() {} };
function seed123() {
  if (!PERF123.on) return;
  try {
    if (typeof beast.froth75 === 'function') { beast.froth75(0, 1); PERF123.froth = !!beast.b75froth; }
  } catch (e) { log('perf123 froth failed: ' + e.message); }
  try {
    const t = performance.now(), cp = Math.cos(cam.pitch);
    const lens = new THREE.Vector3(cam.target.x + Math.sin(cam.yaw) * cp * cam.dist, cam.target.y + Math.sin(cam.pitch) * cam.dist + 0.3, cam.target.z + Math.cos(cam.yaw) * cp * cam.dist);
    world.update(0, hunter.pos, lens);
    PERF123.spawnMs = Math.round(performance.now() - t);
  } catch (e) { log('perf123 spawn squares failed: ' + e.message); }
}
function mirrorWarm123(draw, compileOnly) {
  const t = performance.now(), back = renderer.render;
  const cp = camera.position.clone(), cq = camera.quaternion.clone();
  let reached = false;
  renderer.render = function (s, c) {
    if (s !== scene || c === camera) return draw.call(this, s, c);
    reached = true;
    if (!compileOnly) return draw.call(this, s, c);
    const list = p123Only.list;
    list.length = 0;
    scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.layers.test(c.layers)) list.push(o); });
    try { renderer.compile(p123Only, c, scene); } finally { PERF123.mirrorSet = list.length; list.length = 0; }
    return undefined;
  };
  try {
    const wx = LAYOUT.clearing.x - 4.5, wz = LAYOUT.clearing.z + 2.5, wy = heightAt(wx, wz);
    camera.position.set(wx, wy + 3.5, wz - 7);
    camera.lookAt(wx, wy, wz);
    camera.updateMatrixWorld();
    for (let i = 0; i < 4 && !reached; i++) world.renderMirror(renderer, camera);
  } catch (e) { log('perf123 mirror warm failed: ' + e.message); }
  renderer.render = back;
  camera.position.copy(cp); camera.quaternion.copy(cq); camera.updateMatrixWorld();
  PERF123.mirrorMs += Math.round(performance.now() - t);
  return reached;
}
function prewarmCraft92() {
  const t0 = performance.now();
  try {
    for (const it of Object.keys(ITEMS)) craftUI.thumb(it);
    craftUI.open();
    craftUI.close();
    if (OIKAKU261.on) craftUI.warm([OIKAKU260.blade]);
  } catch (e) { log('prewarm92 craft failed: ' + e.message); }
  PREWARM92.craftMs = Math.round(performance.now() - t0);
  log(`prewarm92: ${PREWARM92.programs} programs, ${PREWARM92.shown} hidden shown, scene ${PREWARM92.sceneMs} ms, smithing ${PREWARM92.craftMs} ms`);
}
const LOAD134 = {
  on: new URLSearchParams(location.search).get('load134') !== '0',
  wait: ['link', 'block'].includes(new URLSearchParams(location.search).get('load134')) ? new URLSearchParams(location.search).get('load134') : 'poll',
  poll: 100,
  ask: 16,
  pollFor: 150,
  weight: 6,
  creep: 14,
  creepTo: 0.8,
  heavyFirst: false,
  group: 6,
  chunk: 96,
  ahead: 4,
  slice: 40,
  batch: 14,
  run: 400,
  expect: QUALITY.level === 'low' ? 216 : 174,
  frameMax: 250,
  at: { assets: 0, world: 0.06, life: 0.11, light: 0.16, draw: 0.84, forge: 0.95 },
  text: { assets: '素材を運んでいます', world: '森を育てています', life: '獣を起こしています', light: '光を整えています', last: '光を整えています　あと少し', draw: '木々に色をのせています', forge: '鍛冶場に火を入れています', done: '準備完了' },
};
const load134 = { marks: [], timeline: [], yields: 0, parallel: null, sent: 0, mirrorSent: 0, linked: 0, tf: 0, programs: 0, materials: 0, batches: 0, waitMs: 0, pollMs: 0, unfinished: 0, linkMax: 0, linkWorst: '', drawMs: 0, longest: '', p: 0, text: '' };
const l134El = { fill: $('l134fill'), step: $('l134step'), pct: $('l134pct'), box: $('load134') };
window.__load134 = { LOAD134, state: load134, marks: load134.marks };
function mark134(name) { load134.marks.push([name, Math.round(performance.now())]); }
function step134(p, text) {
  if (!LOAD134.on || !l134El.fill) return;
  const k = Math.max(load134.p, Math.min(1, Number.isFinite(p) ? p : 0));
  if (k !== load134.p) {
    load134.p = k;
    l134El.fill.style.transform = `scaleX(${k.toFixed(4)})`;
    const pc = Math.floor(k * 100);
    if (l134El.pct) l134El.pct.textContent = pc + '%';
    if (l134El.box) l134El.box.setAttribute('aria-valuenow', String(pc));
  }
  if (text && text !== load134.text) { load134.text = text; if (l134El.step) l134El.step.textContent = text; }
}
const chan134 = new MessageChannel(), queue134 = [];
chan134.port1.onmessage = () => { const f = queue134.shift(); if (f) f(); };
function task134(f) { queue134.push(f); chan134.port2.postMessage(0); }
function frame134() {
  if (!LOAD134.on) return undefined;
  load134.yields++;
  return new Promise((resolve) => {
    let done = false;
    const go = () => { if (!done) { done = true; resolve(); } };
    if (document.hidden) { task134(go); return; }
    requestAnimationFrame(function paint134() { task134(go); });
    setTimeout(go, LOAD134.frameMax);
  });
}
function wait134(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
const some134 = { list: [], traverse(f) { for (let i = 0; i < this.list.length; i++) f(this.list[i]); }, traverseVisible() {} };
function send134(objs, at, cam) {
  const progs = renderer.info.programs, p0 = progs.length, L = some134.list;
  while (at < objs.length && progs.length - p0 < LOAD134.group) {
    L.length = 0;
    for (let k = 0; k < LOAD134.chunk && at < objs.length; k++) L.push(objs[at++]);
    try { renderer.compile(some134, cam, scene); } finally { L.length = 0; }
  }
  return at;
}
async function link134(keep) {
  const progs = renderer.info.programs, A = LOAD134.at;
  while (load134.linked < progs.length - keep) {
    const p = progs[load134.linked++], tp = performance.now();
    try { p.getUniforms(); } catch (e) { log('load134 link failed: ' + e.message); }
    const now = performance.now();
    if (now - tp > load134.linkMax) { load134.linkMax = Math.round(now - tp); load134.linkWorst = (p.name || p.type || '') + ' #' + (load134.linked - 1); }
    if (now - load134.tf >= LOAD134.slice) {
      step134(A.light + (A.draw - A.light) * Math.min(0.99, load134.linked / LOAD134.expect));
      await frame134();
      load134.tf = performance.now();
    }
  }
}
function mirrorReach134(draw, fn) {
  const back = renderer.render, cp = camera.position.clone(), cq = camera.quaternion.clone();
  let reached = false;
  renderer.render = function (s, c) {
    if (s !== scene || c === camera) return draw.call(this, s, c);
    if (!reached) { reached = true; fn(c); }
    return undefined;
  };
  try {
    const wx = LAYOUT.clearing.x - 4.5, wz = LAYOUT.clearing.z + 2.5, wy = heightAt(wx, wz);
    camera.position.set(wx, wy + 3.5, wz - 7);
    camera.lookAt(wx, wy, wz);
    camera.updateMatrixWorld();
    for (let i = 0; i < 4 && !reached; i++) world.renderMirror(renderer, camera);
  } catch (e) { log('load134 mirror failed: ' + e.message); }
  renderer.render = back;
  camera.position.copy(cp); camera.quaternion.copy(cq); camera.updateMatrixWorld();
  return reached;
}
function ghostRT280() {
  if (!NIGHT280.on) return;
  const list = [];
  scene.traverse((o) => { if (o.userData && o.userData.warm236 && o.material && o.material.colorWrite === false) list.push(o); });
  if (!list.length) return;
  const rt = new THREE.WebGLRenderTarget(4, 4), back = renderer.getRenderTarget(), p0 = renderer.info.programs.length;
  const some = { traverse(f) { for (const o of list) f(o); }, traverseVisible() {} };
  try { renderer.setRenderTarget(rt); renderer.compile(some, camera, scene); }
  catch (e) { log('night280 ghost warm failed: ' + e.message); }
  finally { renderer.setRenderTarget(back); rt.dispose(); }
  log(`night280 ghost warm: ${list.length} mesh(es), +${renderer.info.programs.length - p0} program(s)`);
}
function mirror284() { return mirror284.m || (mirror284.m = makeMirror284({ renderer, scene, camera, world, post, roots: () => [hunter && hunter.root, beast && beast.root], log })); }
async function prewarmScene134() {
  const t0 = performance.now(), p0 = renderer.info.programs.length, A = LOAD134.at;
  const shown = [], culled = [], cast = [], objs = [], masks = [];
  scene.traverse((o) => {
    if (o.isLight) return;
    if (!o.visible && !o.getObjectByProperty('isLight', true)) { o.visible = true; shown.push(o); }
    if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.frustumCulled) { o.frustumCulled = false; culled.push(o); }
    if (PERF123.on && o.isMesh && o.userData.mush52 && !o.castShadow) { o.castShadow = true; cast.push(o); }
  });
  const draw = renderer.render;
  try {
    const tw = performance.now(), progs = renderer.info.programs;
    load134.parallel = !!renderer.extensions.has('KHR_parallel_shader_compile');
    load134.tf = tw;
    scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) objs.push(o); });
    const heavy = new Set();
    if (LOAD134.heavyFirst) { hunter.root.traverse((o) => heavy.add(o)); beast.root.traverse((o) => heavy.add(o)); }
    const first134 = (list) => (heavy.size ? list.filter((o) => heavy.has(o)).concat(list.filter((o) => !heavy.has(o))) : list);
    const sendList = first134(objs);
    let at = 0, did = false;
    const sendScene = function (s) {
      if (s === scene && !did) { did = true; at = send134(sendList, at, camera); }
      return undefined;
    };
    const poll = LOAD134.wait !== 'link' && load134.parallel;
    while (at < sendList.length) {
      did = false;
      renderer.render = sendScene;
      try { post.render(scene, camera); } catch (e) { log('load134 compile failed: ' + e.message); did = false; }
      renderer.render = draw;
      if (!did) break;
      if (!poll) await link134(LOAD134.ahead);
      else if (performance.now() - load134.tf >= LOAD134.slice) { await frame134(); load134.tf = performance.now(); }
    }
    renderer.setRenderTarget(null);
    load134.sent = progs.length - p0;
    mark134('scene programs sent');
    if (PERF123.on) {
      const tm = performance.now();
      let list = null, mAt = 0;
      const sendMirror = (c) => {
        if (!list) {
          list = [];
          scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.layers.test(c.layers)) list.push(o); });
          PERF123.mirrorSet = list.length;
          list = first134(list);
          mirror284().learn(list, c);
        }
        mAt = send134(list, mAt, c);
      };
      for (let guard = 0; guard < 400; guard++) {
        const ok = mirrorReach134(draw, sendMirror);
        if (!ok || !list || mAt >= list.length) break;
        if (!poll) await link134(LOAD134.ahead);
        else if (performance.now() - load134.tf >= LOAD134.slice) { await frame134(); load134.tf = performance.now(); }
      }
      PERF123.mirrorMs += Math.round(performance.now() - tm);
      load134.mirrorSent = progs.length - p0 - load134.sent;
    }
    mark134('all programs sent');
    if (poll && LOAD134.wait === 'poll') {
      const left = [], wt = [], src = [], gl = renderer.getContext();
      let all = 0, done = 0, tStep = performance.now();
      for (let i = 0; i < progs.length; i++) {
        let len = 2000;
        try { len += (gl.getShaderSource(progs[i].vertexShader) || '').length + (gl.getShaderSource(progs[i].fragmentShader) || '').length; } catch (e) {   }
        const k = Math.pow(len / 100000, LOAD134.weight);
        left.push(progs[i]); wt.push(k); src.push(len); all += k;
      }
      while (left.length && performance.now() - tw < LOAD134.pollFor * 1000) {
        for (let k = 0, i = 0; k < LOAD134.ask && i < left.length; k++) {
          if (left[i].isReady()) {
            if (src[i] >= 150000) load134.timeline.push(`${progs.indexOf(left[i])}:${left[i].name || left[i].type}:${Math.round(src[i] / 1000)}k:${Math.round(performance.now() - tw)}`);
            done += wt[i]; left.splice(i, 1); wt.splice(i, 1); src.splice(i, 1); tStep = performance.now();
          } else i++;
        }
        const real = all > 0 ? done / all : 1, creep = 1 - Math.exp(-(performance.now() - tStep) / (LOAD134.creep * 1000));
        step134(A.light + (A.draw - A.light) * Math.min(0.99, real + (1 - real) * LOAD134.creepTo * creep), LOAD134.text.light);
        if (left.length) await wait134(LOAD134.poll);
      }
      load134.unfinished = left.length;
      if (left.length) step134(0, LOAD134.text.last);
      load134.pollMs = Math.round(performance.now() - tw);
      load134.tf = performance.now();
      mark134('driver done');
    }
    await link134(0);
    PREWARM92.compileMs = Math.round(performance.now() - tw);
    load134.waitMs = Math.round(performance.now() - tw);
    mark134('programs built');
    step134(A.draw, LOAD134.text.draw);
    await frame134();
    if (PHONE362.on) { mark134('mirror drawn'); return; }
    for (let i = 0; i < objs.length; i++) { masks.push(objs[i].layers.mask); objs[i].layers.mask = 0; }
    const td = performance.now(), n = Math.max(1, Math.round(LOAD134.batch)), seen = new Set();
    let worst = 0;
    for (let i = -1; i < objs.length;) {
      const tb = performance.now(), from = Math.max(0, i);
      let j = from, fresh = 0;
      if (i < 0) i = 0;
      else {
        for (; j < objs.length && fresh < n && j - from < LOAD134.run; j++) {
          const m = objs[j].material;
          if (Array.isArray(m)) { for (let k = 0; k < m.length; k++) if (m[k] && !seen.has(m[k])) { seen.add(m[k]); fresh++; } } else if (!seen.has(m)) { seen.add(m); fresh++; }
          objs[j].layers.mask = masks[j];
        }
        i = j;
      }
      try { post.render(scene, camera); } catch (e) { log('load134 draw failed: ' + e.message); }
      for (let k = from; k < j; k++) objs[k].layers.mask = 0;
      load134.batches++;
      const ms = performance.now() - tb;
      if (ms > worst) { worst = ms; load134.longest = `batch ${load134.batches} (${objs[from]?.name || objs[from]?.material?.name || objs[from]?.type || ''}, ${j - from} objects): ${Math.round(ms)} ms`; }
      step134(A.draw + (A.forge - A.draw) * 0.9 * Math.min(1, j / Math.max(1, objs.length)), LOAD134.text.draw);
      await frame134();
    }
    load134.materials = seen.size;
    for (let i = 0; i < objs.length; i++) objs[i].layers.mask = masks[i];
    masks.length = 0;
    mark134('batches drawn');
    try { post.render(scene, camera); } catch (e) { log('load134 full draw failed: ' + e.message); }
    mark134('full frame');
    await frame134();
    if (PERF123.on) PERF123.mirrorDrawn = mirrorWarm123(draw, false);
    load134.drawMs = Math.round(performance.now() - td);
    mark134('mirror drawn');
  } finally {
    renderer.render = draw;
    for (let i = 0; i < masks.length; i++) objs[i].layers.mask = masks[i];
    for (const o of shown) o.visible = false;
    for (const o of culled) o.frustumCulled = true;
    for (const o of cast) o.castShadow = false;
  }
  PREWARM92.shown = shown.length;
  PREWARM92.programs = renderer.info.programs.length - p0;
  load134.programs = renderer.info.programs.length;
  PREWARM92.sceneMs = Math.round(performance.now() - t0);
}
async function prewarmCraft134() {
  const t0 = performance.now(), A = LOAD134.at, ids = Object.keys(ITEMS);
  try {
    for (let i = 0; i < ids.length; i++) {
      craftUI.thumb(ids[i]);
      step134(A.forge + (1 - A.forge) * 0.8 * (i + 1) / ids.length, LOAD134.text.forge);
      await frame134();
    }
    craftUI.open();
    craftUI.close();
    if (OIKAKU261.on) craftUI.warm([OIKAKU260.blade]);
  } catch (e) { log('prewarm92 craft failed: ' + e.message); }
  PREWARM92.craftMs = Math.round(performance.now() - t0);
  log(`prewarm92: ${PREWARM92.programs} programs, ${PREWARM92.shown} hidden shown, scene ${PREWARM92.sceneMs} ms, smithing ${PREWARM92.craftMs} ms`);
}
(async () => {
  mark134('modules run');
  step134(0, LOAD134.text.assets);
  await frame134();
  assets = await loadAssets((p) => { $('load').textContent = `素材を読み込み中… ${Math.round(p * 100)}%`; step134(LOAD134.at.world * p, LOAD134.text.assets); });
  mark134('assets decoded');
  step134(LOAD134.at.world, LOAD134.text.world);
  await frame134();
  const before164 = new Set(scene.children);
  world = buildWorld(scene, assets, QUALITY);
  mark134('world built');
  const cols190 = world.colliders.length;
  L247.c0 = cols190;
  try {
    valley = await buildValley({ scene, assets, world, quality: QUALITY, forestObjects: scene.children.filter((o) => !before164.has(o)) });
  } catch (e) { valley = null; console.warn('[valley] not built: ' + (e && e.message)); }
  if (CAM236.on && valley) for (const [x, z] of CAM236.fill) { world.colliders.push({ x, z, r: CAM236.fillR, low: true, fill236: true }); cam236.fills++; }
  let models244 = null;
  if (ROCK244.on) { try { models244 = await loadRock244(QUALITY); } catch (e) { models244 = null; console.warn('[rock244] models not loaded: ' + (e && e.message)); } }
  if (CRAG245.on && ROPE243.on && models244 && valley && AREA227.on) { try { CR245.C = seatCrag245(await loadCrag245(QUALITY), { heightAt }); if (CR245.C && ROCK244_MARKS[ROCK244.lookout.mark]) Object.assign(ROCK244_MARKS[ROCK244.lookout.mark], CRAG245_MARK); } catch (e) { CR245.C = null; console.warn('[crag245] not seated: ' + (e && e.message)); } }
  if (ROPE243.on) { try { TC243.places = buildPlaces243({ scene, assets, world, heightAt, waterAt: (x, z) => waterAt238(x, z), rock244: models244, crag245: CR245.C }); LK244.col = CR245.C ? CR245.C.lookout : world.colliders.find((c) => c.place243 === ROCK244.lookout.place && c.rock244) || null;
    if (CRAG245.on && TC243.places) CR245.foam = foam245({ scene, list: TC243.places.list, group: TC243.places.group, waterAt: (x, z) => waterAt238(x, z), heightAt }); } catch (e) { TC243.places = null; console.warn('[rope243] places not built: ' + (e && e.message)); } }
  if (VERT238.on) setEnv238(env238Of());
  if (REACH240.on) { scene.updateMatrixWorld(true); reach240Tops(); }
  mark134('valley built');
  step134(LOAD134.at.world + (LOAD134.at.life - LOAD134.at.world) * 0.8, LOAD134.text.world);
  await frame134();
  log('weather: wet materials ' + wetMaterials(scene));
  rain = makeRain(scene);
  sfx.setScene({
    fire: { x: world.flame.position.x, z: world.flame.position.z },
    forge: { x: LAYOUT.forge.x, z: LAYOUT.forge.z },
    tents: [[6.4, -4.6], [2.6, -7.8], [-2.8, -7.6]],
    wallow: { x: LAYOUT.clearing.x - 4.5, z: LAYOUT.clearing.z + 2.5 },
    clearing: { x: LAYOUT.clearing.x, z: LAYOUT.clearing.z },
    campIn: LAYOUT.gateZ - 3, campOut: LAYOUT.forestStartZ + 4,
  });
  birds = new Birds(assets, scene, world.colliders.filter((c) => c.thin));
  if (FIX190.on && valley) {
    let n = 0;
    for (let i = cols190; i < world.colliders.length; i++) {
      const c = world.colliders[i];
      if (c.thin || c.rock || c.npc || c.low || c.prop || !(c.r <= 1.0)) continue;
      c.thin = true; n++;
    }
    console.info('[fix190] vale trunks for the lens: ' + n);
  }
  particles = new Particles(scene);
  shock = new Shockwaves(scene);
  hitFlash = new HitFlash(scene);
  particles.floor = heightAt; shock.floor = heightAt;
  stains = new BloodDecals(scene);
  stains.floor = heightAt;
  particles.onStain = (p) => stains.spawn(p);
  fx233Init({ G, cam, camera, sfx, particles, stains, hitFlash, impact: IMPACT, gain: sfxGain, hunter: () => hunter });
  bladeSpots = new BloodDecals(scene, 10);
  bladeSpots.floor = heightAt;
  particles.onSpot = (p, s) => bladeSpots.drip(p, s);
  scars = new GroundScars(scene);
  scars.floor = heightAt;
  bloodTrail = new BloodTrail(scene, BOW276.on ? 360 : undefined);
  bloodTrail.floor = heightAt;
  buildTrailSigns(scene);
  chargeRing = makeChargeRing(scene);
  trail = new BladeTrail(scene);
  trail.particles = particles; trail.floor = heightAt;
  warning = makeChargeWarning(scene);
  mark134('weather, birds, fx');
  step134(LOAD134.at.life, LOAD134.text.life);
  await frame134();
  hunter = new Hunter(assets, scene);
  if (set338) { const hurt0 = hunter.hurt; hunter.hurt = function (dmg, ...a) { const hp0 = this.hp, r = hurt0.call(this, set338.hurtK(dmg), ...a); set338.took(hp0 - this.hp); return r; }; }
  if (armor229) armor229.attach(hunter, assets);
  hunter.reset(LAYOUT.spawn);
  mark134('hunter built');
  const q232 = QUEST231.on && QUEST232.on ? createQuest232({ marker, HUD, fix181: FIX181.ob, objText: $('objText'), objective: () => objective181(field218 ? field218.objective(objective()) : objective(), 0) }) : null;
  if (QUEST231.on) {
    try {
      quest231 = createQuest231UI({
        board232: q232 ? q232.board : null,
        scene, assets, part, heightAt, colliders: world.colliders, G, inv: () => G.inv, $, sfx, particles, banner, log, camera, labels: $('labels'),
        addFloat: (t, p, c) => addFloat(t, p, c), save: (why) => saveGame(why, { sync: false }), hunter: () => hunter,
        quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead',
        canOpen: () => started && !uiOpen && !G.forging && !titleBlend && hunter.state !== 'dead' && !(valley && valley.dialogOpen),
        ui: (on) => { uiOpen = !!on; if (on) { mouse.left = false; keys.clear(); } },
        found: (k) => G.f218.found.includes(k), seen: (p) => !!(map221 && map221.state && map221.state.seen.includes(p)), quest: (id) => G.quests.done.includes(id),
        outer: () => G.f218.found.some((k) => k.startsWith('r:o') && k.includes('.')) || !!(outer298 && outer298.state && outer298.state.seen.length),
        hunts: () => G.kills, fought: (p) => !!(map221 && map221.state && ((map221.state.tells[p] || []).length || map221.state.kills[p] > 0)), mark: (id) => !!(map221 && map221.state && map221.state.marks.some((m) => m[0] === id)),
        npcs: () => (valley ? valley.npcs : null), field: () => field218, mapTouch: () => { if (map221) map221.touch(); },
        giveBlade: () => { if (!G.owned.includes(QUEST231.blade)) { G.owned.push(QUEST231.blade); log('quest231: 里刃「結」 given'); updateWeaponLabel(); } },
        onReward: () => { HUD.invT = Math.max(HUD.invT, 4); if (craftUI.isOpen) renderCraft(); },
      });
    } catch (e) { quest231 = null; console.warn('[quest231] not made: ' + (e && e.message)); }
  }
  if (URA332.on && SEA329.on && valley) { try { ura332 = createUra332({ scene, G, log, banner, sfx, camera, labels: $('labels'), hunter: () => hunter, heightAt, npcs: () => (valley ? valley.npcs : null), dialogOpen: () => !!(valley && valley.dialogOpen), addFloat: (t, p, c) => addFloat(t, p, c), save: (why) => saveGame(why, { sync: false }), quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead', mapTouch: () => { if (map221) map221.touch(); }, onReward: () => { HUD.invT = Math.max(HUD.invT, 4); if (craftUI.isOpen) renderCraft(); }, mods: { get dive() { return dive330; }, get fish() { return fish223; }, get crab() { return crab331; } } }); } catch (e) { ura332 = null; console.warn('[ura332] not made: ' + (e && e.message)); } }
  if (valley) valley.bind({ hunter, particles, camera, makeLoot, resolveLootSpot, banner, log, campZ: LAYOUT.gateZ - 3, npcs231: (quest231 ? quest231.npcDefs() : []).concat(TRAP265.on ? [{ id: TRAP265.npc.id, node: TRAP265.npc.node, name: TRAP265.npc.name, pos: TRAP265.npc.pos.slice(), face: TRAP265.npc.face.slice(), tint: [0.8, 0.75, 0.65], lines: gonrokuLines265(TRAP265.wind) }] : []).concat(BOW275.on ? [{ id: BOW275.npc.id, node: BOW275.npc.node, name: BOW275.npc.name, pos: BOW275.npc.pos.slice(), face: BOW275.npc.face.slice(), tint: [0.78, 0.7, 0.6], lines: yaheiLines275(null) }] : []).concat(DESERT283.on ? [{ id: DESERT283.npc.id, node: DESERT283.npc.node, name: DESERT283.npc.name, pos: DESERT283.npc.pos.slice(), face: DESERT283.npc.face.slice(), tint: [0.86, 0.74, 0.58], lines: ['砂の向こうから来た。'] }] : []).concat(HOUND269.on ? [{ id: HOUND269.npc.id, node: HOUND269.npc.node, name: HOUND269.npc.name, pos: HOUND269.npc.pos.slice(), face: HOUND269.npc.face.slice(), tint: [0.7, 0.66, 0.6], lines: genzoLines269(null, false) }] : []).concat(ura332 ? ura332.npcDefs() : []), talkHook: (n) => (ura332 && n && ura332.owns(n.id) ? ura332.talk(n) : DESERT283.on && desert283 && n && n.id === DESERT283.npc.id ? desert283.talk() : BOW275.on && bow275 && n && n.id === BOW275.npc.id ? bow275.talk() : HOUND269.on && hound269 && n && n.id === HOUND269.npc.id ? hound269.talk() : TRAP265.on && trap264 && n && n.id === TRAP265.npc.id ? trap264.talk() : talk231(n, talk227(n, (() => { const b = questUI.talkHook(n), b2 = story218 ? story218.talkHook(n, b) : b, b3 = oni220 ? oni220.talkHook(n, b2) : b2, b4 = apex220 ? apex220.talkHook(n, b3) : b3; const b5 = serpent221 ? serpent221.talkHook(n, b4) : b4; const b6 = eagle222 ? eagle222.talkHook(n, b5) : b5; return story223 ? story223.talkHook(n, b6) : b6; })()))) });
  step134(LOAD134.at.life + (LOAD134.at.light - LOAD134.at.life) * 0.4, LOAD134.text.life);
  await frame134();
  beast = new Beast(assets, scene, { particles, warning, scars, stains, bloodTrail });
  mark134('beast built');
  beast.root.visible = false;
  world.mirrorKeep(hunter.root, beast.root);
  beast.alive = false;
  critters = await makeCritters({
    scene, colliders: world.colliders, log, toast: toast238,
    sound: (name, x, z, a, b) => { const p = sfx.at(x, z); if (p[name]) p[name](a, b); },
    burst: (type, x, y, z, n, speed, up, spread) => particles.burst(type, tmpA.set(x, y, z), n, { speed, up, spread }),
    float: (text, x, y, z, cls) => addFloat(text, tmpA.set(x, y, z), cls),
    hitFx: (charge, killed, deflected) => { G.hitstop = Math.max(G.hitstop, (deflected ? 0.04 : 0.05 + charge * 0.05) + (killed ? 0.05 : 0)); G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + 0.1 + charge * 0.2); if (!deflected) { if (!fx233CritterHit(charge, killed)) sfx.hit(charge, killed); hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId }); } },
    playerHit: (dmg, heavy) => { sfx.hurt(); G.hitstop = 0.09; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + (heavy ? 0.8 : 0.5)); $('vignette').style.opacity = 1; addFloat('-' + dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch'); particles.burst('dust', hunter.pos.clone().setY(hunter.pos.y + 0.3), 10, { speed: 3, up: 2 }); log(`player hit ${dmg} hp=${hunter.hp} (critter)`); },
    drop: (id, x, y, z) => { const to = new THREE.Vector3(x, 0, z); resolveLootSpot(to); to.y = heightAt(to.x, to.z); makeLoot(id, new THREE.Vector3(x, y, z), to, 0, false); saveGame('critter drop'); },
    engageBoar: () => { if (bay336 && bay336.engage()) return true; if (!beast.alive || !beast.root.visible || beast.noticed) return false; (beast.engage || beast.notice).call(beast, hunter.pos); return true; },
    onKill: (kind, info) => questKill(kind, info),
    warm: warmTex225, warmWait: warmWait225,
    warmProg: warmProg271,
  });
  if (valley) {
    try {
      nushi = await createNushi({ scene, sfx, particles, shock, colliders: world.colliders, isRaining: () => wx.live.audio && wx.live.audio[0] > 0.2 });
      if (nushi) nushi.onRally((why, x, z) => (critters && why === 'half' ? critters.rally([x, z]) : 0));
    } catch (e) { nushi = null; console.warn('[nushi] not built: ' + (e && e.message)); }
    hunt170 = createHunt170({ G, cam, camera, hunter, beast, nushi, critters: () => critters, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, onKill: questKill, broke203 });
    try { hihi = await createHihi({ scene, sfx, particles, colliders: world.colliders, dropPart: (n) => part(assets, 'drops', n) }); } catch (e) { hihi = null; console.warn('[hihi] not built: ' + (e && e.message)); }
    hunt182 = hihi ? createHunt182({ G, cam, camera, hunter, beast, hihi, critters: () => critters, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, onKill: questKill }) : null;
    if (hunt182) hunt182.chain(hunt170);
    traits223 = createTraits223({ hunter, G, sfx, particles, addFloat, shock, hitFlash, mount: () => mount238, v1: new THREE.Vector3(), v2: new THREE.Vector3() });
    try { oni220 =await createOni220({ scene, G, cam, camera, hunter, beast, critters: () => critters, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, onKill: questKill }); } catch (e) { oni220 = null; console.warn('[oni220] not built: ' + (e && e.message)); }
    if (oni220 && hunt170) oni220.chain(hunt170);
    try {
      apex220 = await createApex220({ G, cam, camera, hunter, beast, scene, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, critters: () => critters, onKill: questKill, chain: traits223 && traits223.chain });
      if (apex220) apex220.chain(hunt170);
    } catch (e) { apex220 = null; console.warn('[apex220] not built: ' + (e && e.message)); }
    try {
      serpent221 = await createSerpent221({ G, cam, camera, hunter, beast, scene, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, critters: () => critters, onKill: questKill, dusk: () => wx.target === 'dusk' });
      if (serpent221) serpent221.chain(hunt170);
    } catch (e) { serpent221 = null; console.warn('[serpent221] not built: ' + (e && e.message)); }
    try {
      eagle222 = await createEagle222({ G, cam, camera, hunter, beast, scene, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, part: (file, name) => part(assets, file, name), onKill: questKill });
      if (eagle222) eagle222.chain(hunt170);
    } catch (e) { eagle222 = null; console.warn('[eagle222] not built: ' + (e && e.message)); }
    try {
      area227 = await createArea227({ G, cam, camera, renderer, hunter, beast, scene, assets, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, onKill: questKill, map: () => map221 });
      if (area227) area227.chain(hunt170);
    } catch (e) { area227 = null; console.warn('[area227] not built: ' + (e && e.message)); }
    try { buildFar340({ scene, heightAt, renderer, assets, low: QUALITY.level === 'low' }); } catch (e) { console.warn('[far340] not built: ' + (e && e.message)); }
    try { buildRidge373({ scene, heightAt, renderer, assets, colliders: world.colliders, low: QUALITY.level === 'low' }); } catch (e) { console.warn('[ridge373] not built: ' + (e && e.message)); }
    if (AIR359.on) {
      try {
        cull359 = makeCull359(scene);
        const wood = wood359 = buildWood359({ scene, renderer, trees: assets.trees, card: card340, mesh: cardMesh340 });
        cull359.wood(wood.stretches); cull359.st.cards = wood.n;
        if (typeof window !== 'undefined') window.__cull359 = cull359;
      } catch (e) { console.warn('[air359] the far wood not made: ' + (e && e.message)); }
    }
    if (LIMB249.on) {
      try {
        const v9 = buildLimb249({ scene, models: await loadLimb249(QUALITY), world, heightAt, waterAt: (x, z) => waterAt238(x, z), inBounds: (x, z) => env238Of().inBounds(x, z) });
        if (v9 && v9.list.length >= LIMB249.min) { L249.view = v9; L247.list = v9.parts; setEnv238({ seats247: v9.parts, hooks249: v9.list }); for (const id of G.limb249.t) v9.take(id); }
        else { if (v9 && v9.group) { scene.remove(v9.group); for (let i = world.colliders.length - 1; i >= 0; i--) if (world.colliders[i].limb249) world.colliders.splice(i, 1); } console.warn('[limb249] too few sites: ' + (v9 ? v9.list.length : 0)); }
      } catch (e) { L249.view = null; console.warn('[limb249] not built: ' + (e && e.message)); }
    }
    if (ROPE247.on && !L249.view) { try { L247.list = buildLimbs247({ scene, world, heightAt, waterAt: (x, z) => waterAt238(x, z), cols0: L247.c0 }); setEnv238({ seats247: L247.list }); } catch (e) { L247.list = null; console.warn('[rope247] limbs not built: ' + (e && e.message)); } }
    try {
      beast233 = await createBeast233({ G, cam, camera, hunter, beast, scene, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, critters: () => critters, onKill: questKill, map: () => map221 });
      if (beast233) beast233.chain(hunt170);
    } catch (e) { beast233 = null; console.warn('[beast233] not built: ' + (e && e.message)); }
    try {
      oikaku260 = beast233 ? await createOikaku260({ G, hunter, scene, camera, cam, toast: toast238, colliders: world.colliders, traits: () => traits223, b233: beast233, sfx, particles, addFloat, banner, log, saveGame, map: () => map221, river: () => (typeof window !== 'undefined' ? window.__river253 : null), mount: () => mount238 }) : null;
      if (oikaku260) oikaku260.chain(hunt170);
    } catch (e) { oikaku260 = null; console.warn('[oikaku260] not built: ' + (e && e.message)); }
    try {
      wild236 = await createWild236({ G, hunter, scene, sfx, particles, addFloat, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, colliders: world.colliders, onKill: questKill, map: () => map221, dusk: () => wx.target === 'dusk' });
      if (wild236) wild236.chain(hunt170);
    } catch (e) { wild236 = null; console.warn('[wild236] not built: ' + (e && e.message)); }
    try {
      const models265 = TRAP265.on ? await loadTrap265() : null;
      trap264 = createTrap264({
        models265, cam, G, hunter, scene, camera, sfx, particles, addFloat, banner, toast: toast238, log, saveGame, makeLoot, resolveLootSpot, levelOf, LAYOUT, colliders: world.colliders,
        part: (file, name, opt) => part(assets, file, name, opt), onKill: questKill, map: () => map221,
        beast: () => beast, beastScale: BEAST_SCALE,
        dusk: () => wx.target === 'dusk', setDusk: () => { if (!wxForced) wx.set('dusk', true); }, canAct: () => started && !uiOpen && !G.forging,
        hitFx: (charge, killed) => { G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + 0.12 + charge * 0.25); sfx.hit(charge, killed); hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId }); },
        playerHit: (dmg, heavy) => { sfx.hurt(); G.hitstop = 0.09; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + (heavy ? 0.8 : 0.5)); $('vignette').style.opacity = 1; addFloat('-' + dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch'); particles.burst('dust', hunter.pos.clone().setY(hunter.pos.y + 0.3), 10, { speed: 3, up: 2 }); log(`player hit ${dmg} hp=${hunter.hp} (trap264)`); },
      });
      if (trap264) trap264.chain(hunt170);
    } catch (e) { trap264 = null; console.warn('[trap264] not built: ' + (e && e.message)); }
    try {
      hound269 = await createHound269({
        cam, G, hunter, scene, camera, sfx, particles, addFloat, banner, toast: toast238, log, saveGame, makeLoot, resolveLootSpot, levelOf, LAYOUT, colliders: world.colliders,
        onKill: questKill, map: () => map221, beast: () => beast, beastScale: BEAST_SCALE,
        owned: () => G.owned, countKill: countKill272,
        canAct: () => started && !uiOpen && !G.forging, quiet: () => !started || !!G.forging || !!titleBlend,
        swimFx: (x, z, W, n, ring) => { if (z > 120) { if (valley && valley.swimRing238) valley.swimRing238(x, z, ring); } else swimFx238(x, z, W, n, ring); },
        hitFx: (charge, killed) => { G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + 0.12 + charge * 0.25); sfx.hit(charge, killed); hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId }); },
        playerHit: (dmg, heavy) => { sfx.hurt(); G.hitstop = 0.09; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + (heavy ? 0.8 : 0.5)); $('vignette').style.opacity = 1; addFloat('-' + dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch'); log(`player hit ${dmg} hp=${hunter.hp} (hound269)`); },
      });
      if (hound269) { hound269.chain(hunt170); hound269.load(); }
    } catch (e) { hound269 = null; console.warn('[hound269] not built: ' + (e && e.message)); }
  }
  try {
    bow275 = await createBow275({
      G, hunter, scene, camera, cam, sfx, particles, addFloat, banner, toast: toast238, log, saveGame, colliders: world.colliders, critters: () => critters, bloodTrail,
      ui: (on) => { uiOpen = !!on; if (on) { mouse.left = false; keys.clear(); } }, canAct: () => started && !uiOpen && !G.forging && !titleBlend && hunter.state !== 'dead',
      onMade: () => { HUD.invT = Math.max(HUD.invT, 4); }, riding: () => !!(mount238 && mount238.riding) || !!(boat248 && boat248.aboard),
    });
    if (bow275) { if (hunt170) bow275.chain(hunt170); bow275.load(); }
  } catch (e) { bow275 = null; console.warn('[bow275] not built: ' + (e && e.message)); }
  try {
    night279 = await createNight279({
      G, hunter, scene, camera, sfx, particles, addFloat, banner, toast: toast238, log, saveGame, makeLoot, resolveLootSpot, levelOf, colliders: world.colliders,
      gateZ: LAYOUT.gateZ, cam, shock, hitFlash,
      fireAt: () => { const p = new THREE.Vector3(); world.fire.getWorldPosition(p); return { x: p.x, z: p.z }; },
      setNight: (on, instant) => { if (wxForced) return; wx.set(on ? 'night' : weather234(G.quest231, weatherForHunt(G.kills + 1)), !!instant); },
      ui: (on) => { uiOpen = !!on; if (on) { mouse.left = false; keys.clear(); } }, canAct: () => started && !uiOpen && !G.forging && !titleBlend && hunter.state !== 'dead',
      quiet: () => !started || !!G.forging || !!titleBlend,
      crouch: () => !!(bow275 && bow275.crouch), bowHeld: () => !!(bow275 && bow275.held), riding: () => !!(mount238 && mount238.riding) || !!(boat248 && boat248.aboard),
      onMade: () => { HUD.invT = Math.max(HUD.invT, 4); }, onKill: questKill,
      hitFx: (charge, killed) => { G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + 0.12 + charge * 0.25); sfx.hit(charge, killed); hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId }); },
      playerHit: (dmg, heavy) => { sfx.hurt(); G.hitstop = 0.09; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + (heavy ? 0.8 : 0.5)); $('vignette').style.opacity = 1; addFloat('-' + dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch'); log(`player hit ${dmg} hp=${hunter.hp} (night279)`); },
    });
    if (night279) { if (hunt170) night279.chain(hunt170); night279.load(); }
  } catch (e) { night279 = null; console.warn('[night279] not built: ' + (e && e.message)); }
  try {
    desert283 = createDesert283({
      G, hunter, scene, camera, sfx, particles, addFloat, banner, toast: toast238, log, saveGame, makeLoot, resolveLootSpot, levelOf, colliders: world.colliders, gateZ: LAYOUT.gateZ,
      ui: (on) => { uiOpen = !!on; if (on) { mouse.left = false; keys.clear(); } }, quiet: () => !started || !!G.forging || !!titleBlend,
      crouch: () => !!(bow275 && bow275.crouch), riding: () => !!(mount238 && mount238.riding), shake: (k) => { cam.trauma = Math.min(1, cam.trauma + k); }, caravan: () => caravan305 && { talk: (k) => caravan305.talk(k) || (trail307 ? trail307.talk(k) : null) || (spire316 ? spire316.talk(k) : null) },
      onMade: () => { HUD.invT = Math.max(HUD.invT, 4); }, onKill: questKill,
      hitFx: (charge, killed) => { G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + 0.12 + charge * 0.25); sfx.hit(charge, killed); hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId }); },
      playerHit: (dmg, heavy) => { sfx.hurt(); G.hitstop = 0.09; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + (heavy ? 0.8 : 0.5)); $('vignette').style.opacity = 1; addFloat('-' + dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch'); log(`player hit ${dmg} hp=${hunter.hp} (desert283)`); },
    });
    if (desert283) { if (hunt170) desert283.chain(hunt170); desert283.load(); }
  } catch (e) { desert283 = null; console.warn('[desert283] not built: ' + (e && e.message)); }
  if (desert283) { try { await createDesert285({ desert283, G, hunter, scene, camera, cam, sfx, particles, shock, hitFlash, log, colliders: world.colliders, critters: () => critters, low: QUALITY.level === 'low', riding: () => !!(mount238 && mount238.riding), quiet: () => !started || !!G.forging || !!titleBlend }); } catch (e) { console.warn('[desert285] not built: ' + (e && e.message)); } }
  if (LORD326.on && desert283 && hunt170) { try {
    lord326 = await createLord326({ G, cam, camera, hunter, scene, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, colliders: world.colliders, onKill: questKill, riding: () => !!(mount238 && mount238.riding), quiet: () => !started || !!G.forging || !!titleBlend, rec: () => G.desert283 || (G.desert283 = desert283State(null)) });
    if (lord326) lord326.chain(hunt170);
  } catch (e) { lord326 = null; console.warn('[lord326] not built: ' + (e && e.message)); } }
  if (OUT297.on) { try { outer297 = createOuter297({ scene, assets, colliders: world.colliders, low: QUALITY.level === 'low', renderer, lens: world.lens327 }); if (outer297) { outer297.rebuild(heightAt); log('outer297 built: ' + JSON.stringify(outer297.readout())); } } catch (e) { outer297 = null; console.warn('[outer297] not built: ' + (e && e.stack || e)); } }
  if (SEA329.on) { try { sea329 = createSea329({ scene, assets, colliders: world.colliders, low: QUALITY.level === 'low', renderer, lens: world.lens327, outer: outer297, heightAt }); if (sea329) { sea329.burst = (k, p, n, o) => particles.burst(k, p, n, o); sea329.rebuild(heightAt); log('sea329 built: ' + JSON.stringify(sea329.readout())); } } catch (e) { sea329 = null; console.warn('[sea329] not built: ' + (e && e.stack || e)); } }
  if (SOUTH361.on && outer297 && sea329) { try {
    south361 = createSouth361({ scene, assets, colliders: world.colliders, low: QUALITY.level === 'low', renderer, lens: world.lens327, outer: outer297, heightAt });
    if (south361) {
      south361.rebuild(heightAt); log('south361 built: ' + JSON.stringify(south361.readout()));
      if (cull359 && wood359) { const more = buildWood359({ scene, renderer, trees: assets.trees, card: card340, mesh: cardMesh340, cards: wood359.cards, z: [-440, -24], line: south361.trees().filter((p) => p[0] > 38) }); cull359.wood(wood359.stretches.concat(more.stretches)); cull359.st.cards += more.n; }
    }
  } catch (e) { south361 = null; console.warn('[south361] not built: ' + (e && e.stack || e)); } }
  if (!/[?&]rain361=0/.test(location.search)) { let n = 0; for (const v of [outer297, sea329, south361]) if (v && v.group) n += wetMaterials(v.group); log('weather: wet materials of the lands ' + n); }
  if (sea329) { try { prints344 = createPrints344({ scene, hunter, riding: () => !!(mount238 && mount238.riding) }); } catch (e) { prints344 = null; console.warn('[sand344] no prints: ' + (e && e.message)); } }
  if (DIVE330.on && sea329) { try { const v3 = createDive330({ scene, camera, sea: sea329, low: QUALITY.level === 'low', sun }); dive330 = v3 && joinDive330({ view: v3, hunter, post, project, G, bonus: () => (ura332 ? ura332.breathBonus() : 0)   + breath335(fxKind286(LIVE286.s))  , save: (why) => saveGame(why, { sync: false }), speared: (id, cm) => fish223 && fish223.speared(id, cm), toast: (a, b) => toast238(a, b, 3600), teach: { get seen() { return SWFX238.hintSeen; }, show() { SWFX238.hintSeen = true; } }, fx: (kind, e) => { const P = SWFX238.p.set(hunter.pos.x, e.W + 0.04, hunter.pos.z); swimFx238(hunter.pos.x, hunter.pos.z, e.W, 8, 1.1); particles.burst('spray', P, kind === 'in' ? 9 : 14, { speed: kind === 'in' ? 1.6 : 2.2, up: kind === 'in' ? 1.6 : 2.4, spread: 0.4, size: 0.34 }); } }); window.__dive330 = { view: v3, LIVE: LIVE330, DIVE330, join: dive330 }; } catch (e) { dive330 = null; console.warn('[dive330] not built: ' + (e && e.stack || e)); } }
  if (CRAB331.on && sea329 && hunt170) { try {
    crab331 = await createCrab331({ G, cam, camera, hunter, scene, sfx, particles, shock, hitFlash, trail, addFloat, banner, levelOf, makeLoot, resolveLootSpot, saveGame, log, LAYOUT, $, onKill: questKill, riding: () => !!(mount238 && mount238.riding), quiet: () => !started || !!G.forging || !!titleBlend, rec: () => G.crab331 || (G.crab331 = {}) });
    if (crab331) crab331.chain(hunt170);
  } catch (e) { crab331 = null; console.warn('[crab331] not built: ' + (e && e.message)); } }
  if (SPRING302.on) { try { spring302 = createSpring302({ scene, heightAt, hunter: () => hunter, particles, sfx, toast: (a, b) => toast238(a, b), cook: () => cook286, busy: () => !!G.forging, riding: () => !!(mount238 && mount238.riding) }); } catch (e) { spring302 = null; console.warn('[spring302] not built: ' + (e && e.message)); } }
  if (CARAVAN305.on && desert283 && valley) {
    try {
      const kit = clothKit305({ scene, assets, part, log, project, labels: $('labels'), hunter: () => hunter });
      const deps = { kit, scene, assets, part, heightAt, colliders: world.colliders, G, ITEMS, camera, sfx, log, banner, toast: toast238, project, labels: $('labels'), hunter: () => hunter, dialogue: () => valley.dialogue,
        take: (id, x, y, z) => { const to = new THREE.Vector3(x, y, z), it = makeLoot(id, to.clone(), to, 0, true); if (it) pickUp(it); return !!it; }, save: (why) => saveGame(why, { sync: false }), mapTouch: () => map221?.touch(),
        quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead' || danger218() };
      caravan305 = createCaravan305(deps);
      deps305 = deps;
      if (SPIRE316.on) { try { spire316 = createSpire316({ ...deps, kit: clothKit305({ scene, assets, part, log, project, labels: $('labels'), hunter: () => hunter, red: true }), reveal: (x, z, r) => (map221 && map221.reveal ? map221.reveal(x, z, r) : 0) }); } catch (e) { spire316 = null; console.warn('[spire316] not built: ' + (e && e.stack || e)); } }
    } catch (e) { caravan305 = null; console.warn('[caravan305] not built: ' + (e && e.stack || e)); }
  }
  if (CR245.C) { try { const n245 = dressCrag245(CR245.C, { scene, colliders: world.colliders, heightAt }); log('crag245 dressed: ' + JSON.stringify(n245)); } catch (e) { console.warn('[crag245] not dressed: ' + (e && e.message)); } }
  try {
    mount238 = await createMount238({
      scene, hunter, sfx, camera, cam, colliders: world.colliders, log, toast: toast238, particles,
      inBounds: (x, z) => env238Of().inBounds(x, z),
      onLeft: () => { if (started) saveGame('mount239', { sync: false }); },
      afloat: () => !!(boat248 && boat248.aboard),
      attacking: () => {
        const t = hunt170 ? hunt170.camTarget() : null;
        if (t && fight241(t.x, t.z, hunter.pos.x, hunter.pos.z)) return 2;
        if (!beast || !beast.alive || !beast.root.visible || !beast.noticed) return 0;
        return FIX252.attack.states.test(beast.state) && Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < FIX252.attack.near ? 1 : 0;
      },
      danger: () => (beast && beast.alive && beast.root.visible && beast.noticed && Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < 20 ? 'イノシシ' : null),
      boar256: () => (beast && beast.alive && beast.root.visible ? beast.pos : null),
      threat: () => {
        const t = hunt170 ? hunt170.camTarget() : null;
        if (t && (!HORSE241.on || fight241(t.x, t.z, hunter.pos.x, hunter.pos.z))) return t;
        if (!beast || !beast.alive || !beast.root.visible || !beast.noticed) return null;
        if (mount238 && mount238.riding && (HORSE247.on || mount238.speed > MOUNT238.boarOutrun)) return null;
        return Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < MOUNT238.boarR ? beast.pos : null;
      },
    });
  } catch (e) { mount238 = null; console.warn('[mount238] not built: ' + (e && e.message)); }
  if (BOAT248.on) {
    try {
      const dep248 = {
        scene, hunter, sfx, camera, cam, colliders: world.colliders, log, toast: toast238, particles, quality: QUALITY, map: () => map221,
        onLeft: () => { if (started) saveGame('boat248', { sync: false }); },
        danger: () => (beast && beast.alive && beast.root.visible && beast.noticed && Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < 20 ? 'イノシシ' : null),
        give: (ids, x, y, z) => {
          for (const id of ids) {
            if (!ITEMS[id] || (id === 'ore' && !valley)) continue;
            const to = new THREE.Vector3(x, y, z), it = makeLoot(id, to.clone(), to, 0, true);
            if (it) { pickUp(it); return id; }
          }
          return '';
        },
      };
      boat248 = await createBoat248(dep248);
      if (boat248) boat248.load(G.boat248 || null);
      if (RIVER253.on) {
        try {
          const r253 = await createRiver253({ ...dep248, ring: (x, z, a) => { if (valley) valley.swimRing238(x, z, a); } });
          if (r253) { boat248 = pairBoats253(boat248, r253); boat248.loadRiver(G.boat248 || null); }
        } catch (e) { console.warn('[river253] not built: ' + (e && e.message)); }
      }
      try {
        const s303 = boat248 ? await createSea303(dep248) : null;
        if (s303) { boat248 = pairSea303(boat248, s303); boat248.loadSea(G.boat248 || null); }
      } catch (e) { console.warn('[sea303] not built: ' + (e && e.message)); }
      try {
        const s329 = boat248 && sea329 ? await createBoat329(dep248) : null;
        if (s329) { boat248 = pair329(boat248, s329); boat248.loadBay(G.boat248 || null); }
      } catch (e) { console.warn('[boat329] not built: ' + (e && e.message)); }
    } catch (e) { boat248 = null; console.warn('[boat248] not built: ' + (e && e.message)); }
  }
  if (ROPE241.on) { try { rope241 = await createRope241View({ scene, camera, hunter }); } catch (e) { rope241 = null; console.warn('[rope241] view not built: ' + (e && e.message)); } }
  if (OUTER298.on && outer297) {
    try {
      outer298 = createPlay298({
        scene, G, ITEMS, $, sfx, log, toast: toast238, banner, project, labels: $('labels'), part: (file, name) => part(assets, file, name), oreMesh: () => (valley ? valley.lootMesh() : null),
        hunter: () => hunter, critters: () => critters, field: () => field218, map: () => map298, save: (why) => saveGame(why, { sync: false }),
        take: (id, x, y, z) => { const to = new THREE.Vector3(x, y, z), it = makeLoot(id, to.clone(), to, 0, true); if (it) pickUp(it); return !!it; },
        quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead' || danger218(),
      });
      outer298.sync();
    } catch (e) { outer298 = null; console.warn('[outer298] not built: ' + (e && e.stack || e)); }
    try {
      const el = document.createElement('div'); let was = '';
      el.id = 'hide314'; el.style.cssText = 'position:fixed;left:50%;bottom:118px;transform:translateX(-50%);color:#dfe8cf;font:13px/1.5 sans-serif;letter-spacing:.08em;text-shadow:0 1px 3px rgba(0,0,0,.8);opacity:0;transition:opacity .35s;pointer-events:none;z-index:6'; document.body.appendChild(el);
      hide314 = createHide314({ hunter: () => hunter, crouch: () => !!(bow275 && bow275.crouch), tall: (x, z) => (south361 && inSouth361(x, z) ? south361.tall313(x, z) : sea329 && (x < SEA329.x0 || on348(x, z)) ? sea329.tall313(x, z) : outer297.tall313(x, z)), critters: () => critters, toast: toast238, log,
        label: (t) => { if (t === was) return; was = t; if (t) el.textContent = t; el.style.opacity = t ? '.92' : '0'; } });
    } catch (e) { hide314 = null; console.warn('[hide314] not built: ' + (e && e.message)); }
    if (outer298 && deps305) { try { shrine311 = createShrine311({ ...deps305, play: () => outer298 }); } catch (e) { shrine311 = null; console.warn('[shrine311] not built: ' + (e && e.message)); } }
    if (TRAIL307.on && outer298 && caravan305 && deps305) { try { trail307 = createTrail307({ ...deps305, play: () => outer298, paper: () => map298, skin: () => !!caravan305 && caravan305.skin, camp: [0, 12], home: [3.95, 15.7] }); if (trail307) trail307.sync(); } catch (e) { trail307 = null; console.warn('[trail307] not built: ' + (e && e.stack || e)); } }
  if (outer298 && deps305) { try { keep319 = createKeep319({ ...deps305, play: () => outer298, cloths: () => (trail307 ? trail307.list() : null) }); } catch (e) { keep319 = null; console.warn('[keep319] not built: ' + (e && e.stack || e)); } }
  }
  if (FIELD218.on) {
    try {
      field218 = createField218({
        scene, assets, part, heightAt, colliders: world.colliders, G, $, sfx, particles, log, camera, cam, project,
        labels: $('labels'), campAnvil: LAYOUT.anvil, hunter: () => hunter,
        save: (why) => saveGame(why),
        openForge: (st) => openCraft(st),
        danger: danger218,
        quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead',
      });
      field218.build();
    } catch (e) { field218 = null; console.warn('[field218] not built: ' + (e && e.message)); }
  }
  if (STORY218.on && valley) {
    try {
      story218 = createStory218({
        scene, assets, part, heightAt, colliders: world.colliders, G, $, sfx, log, camera, valley, banner,
        mapTouch: () => map221?.touch(),
        hunter: () => hunter, save: (why) => saveGame(why), kills: () => G.kills,
        quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead',
      });
      story218.build();
    } catch (e) { story218 = null; console.warn('[story218] not built: ' + (e && e.message)); }
  }
  try {
    fish223 = await createFish223({
      scene, G, $, log, sfx, particles, heightAt, hunter: () => hunter, save: (why) => saveGame(why, { sync: false }),
      toast: (title, sub) => { const el = $('toast218'); if (!el) return; el.innerHTML = `<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}`; el.classList.add('on'); clearTimeout(map221Toast); map221Toast = setTimeout(() => el.classList.remove('on'), 2600); },
      danger: () => danger218() || (FISH227.on && !!critters && critterThreat227(critters.list, hunter.pos.x, hunter.pos.z)),
      quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead',
      held: () => keys.has('KeyF') || mouse.left || (FISH227.on && use227 !== null), click: () => mouse.left,
      lens: () => camera.position,
      dusk: () => wx.target === 'dusk' || wx.target === 'night', rain: () => wx.target === 'rain',
      serpent: () => serpent221, map: () => map221, field: () => field218, closeInv: () => closeInv218(), addFloat: (t, p, c) => addFloat(t, p, c),
      caught: (id, cm, how) => { if (ura332) ura332.fish(id, how); },
    });
  } catch (e) { fish223 = null; console.warn('[fish223] not built: ' + (e && e.message)); }
  if (dive330) { try { dive330.life = await createLife330({ scene, assets, low: QUALITY.level === 'low', fadeOf: (m) => (world.gateFade && world.gateFade.get(m)) || null, fishModel: (n) => (fish223 ? fish223.model(n) : null) }); } catch (e) { console.warn('[dive330] life not built: ' + (e && e.stack || e)); } }
  try {
    cook286 = await createCook286({
      scene, G, $, log, sfx, particles, heightAt, assets, camera, hunter: () => hunter, save: (why) => saveGame(why, { sync: false }),
      toast: (title, sub) => toast238(title, sub), danger: () => danger218(), quiet: () => !started || uiOpen || !!G.forging || !!titleBlend || hunter.state === 'dead',
      field: () => field218, closeInv: () => closeInv218(), addFloat: (t, p, c) => addFloat(t, p, c), fire: () => world.flame.position,
      night: () => !!(night279 && night279.night()) || wx.target === 'night', riding: () => !!(mount238 && mount238.riding) || !!(boat248 && boat248.aboard),
      shade: (p) => shade302(heightAt, p.x, p.y, p.z, SUN_OFFSET.x, SUN_OFFSET.y, SUN_OFFSET.z), pace: () => (caravan305 && caravan305.skin ? CARAVAN305.thirst : 1), wet: (p) => springDepth302(p.x, p.z, heightAt(p.x, p.z)) > SPRING302.wet,
      fishCan: () => !!(fish223 && fish223.restHint()), makeLoot: (id, from, to, t) => makeLoot(id, from, to, t, false), lootSpot: (p) => { resolveLootSpot(p); p.y = heightAt(p.x, p.z); return p; },
      fires: () => (bay335 ? bay335.fires : null),
    });
  } catch (e) { cook286 = null; console.warn('[cook286] not built: ' + (e && e.message)); }
  if (SEAFIN335.on && sea329) { try { bay335 = createBay335({ scene, assets, part, heightAt, particles, sfx, camera, colliders: world.colliders, hunter: () => hunter, crab: () => crab331, npcs: () => (valley ? valley.npcs : null), cook: () => cook286, dive: () => dive330, toast: (a, b, ms) => toast238(a, b, ms), addFloat: (t, p, c) => addFloat(t, p, c), log, quiet: () => !started || uiOpen || !!G.forging || !!titleBlend }); } catch (e) { bay335 = null; console.warn('[bay335] not built: ' + (e && e.stack || e)); } }
  if (SEAFIN336.on && sea329) { try { bay336 = createLife336({ G, hunter, scene, sfx, particles, addFloat, levelOf, makeLoot, resolveLootSpot, saveGame, log, colliders: world.colliders, onKill: questKill, map: () => map221, critters: () => critters, crab: () => crab331, wild: () => wild236, beast: () => beast, beastScale: BEAST_SCALE, warm: warmTex225, warmWait: warmWait225, warmProg: warmProg271, hitFx: (charge, killed) => { G.hitShake = 0.001; sfx.hit(charge, killed); hunter.addBlood('hit', 1, { charge, weapon: hunter.weaponId }); }, playerHit: (dmg, heavy) => { sfx.hurt(); G.hitstop = 0.09; G.hitShake = 0.001; $('vignette').style.opacity = 1; addFloat('-' + dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch'); particles.burst('dust', hunter.pos.clone().setY(hunter.pos.y + 0.3), 10, { speed: 3, up: 2 }); log('player hit ' + dmg + ' hp=' + hunter.hp + ' (bay336)'); } }); if (bay336 && hunt170) bay336.chain(hunt170); } catch (e) { bay336 = null; console.warn('[bay336] not built: ' + (e && e.stack || e)); } }
  if (STORY223.on && valley) {
    try {
      story223 = createStory223({
        scene, assets, part, heightAt, colliders: world.colliders, G, $, sfx, log, camera, valley, banner,
        hunter: () => hunter, save: (why) => saveGame(why),
        guards: { oni: () => oni220, apex: () => (apex220 ? apex220.wolf : null), serpent: () => (serpent221 ? serpent221.snake : null), eagle: () => (eagle222 ? eagle222.bird : null) },
        kills: (book) => (map221 && map221.state && map221.state.kills ? map221.state.kills[book] || 0 : 0),
        cloths: () => ({ n: G.s218.found.length, all: !story218 || G.s218.found.length >= story218.pieces.length }),
        mapTouch: () => { if (map221) map221.touch(); },
        onGift: () => { if (genzoGrant226(G.owned, G.s223)) { log('genzo226: 源蔵の山刀 given'); updateWeaponLabel(); if (craftUI.isOpen) renderCraft(); } },
      });
      story223.build();
    } catch (e) { story223 = null; console.warn('[story223] not built: ' + (e && e.message)); }
  }
  if (quest231) { try { quest231.build(); } catch (e) { quest231 = null; console.warn('[quest231] not built: ' + (e && e.message)); } }
  cam.target.copy(hunter.pos).setY(hunter.pos.y + 1.45);
  for (const type of Object.keys(particles.mats)) particles.burst(type, hunter.pos, 1);
  hot119Warm();
  step134(LOAD134.at.life + (LOAD134.at.light - LOAD134.at.life) * 0.8, LOAD134.text.life);
  await frame134();
  seed123();
  if (PERF123.on && PERF123.low && window.__perf96) {
    const M = window.__perf96.PERF96M;
    M.every = Math.max(M.every, PERF123.mirrorEvery); M.far = Math.min(M.far, PERF123.mirrorFar);
  }
  mark134('spawn seeded');
  step134(LOAD134.at.light, LOAD134.text.light);
  await frame134();
  if (PHONE362.on) {
    build362({ scene, camera, renderer, trees: world.trees, models: assets.trees, batched: batchMats253(scene) });
    install362(renderer);
    const at = TITLE_CAM.shots.find((s) => s.name === 'camp'), y0 = heightAt(hunter.pos.x, hunter.pos.z);
    await load362({ frame: frame134, fog: scene.fog.far, at: [[hunter.pos.x, y0 + 2.4, hunter.pos.z - 4]].concat(at && at.from ? [at.from, at.to] : []), first: [hunter.root, beast.root], soon: [beast.root], skip: new Set(Object.values(hunter.weapons).map((w) => w.mesh)),
      step: (k) => step134(LOAD134.at.light + (LOAD134.at.draw - LOAD134.at.light) * k, LOAD134.text.light) });
    PREWARM92.programs = load134.programs = renderer.info.programs.length;
    mark134('scene warm');
  } else {
  instance236(scene, THREE);
  warm253(scene);
  if (PREWARM92.on && LOAD134.on && PERF123.on) await prewarmScene134();
  else if (PREWARM92.on) prewarmScene92();
  else { const t92 = performance.now(); renderer.compile(scene, camera); PREWARM92.sceneMs = Math.round(performance.now() - t92); }
  unwarm253();
  ghostRT280();
  mark134('scene warm');
  }
  if (!PHONE362.on) scene.traverse((o) => { const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of ms) for (const k in m) { const v = m[k]; if (v && v.isTexture && v.image && !renderer.properties.get(v).__webglInit) warmTex225(v); } });
  for (const it of particles.items) it.mesh.visible = false;
  particles.next = 0;
  const saved = readSave();
  if (saved) applySave(saved);
  else syncCampHistory();
  if (PHONE362.on) for (const id of G.owned) ready362(hunter.weapons[id] && hunter.weapons[id].mesh, id === hunter.weaponId);
  step134(LOAD134.at.forge, LOAD134.text.forge);
  await frame134();
  if (PREWARM92.on && LOAD134.on && !PHONE362.on) await prewarmCraft134();
  else if (PREWARM92.on && !PHONE362.on) prewarmCraft92();
  mark134('smithing warm');
  step134(1, LOAD134.text.done);
  wx.set(weather234(G.quest231, weatherForHunt(G.kills + 1)), true);
  updateWeaponLabel();
  $('load').textContent = saved ? `準備完了（記録を読み込んだ: 討伐 ${saved.kills}${saved.ground.length ? `・森に残した素材 ${saved.ground.length}` : ''}）` : '準備完了';
  setupTitleMenu(saved);
  $('startBtn').disabled = false;
  $('startBtn').onclick = () => {
    unlockAudio();
    if (started) { if (titleBlend) finishTitleExit(); return; }
    const fromTitle = title.on;
    const woke218 = wake218();
    if (fromTitle) startTitleExit();
    endTitle();
    started = true;
    if (fromTitle) {
      $('start').classList.add('leaving');
      document.body.classList.remove('titling');
    } else $('start').style.display = 'none';
    if (woke218) banner(woke218.name, '休み処で目を覚ました', 2.2);
    else banner('拠点', '赤い布の門の先が狩り場だ', 2.2);
    if (PHONE362.lite && LITE378.why === 'gpu' && !SETTINGS.lite378) { saveSettings({ lite378: 1 }); setTimeout(() => toast238(TEXT378.auto[0], TEXT378.auto[1], 8000), 3200); log('lite378 auto: told (' + LITE378.gpu + ')'); }
  };
  $('start').addEventListener('pointerdown', () => unlockAudio());
  startTitle();
  window.__hunt = {
    get outer297() { return outer297; }, OUT297,
    LITE378, get slow378() { return slow378; },
    get sea329() { return sea329; }, get south361() { return south361; }, SOUTH361, SEA329, TIDE329, tideSet329,
    get crab331() { return crab331; }, CRAB331,
    get prints344() { return prints344; },   get bay336() { return bay336; }, SEAFIN336,
    post, SLASH, KILL, DEATH, RUSH, RAGE, LIFE, FELL91, PREWARM92, WARM225, DRAW105, PERF123, FIGHTCAM, fightCam, FIX181, LK181,
    FRAME117, frame117,
    QA119, qa119,
    TALK187, talk187, BANK187, bank187,
    MINE198, mine185,
    CAM204, occ204, mine204K,
    CAM213, cam213, LIFT216M, lift216,
    CAM217, cam217,
    CAM209, cam209, cam209Info: () => ({ pin: cam209.pin, pins: cam209.pins, ld: +cam209.ld.toFixed(2), fight: cam209.fight.on, hid: valley && valley.trunks209 ? valley.trunks209.hidden : null, hides: valley && valley.trunks209 ? valley.trunks209.hides : null }),
    FIX190, fix190Why() {
      const vy = cam.yaw + cam.occSwing, dx = Math.sin(vy), dz = Math.cos(vy), cp = Math.cos(cam.pitch), L = cam.dist * cp, P = cam.target, hit = [];
      for (const c of world.colliders) {
        if (c.low || c.prop) continue;
        const fx = P.x - c.x, fz = P.z - c.z, r = c.r + 0.35, b = fx * dx + fz * dz, disc = b * b - (fx * fx + fz * fz - r * r);
        if (disc > 0 && -b - Math.sqrt(disc) > 0 && -b - Math.sqrt(disc) < L) hit.push({ t: +(-b - Math.sqrt(disc)).toFixed(2), r: +c.r.toFixed(2), x: +c.x.toFixed(1), z: +c.z.toFixed(1), keys: Object.keys(c).join(' '), top: c.top !== undefined ? +c.top.toFixed(2) : null });
      }
      return { occ: +occlusionDistance(P, dx, dz, L, Math.tan(cam.pitch)).toFixed(2), clear: valley ? +Math.min(L, valley.camClear(P, dx, dz, L, Math.tan(cam.pitch))).toFixed(2) : null, L: +L.toFixed(2), hit };
    },
    DOWNCAM141, down141, CAM343M, boom343S,
    IMPACT,
    TRAIL61,
    REMATCH98,
    rematch98: () => ({ ...beast.rematch98Info(), hunt: R98.hunt, last: R98.last }),
    branch203: (a) => {
      if (a === 'temper' && beast.alive) {
        const n = beast.huntNo || G.kills + 1;
        beast.reset(temperedHp(beastHpFor(n)), n, { tempered: true });
        if (R98.hunt) R98.hunt.tempered = true;
      }
      return { tempered: !!beast.tempered, due: temperedDue(G.quests, G.kills + 1), hp: beast.hp, maxHp: beast.maxHp, crashes: G.huntCrash | 0, breaks: beast.breaks203 || 0,
        state: beast.state, raged: !!beast.raged, glow: +(beast.spineGlow || 0).toFixed(2), tally: { ...G.tally }, weapon: hunter.weaponId, hunt: R98.hunt, last: R98.last };
    },
    SLASH102M,
    slash102(on) {
      if (on === true || on === false) SLASH102.on = on;
      return { on: SLASH102.on, shoving: !!G.shove102 };
    },
    trail61(on) {
      if (on !== undefined) { TRAIL61.on = !!on; trail.clear(); }
      return { on: TRAIL61.on, len: trail.base.length, breaks: trail.brk.filter(Boolean).length, ...trail.stat61 };
    },
    TRAIL220,
    trail220(on) {
      if (on !== undefined) { TRAIL220.on = !!on; trail.clear(); }
      return { on: TRAIL220.on, len: trail.base.length, ...trail.stat220 };
    },
    impact(charge = 1, dir = 1) {
      if (!beast.root.visible) return 'no hunt: walk past the gate first';
      let best = null;
      for (const s of beast.hurtSpheres()) {
        const d = s.c.distanceTo(hunter.pos) - s.r;
        if (!s.head && (!best || d < best.d)) best = { ...s, d };
      }
      if (!best) return 'no hurt spheres';
      const c = Math.max(0, Math.min(1, Number(charge) || 0));
      const to = tmpA.copy(best.c).sub(hunter.pos).setY(0).normalize();
      const contact = best.c.clone().addScaledVector(to, -best.r * 0.7);
      contact.y = beast.pos.y + 1.1 * BEAST_SCALE;
      const sweep = new THREE.Vector3(-to.z * dir, -0.25, to.x * dir).normalize();
      if (!(beast.flinchDir === 1 || beast.flinchDir === -1)) beast.flinchDir = 1;
      const F = WEAPON_FEEL[hunter.weaponId] || {};
      playImpact(contact, sweep, c, false, { hitstopMul: F.hitstopMul ?? 1, hitstopAdd: (F.hitstopAdd || 0) * (0.4 + 0.6 * c), shake: F.shake ?? 1 });
      return { charge: c, hitstopMs: Math.round(G.hitstop * 1000), weapon: hunter.weaponId };
    },
    GRIME,
    grime(kind, amount, opt = {}) {
      if (!kind) return hunter.marksState();
      if (kind === 'clean') return hunter.addGrime('clean', 0, { instant: amount === true });
      if (kind === 'blood' || kind === 'hit' || kind === 'gather') {
        for (let i = 0; i < Math.max(1, Math.round(amount ?? 1)); i++) hunter.addBlood(kind === 'gather' ? 'gather' : 'hit', 1, opt);
        return hunter.marksState();
      }
      return hunter.addGrime(kind, amount ?? 0.4, { region: 'all', ...opt });
    },
    CAM_FOLIAGE,
    CAM_OCCLUDE,
    camOcc(arg) {
      if (arg === true || arg === false) {
        CAM_OCCLUDE.on = arg;
        if (!arg) { cam.yaw += cam.occSwing; cam.occSwing = 0; cam.occGoal = 0; occState.vel = 0; }
        return 'CAM_OCCLUDE.on = ' + arg;
      }
      const st = occState, cp = Math.cos(cam.pitch), want = cam.dist - (hunter.state === 'charge' ? hunter.charge * 0.9 : 0);
      const names = ['clear', 'hunter hidden', 'beast hidden', 'lens in collider'];
      if (arg === 'scan') {
        gatherOccluders(cam.target.x, cam.target.z, want * cp + 1);
        const maxS = st.lockOn ? CAM_OCCLUDE.lockSwing : CAM_OCCLUDE.maxSwing, out = [];
        for (let k = -CAM_OCCLUDE.steps; k <= CAM_OCCLUDE.steps; k++) {
          const o = maxS * k / CAM_OCCLUDE.steps;
          out.push({ o: +o.toFixed(3), r: names[occTest(o, want * cp, CAM_OCCLUDE.sightPad, st.lockOn)] });
        }
        return out;
      }
      const f = (v) => (v === undefined || v === null ? v : +v.toFixed(3));
      return { on: CAM_OCCLUDE.on, yaw: f(cam.yaw), view: f(cam.yaw + cam.occSwing), swing: f(cam.occSwing), goal: f(cam.occGoal),
        center: names[st.center], blockedFor: f(st.blockT), clearFor: f(st.clearT), canSwing: st.can, lockOn: st.lockOn,
        idle: f(Math.min(cam.turnIdle, 99)), soft: f(cam.occSoft), softPulling: st.pulled, first: st.first, occ: f(cam.occ), want: f(want),
        lens: [f(camera.position.x), f(camera.position.y), f(camera.position.z)], near: occNear.length };
    },
    life(state) {
      if (!beast.root.visible || !beast.alive) return 'no hunt: walk past the gate first';
      return beast.forceLife(state, hunter.pos);
    },
    rush() {
      if (!beast.root.visible || !beast.alive) return 'no hunt: walk past the gate first';
      beast.noticed = true; beast.foraging = false; beast.setState('chargeTell');
      return beast.state;
    },
    rage() {
      if (!beast.root.visible || !beast.alive) return 'no hunt: walk past the gate first';
      beast.forceRage();
      return beast.state;
    },
    WOUNDS,
    wound(n = 0, hpShare, weapon = hunter.weaponId) {
      if (!beast.root.visible) return 'no hunt: walk past the gate first';
      if (hpShare !== undefined && beast.alive) beast.hp = Math.max(1, Math.round(beast.maxHp * Math.max(0, Math.min(1, hpShare))));
      const r = n > 0 ? beast.testWounds(n, weapon) : {};
      return { ...r, wounds: beast.wounds.length, limpLeg: beast.limpLeg, hurt: beast.hurt, hp: beast.hp + ' / ' + beast.maxHp };
    },
    FLEE, BLOOD_TRAIL,
    flee(arg) {
      if (!beast.root.visible || !beast.alive) return 'no hunt: walk past the gate first';
      if (arg === 'status') return { ...beast.fleeStatus(), track: G.track ? { lost: G.track.lost, arrow: +G.track.arrow.toFixed(1) } : null };
      if (typeof arg === 'number') beast.hp = Math.max(1, Math.round(beast.maxHp * Math.max(0, Math.min(1, arg))));
      beast.startFlee(hunter.pos, world.colliders);
      return beast.fleeStatus();
    },
    sweep() {
      if (!beast.root.visible || !beast.alive) return 'no hunt: walk past the gate first';
      beast.forceScoop(hunter.pos);
      return beast.state;
    },
    WEATHER, weatherForHunt,
    weather(name, ease = false) {
      if (name === undefined) return { now: wx.target, label: wx.live.label, forced: !!wxForced, next: weatherForHunt(G.kills + 1) };
      if (name === 'auto' || name === null) { wxForced = null; wx.set(weather234(G.quest231, weatherForHunt(G.kills + 1)), !ease); return 'auto: ' + wx.target; }
      if (!WEATHER.presets[name]) return 'unknown weather: ' + Object.keys(WEATHER.presets).join(' | ') + ' | auto';
      wxForced = name; wx.set(name, !ease);
      log('weather forced ' + name);
      return wx.target;
    },
    TITLE_CAM, TITLE78,
    title(i) {
      if (i !== undefined && title.on) {
        const n = TITLE_CAM.shots.length;
        title.shot = ((Math.floor(Number(i)) % n) + n) % n; title.t = 0; title.lookSet = false; t78.gyOk = false;
      }
      return { on: title.on, shot: title.shot, name: TITLE_CAM.shots[title.shot]?.name, t: +title.t.toFixed(2), blending: !!titleBlend };
    },
    G, cam, keys, mouse, LAYOUT, THREE, camera, renderer, scene, QUALITY, resGov,
    get hunter() { return hunter; }, get beast() { return beast; }, get world() { return world; }, get birds() { return birds; },
    step(seconds, hold = {}) {
      for (const k of hold.keys || []) keys.add(k);
      if (hold.mouse) mouse.left = true;
      if (hold.dodge) dodgeBuf = 0.18;
      const n = Math.round(seconds * 60);
      for (let i = 0; i < n; i++) tick(1 / 60);
      for (const k of hold.keys || []) keys.delete(k);
      if (hold.mouse) mouse.left = false;
    },
    interact, clickLoot, openCraft, saveGame, readSave, resetSave,
    get field218() { return field218; }, get inv218() { return inv218; }, openInv218, closeInv218, FST, respawnAtCamp,
    get story218() { return story218; },
    get story223() { return story223; },
    CRAFT76, craft76: () => craftUI.readout(), craftUI, closeCraft,
    armor229,
    get quest231() { return quest231; },
    GATHER,
    gather(item, opts = {}) {
      if (item === 'all') { const n = gatherAll(); return { queued: n, state: hunter.state, queue: G.gatherQueue.map((l) => l.id) }; }
      const left = G.loot.filter((l) => !l.picked && l.landed);
      if (!left.length) return 'no drops on the ground';
      let it = item && typeof item === 'object' ? item : null;
      if (!it) {
        const pool = typeof item === 'string' ? left.filter((l) => l.id === item) : left;
        if (!pool.length) return 'no ' + item + ' on the ground: ' + left.map((l) => l.id).join(', ');
        it = pool.reduce((a, b) => (hunter.pos.distanceTo(a.to) <= hunter.pos.distanceTo(b.to) ? a : b));
      }
      const ok = clickLoot(it, opts);
      return { queued: ok, state: hunter.state, target: (G.gather?.item || G.autoTarget)?.id || null, queue: G.gatherQueue.map((l) => l.id) };
    },
    FORGE_SCENE, startForge, skipForge,
    FORGE58,
    FORGE113,
    HOT119, HOT119U,
    FORGE129,
    GORE72,
    gore72: (cmd, a, b) => {
      if (cmd === 'hit') hunter.gore72Hit(a ?? 1, b ?? 0.6);
      else if (cmd === 'clean') hunter.gore72Clean(1);
      return hunter.gore72State();
    },
    forge58(a) {
      if (a === false || a === true) FORGE58.on = a;
      const f = G.forging, fx = G.forgeFx, r = (v) => +(+v || 0).toFixed(2);
      const S = f?.T || FORGE58, t = f ? f.t : 0;
      const phase = !f ? 'idle' : !f.f58 ? 'pass46' : f.walking ? 'walk' : t < S.lift[0] ? 'heat' : t < S.lift[1] ? 'draw'
        : f.hits < S.hits.length ? 'hammer' : (f.f113 && t >= S.present && t < S.reveal) ? 'present' : t < S.reveal ? 'quench' : 'reveal';
      return { on: FORGE58.on, active: !!f, id: f?.id || null, phase, t: r(t), hits: f?.hits ?? 0, quenched: !!f?.quenched,
        revealed: !!f?.revealed, blankHeat: r(f?.blade?.userData.heat), handHeat: r(fx?.heat), camW: r(fx?.w),
        hunterState: hunter.state, toSpot: f?.spot ? r(Math.hypot(f.spot.x - hunter.pos.x, f.spot.z - hunter.pos.z)) : null,
        toAnvil: r(Math.hypot(FST.anvil.x - hunter.pos.x, FST.anvil.z - hunter.pos.z)),
        equipped: hunter.weaponId, owned: [...G.owned], levels: { ...G.levels }, inv: { ...G.inv } };
    },
    WEAPON_FEEL,
    CRAFT219,
    equip(id) {
      if (!WEAPON_FEEL[id] || !hunter.weapons[id]) return 'unknown weapon: ' + Object.keys(WEAPON_FEEL).join(' | ');
      hunter.equip(id); updateWeaponLabel(); syncCampHistory();
      return hunter.weaponId;
    },
    trophies: (n) => world.trophies(n),
    SEP,
    FLOW100,
    sep(a) {
      if (a === 'reset') SEPDBG.min = Infinity;
      const s = sepClear(), r = (v) => (v == null || !isFinite(v) ? null : +v.toFixed(3));
      return {
        cur: r(s.d), min: r(SEPDBG.min), shape: s.shape, beast: beast.state, hunter: hunter.state,
        centre: r(Math.hypot(hunter.pos.x - beast.pos.x, hunter.pos.z - beast.pos.z)),
      };
    },
    C81, CARVE81,
    carve81(a) {
      if (a === 'go') { if (G.c81) return 'already carving'; if (!carvePrompt81()) return 'nothing to carve here'; startCarve81(); }
      if (a === 'skip') skipCarve81('qa');
      const c = G.c81, r = (v) => +v.toFixed(2);
      return { on: C81.on, offer: carvePrompt81(), carved: !!beast?.carved81, bodyDist: beast && carveValid81() ? r(carveBodyDist81()) : null,
        active: c ? { phase: c.phase, t: r(c.t), hunterT: r(hunter.t), spot: [r(c.spot.x), r(c.spot.z)], side: c.side, cuts: c.cuts, collected: c.collected } : null,
        camW: r(C81CAM.w), cards: cards81.map((k) => `${k.id}x${k.n}`), cuts: beast?.carve81N || 0, last: c81Last, hunterState: hunter.state };
    },
  };
  window.__carve81 = (on) => {
    if (on !== undefined) {
      C81.on = !!+on;
      if (!C81.on) {
        if (G.c81 && G.c81.phase === 'carve') skipCarve81('off');
        G.c81 = null; C81CAM.w = 0; C81CAM.side = 0;
        for (const k of cards81) k.el.remove();
        cards81.length = 0;
        carveLbl81.style.display = 'none';
      }
    }
    return window.__hunt.carve81();
  };
  window.__gore72 = (on) => {
    if (on !== undefined) GORE72.on = !!+on;
    return hunter.gore72State();
  };
  mark134('ready');
  if (LOAD134.on) setTimeout(() => document.body.classList.add('done134'), 900);
  requestAnimationFrame(frame);
})();
