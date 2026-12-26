export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uCollide;
uniform float uSize;
uniform float uPR;
uniform float uDim;
uniform float uFocusGalaxy;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform mat3 uTilt0;
uniform mat3 uTilt1;
uniform mat3 uTilt2;
uniform mat3 uTilt3;
uniform vec3 uTint0;
uniform vec3 uTint1;
uniform vec3 uTint2;
uniform vec3 uTint3;

attribute vec3 aP0;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec3 aP4;
attribute vec3 aP5;
attribute vec4 aRand;
attribute float aGroup;
attribute float aScale;

varying vec3 vColor;
varying float vAlpha;
varying float vGlyph;
varying float vSize;

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

vec3 getCenter(int g) {
  if (g == 0) return uC0;
  if (g == 1) return uC1;
  if (g == 2) return uC2;
  return uC3;
}

mat3 getTilt(int g) {
  if (g == 0) return uTilt0;
  if (g == 1) return uTilt1;
  if (g == 2) return uTilt2;
  return uTilt3;
}

vec3 getTint(int g) {
  if (g == 0) return uTint0;
  if (g == 1) return uTint1;
  if (g == 2) return uTint2;
  return uTint3;
}

void main() {
  // Staggered morph: each particle departs slightly earlier or later for organic flow.
  float clampedMorph = clamp(uMorph, 0.0, 5.0);
  float base = min(floor(clampedMorph), 4.0);
  float f = clampedMorph - base;
  float fp = clamp((f - aRand.y * 0.32) / 0.68, 0.0, 1.0);
  fp = fp * fp * (3.0 - 2.0 * fp);
  float m = base + fp;

  float w0 = clamp(1.0 - abs(m - 0.0), 0.0, 1.0);
  float w1 = clamp(1.0 - abs(m - 1.0), 0.0, 1.0);
  float w2 = clamp(1.0 - abs(m - 2.0), 0.0, 1.0);
  float w3 = clamp(1.0 - abs(m - 3.0), 0.0, 1.0);
  float w4 = clamp(1.0 - abs(m - 4.0), 0.0, 1.0);
  float w5 = clamp(1.0 - abs(m - 5.0), 0.0, 1.0);

  int g = int(aGroup + 0.5);
  float side = aGroup < 1.5 ? -1.0 : 1.0;

  // F0 seed vortex: differential spin around the quantum seed.
  vec3 p0 = aP0;
  float r0 = length(p0.xz);
  p0.xz = rot(uTime * 0.85 / (0.35 + r0)) * p0.xz;
  p0 *= 1.0 + 0.05 * sin(uTime * 1.4 + aRand.x * 6.2831);

  // F1 cosmic web: slow celestial drift of interconnected filaments.
  vec3 p1 = aP1;
  p1.xz = rot(uTime * 0.035) * p1.xz;

  // F2 four multiverse galaxies: local spiral rotation, tilted & placed in 3D space.
  vec3 l2 = aP2;
  float r2 = length(l2.xz);
  l2.xz = rot(uTime * 0.44 / (0.45 + r2)) * l2.xz;
  vec3 p2 = getCenter(g) + getTilt(g) * l2;

  // F3 incursion: two realms converge from deep space and collide with tidal tails.
  vec3 c3 = vec3(side * 1.25, side * 0.18, 0.0);
  vec3 l3 = aP3 - c3;
  l3.xz = rot(uTime * 0.18 * side) * l3.xz;
  float approach = 1.0 - clamp(uCollide, 0.0, 1.0);
  vec3 p3 = c3 + l3 + vec3(side * 8.2 * approach, side * 1.5 * approach, -2.0 * approach);

  // F4 singularity: relativistic Keplerian accretion disk + gravitationally lensed Einstein ring.
  vec3 p4 = aP4;
  float isRing = step(0.78, aRand.w);
  float r4 = isRing > 0.5 ? length(p4.xy) : length(p4.xz);
  float ang4 = uTime * 1.35 / pow(max(r4, 1.0), 1.45);
  if (isRing > 0.5) {
    p4.xy = rot(ang4) * p4.xy;
  } else {
    p4.xz = rot(ang4) * p4.xz;
  }

  // F5 wormhole: code glyphs stream past the camera toward emergence.
  vec3 p5 = aP5;
  p5.z = mod(p5.z + 64.0 + uTime * 6.5, 70.0) - 64.0;
  p5.xy = rot(uTime * 0.1) * p5.xy;

  vec3 pos = p0 * w0 + p1 * w1 + p2 * w2 + p3 * w3 + p4 * w4 + p5 * w5;

  // Organic curl turbulence mid-morph so transitions feel gravitational, not linear.
  float trans = sin(fp * 3.14159);
  pos += vec3(
    sin(aRand.x * 40.0 + uTime * 0.6),
    cos(aRand.z * 31.0 + uTime * 0.5),
    sin(aRand.w * 27.0 - uTime * 0.4)
  ) * trans * 1.35;

  vec3 white = vec3(0.97, 0.98, 1.0);
  vec3 ice = vec3(0.576, 0.773, 0.992);
  vec3 deepBlue = vec3(0.22, 0.38, 0.72);

  vec3 c0 = mix(ice, white, 0.5 + 0.5 * aRand.z);
  vec3 c1 = mix(ice, white, aRand.z) * 0.92;

  // Highlight focused galaxy in Chapter 02 Multiverse
  float isFocused = 1.0 - step(0.5, abs(aGroup - uFocusGalaxy));
  float focusBoost = uFocusGalaxy < -0.5 ? 1.0 : mix(0.45, 1.28, isFocused);
  vec3 c2 = mix(getTint(g), white, aRand.z * 0.38) * focusBoost;

  // Incursion shockwave heat at collision core
  float core3 = exp(-length(p3) * 0.46) * smoothstep(0.38, 0.85, uCollide);
  vec3 c3c = mix(side < 0.0 ? ice : vec3(0.78, 0.82, 1.0), vec3(1.0, 0.86, 0.64), core3);

  // Singularity relativistic Doppler beaming
  float t4 = clamp((r4 - 1.75) / 5.2, 0.0, 1.0);
  vec3 c4 = mix(white, ice, smoothstep(0.0, 0.36, t4));
  c4 = mix(c4, deepBlue, smoothstep(0.36, 1.0, t4));
  float beam = isRing > 0.5 ? 1.05 : clamp(1.0 - 0.62 * p4.x / max(r4, 0.001), 0.38, 1.65);
  c4 *= beam;

  vec3 c5 = mix(ice, white, aRand.z);
  vColor = c0 * w0 + c1 * w1 + c2 * w2 + c3c * w3 + c4 * w4 + c5 * w5;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * aScale * uPR * (10.0 / max(-mv.z, 0.1));
  size *= 1.0 + w5 * 0.65 + w0 * 0.22;
  gl_PointSize = clamp(size, 1.0, 44.0 * uPR);
  vSize = gl_PointSize / uPR;
  vGlyph = floor(aRand.x * 16.0);

  float twinkle = 0.74 + 0.26 * sin(uTime * 1.8 + aRand.x * 50.0);
  float flash = 1.0 + w3 * 2.1 * exp(-pow((uCollide - 0.62) * 5.5, 2.0)) * exp(-length(p3) * 0.32);
  float fade5 = smoothstep(-64.0, -48.0, p5.z) * (1.0 - smoothstep(2.5, 6.0, p5.z));
  float galaxyAlpha = mix(1.0, uFocusGalaxy < -0.5 ? 1.0 : mix(0.36, 1.0, isFocused), w2);
  float formationAlpha = 0.55 * w0 + 0.72 * w1 + 0.88 * w2 + 0.82 * w3 + 0.88 * w4 + 0.85 * w5;
  vAlpha = uDim * twinkle * flash * formationAlpha * galaxyAlpha * mix(1.0, fade5, w5);
}
`;

export const particleFragment = /* glsl */ `
uniform sampler2D uAtlas;

