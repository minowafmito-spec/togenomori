export const SUN357 = {
  on: !(typeof location !== 'undefined' && /[?&]sun357=0\b/.test(location.search)),
  full: 3.8,
};
export const SUN357_GL = '#ifndef SUN357_D\n#define SUN357_D\n' + (SUN357.on
  ? `float sun357 = 0.0;\n#if NUM_DIR_LIGHTS > 0\n  sun357 = clamp(dot(directionalLights[0].color, vec3(0.2126, 0.7152, 0.0722)) / ${SUN357.full.toFixed(2)}, 0.0, 1.0);\n#endif\n`
  : 'float sun357 = 1.0;\n') + '#endif\n';