varying vec3 vColor;
varying float vAlpha;
varying float vGlyph;
varying float vSize;

void main() {
  vec2 uv = gl_PointCoord;
  float d = length(uv - 0.5);
  float disc = smoothstep(0.5, 0.06, d);
  disc *= disc;

  // Close particles resolve into crisp code glyphs; distant particles glow as stars.
  float glyphMix = smoothstep(7.5, 15.5, vSize);
  float col = mod(vGlyph, 4.0);
  float row = floor(vGlyph / 4.0);
  vec2 auv = vec2((col + uv.x) / 4.0, 1.0 - (row + uv.y) / 4.0);
  float glyph = texture2D(uAtlas, auv).a;

  float a = mix(disc, glyph, glyphMix) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor, a);
}
`;

export const starVertex = /* glsl */ `
uniform float uTime;
uniform float uPR;
attribute float aScale;
attribute float aPhase;
varying float vTwinkle;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aScale * uPR;
  vTwinkle = 0.55 + 0.45 * sin(uTime * (0.55 + aPhase) + aPhase * 40.0);
}
`;

export const starFragment = /* glsl */ `
uniform float uOpacity;
varying float vTwinkle;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vTwinkle * uOpacity;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(0.86, 0.91, 1.0), a);
}
`;

export const ringVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ringFragment = /* glsl */ `
uniform float uOpacity;
uniform float uTime;
varying vec2 vUv;

void main() {
  vec2 p = (vUv - 0.5) * 7.6;
  float d = length(p);
  float ang = atan(p.y, p.x);
  float flicker = 0.93 + 0.07 * sin(uTime * 2.8 + ang * 3.0);

  // Asymmetric Doppler boost on left (approaching) rim
  float doppler = clamp(1.0 - 0.34 * cos(ang), 0.68, 1.38);

  // Razor-sharp photon sphere ring around Schwarzschild radius (~1.48)
  float ring = exp(-pow((d - 1.50) / 0.042, 2.0)) * 1.25 * flicker * doppler;
  // Secondary Einstein gravitational lens halo
  float glow = exp(-pow((d - 1.58) / 0.30, 2.0)) * 0.36 * doppler;
  float halo = exp(-max(d - 1.44, 0.0) * 1.35) * 0.12 * step(1.36, d);

  vec3 color = mix(vec3(0.55, 0.77, 1.0), vec3(0.98, 0.99, 1.0), clamp(ring, 0.0, 1.0));
  float a = (ring + glow + halo) * uOpacity;
  if (a < 0.004) discard;
  gl_FragColor = vec4(color, a);
}
`;

export const accretionDiscVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vLocal;
void main() {
  vUv = uv;
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const accretionDiscFragment = /* glsl */ `
uniform float uOpacity;
uniform float uTime;
varying vec2 vUv;
varying vec3 vLocal;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec2 p = (vUv - 0.5) * 14.0;
  float r = length(p);
  if (r < 1.68 || r > 6.8) discard;

  float ang = atan(p.y, p.x);
  float swirl = ang + uTime * (1.5 / pow(r, 1.15)) + 3.4 / sqrt(r);

  float n1 = noise(vec2(cos(swirl) * r * 1.4, sin(swirl) * r * 1.4));
  float n2 = noise(vec2(r * 3.6 - uTime * 0.4, sin(swirl * 2.0) * 2.2));
  float bands = 0.55 + 0.45 * sin(r * 8.5 - uTime * 1.2 + n1 * 3.0);

  float inner = smoothstep(1.68, 2.25, r);
  float outer = 1.0 - smoothstep(4.4, 6.8, r);
  float density = inner * outer * (0.35 + 0.65 * n1) * (0.6 + 0.4 * n2) * bands;

  // Relativistic Doppler beaming (left side brighter)
  float doppler = clamp(1.0 - 0.48 * (p.x / max(r, 0.001)), 0.45, 1.55);

  float radialT = clamp((r - 1.75) / 4.8, 0.0, 1.0);
  vec3 hot = vec3(0.97, 0.98, 1.0);
  vec3 mid = vec3(0.576, 0.773, 0.992);
  vec3 cool = vec3(0.14, 0.25, 0.52);

  vec3 col = mix(hot, mid, smoothstep(0.0, 0.35, radialT));
  col = mix(col, cool, smoothstep(0.35, 1.0, radialT));
  col *= doppler;

  float a = density * 0.52 * uOpacity;
  if (a < 0.004) discard;
  gl_FragColor = vec4(col, a);
}
`;
