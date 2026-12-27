export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uCollide;
uniform float uSize;
uniform float uPR;
uniform float uDim;
uniform float uFocusGalaxy;
uniform float uWormholeProgress;
uniform float uWarp;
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

  // At any scroll position only the two adjacent formations have non-zero
  // weight. Branching keeps the GPU from evaluating all six formation paths
  // (rotations, pow/exp/atan, galaxy matrices) on every vertex every frame.
  float w0 = clamp(1.0 - abs(m - 0.0), 0.0, 1.0);
  float w1 = clamp(1.0 - abs(m - 1.0), 0.0, 1.0);
  float w2 = clamp(1.0 - abs(m - 2.0), 0.0, 1.0);
  float w3 = clamp(1.0 - abs(m - 3.0), 0.0, 1.0);
  float w4 = clamp(1.0 - abs(m - 4.0), 0.0, 1.0);
  float w5 = clamp(1.0 - abs(m - 5.0), 0.0, 1.0);

  int g = int(aGroup + 0.5);
  float side = aGroup < 1.5 ? -1.0 : 1.0;

  vec3 white = vec3(0.97, 0.98, 1.0);
  vec3 ice = vec3(0.576, 0.773, 0.992);
  vec3 deepBlue = vec3(0.22, 0.38, 0.72);

  float isFocused = 1.0 - step(0.5, abs(aGroup - uFocusGalaxy));
  float focusFactor = uFocusGalaxy < -0.5 ? 1.0 : mix(0.36, 1.0, isFocused);
  float galaxyAlpha = mix(1.0, focusFactor, w2);

  vec3 pos = vec3(0.0);
  vec3 vCol = vec3(0.0);
  float flash = 1.0;
  float fade5 = 1.0;

  if (w0 > 0.0001) {
    // F0 seed vortex: differential spin around the quantum seed.
    vec3 p0 = aP0;
    float r0 = length(p0.xz);
    p0.xz = rot(uTime * 0.85 / (0.35 + r0)) * p0.xz;
    p0 *= 1.0 + 0.05 * sin(uTime * 1.4 + aRand.x * 6.2831);
    pos += p0 * w0;

    vec3 c0 = mix(ice, white, 0.5 + 0.5 * aRand.z);
    vCol += c0 * w0;
  }

  if (w1 > 0.0001) {
    // F1 cosmic web: slow celestial drift of interconnected filaments.
    vec3 p1 = aP1;
    p1.xz = rot(uTime * 0.035) * p1.xz;
    pos += p1 * w1;

    vec3 c1 = mix(ice, white, aRand.z) * 0.92;
    vCol += c1 * w1;
  }

  if (w2 > 0.0001) {
    // F2 four multiverse galaxies: local spiral rotation, tilted & placed in 3D space.
    vec3 l2 = aP2;
    float r2 = length(l2.xz);
    l2.xz = rot(uTime * 0.44 / (0.45 + r2)) * l2.xz;
    vec3 p2 = getCenter(g) + getTilt(g) * l2;
    pos += p2 * w2;

    float focusBoost = uFocusGalaxy < -0.5 ? 1.0 : mix(0.45, 1.28, isFocused);
    vec3 c2 = mix(getTint(g), white, aRand.z * 0.38) * focusBoost;
    vCol += c2 * w2;
  }

  if (w3 > 0.0001) {
    // F3 incursion: two realms converge from deep space and collide with tidal tails.
    vec3 c3 = vec3(side * 1.25, side * 0.18, 0.0);
    vec3 l3 = aP3 - c3;
    l3.xz = rot(uTime * 0.18 * side) * l3.xz;
    float approach = 1.0 - clamp(uCollide, 0.0, 1.0);
    vec3 p3 = c3 + l3 + vec3(side * 8.2 * approach, side * 1.5 * approach, -2.0 * approach);
    pos += p3 * w3;

    // Incursion shockwave heat at collision core
    float core3 = exp(-length(p3) * 0.46) * smoothstep(0.38, 0.85, uCollide);
    vec3 c3c = mix(side < 0.0 ? ice : vec3(0.78, 0.82, 1.0), vec3(1.0, 0.86, 0.64), core3);
    vCol += c3c * w3;

    flash = 1.0 + w3 * 2.1 * exp(-pow((uCollide - 0.62) * 5.5, 2.0)) * exp(-length(p3) * 0.32);
  }

  if (w4 > 0.0001) {
    // F4 singularity: Keplerian accretion disk + camera-billboarded Einstein lensed ring
    // (billboarding the lensed ring keeps the black hole center 100% void from every 360° orbit angle).
    vec3 p4 = aP4;
    float isRing = step(0.78, aRand.w);
    float r4 = isRing > 0.5 ? length(p4.xy) : length(p4.xz);
    float ang4 = uTime * 1.35 / pow(max(r4, 1.0), 1.45);
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    float dopplerX = p4.x;
    if (isRing > 0.5) {
      vec2 ringXY = rot(ang4) * p4.xy;
      dopplerX = ringXY.x;
      p4 = camRight * ringXY.x + camUp * ringXY.y;
    } else {
      p4.xz = rot(ang4) * p4.xz;
      dopplerX = dot(p4, camRight);
    }
    pos += p4 * w4;

    // Singularity relativistic Doppler beaming
    float t4 = clamp((r4 - 1.75) / 5.2, 0.0, 1.0);
    vec3 c4 = mix(white, ice, smoothstep(0.0, 0.36, t4));
    c4 = mix(c4, deepBlue, smoothstep(0.36, 1.0, t4));
    float beam = isRing > 0.5 ? 1.05 : clamp(1.0 - 0.62 * dopplerX / max(r4, 0.001), 0.38, 1.65);
    c4 *= beam;
    vCol += c4 * w4;
  }

  if (w5 > 0.0001) {
    // F5 wormhole: code glyphs stream past the camera toward emergence.
    vec3 p5 = aP5;
    p5.z = mod(p5.z + 64.0 + uTime * 6.5, 70.0) - 64.0;
    p5.xy = rot(uTime * 0.1) * p5.xy;
    pos += p5 * w5;

    vec3 c5 = mix(ice, white, aRand.z);
    vCol += c5 * w5;

    fade5 = smoothstep(-64.0, -48.0, p5.z) * (1.0 - smoothstep(2.5, 6.0, p5.z));
  }

  // Organic curl turbulence mid-morph so transitions feel gravitational, not linear.
  float trans = sin(fp * 3.14159);
  pos += vec3(
    sin(aRand.x * 40.0 + uTime * 0.6),
    cos(aRand.z * 31.0 + uTime * 0.5),
    sin(aRand.w * 27.0 - uTime * 0.4)
  ) * trans * 1.35;

  vColor = vCol;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * aScale * uPR * (10.0 / max(-mv.z, 0.1));
  size *= 1.0 + w5 * 0.65 + w0 * 0.22;
  gl_PointSize = clamp(size, 1.0, 44.0 * uPR);
  vSize = gl_PointSize / uPR;
  vGlyph = floor(aRand.x * 16.0);

  float twinkle = 0.74 + 0.26 * sin(uTime * 1.8 + aRand.x * 50.0);
  float formationAlpha = 0.55 * w0 + 0.72 * w1 + 0.88 * w2 + 0.82 * w3 + 0.88 * w4 + 0.85 * w5;
  vAlpha = uDim * twinkle * flash * formationAlpha * galaxyAlpha * mix(1.0, fade5, w5);

  // Early clip: fully faded particles are pushed outside the clip volume so the
  // GPU never rasterizes their fragments (big fill-rate saving in the wormhole).
  if (vAlpha < 0.006) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
  }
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
  // Only near particles pay for a texture fetch; small stars skip it entirely.
  float glyphMix = smoothstep(7.5, 15.5, vSize);
  float shape = disc;
  if (glyphMix > 0.01) {
    float col = mod(vGlyph, 4.0);
    float row = floor(vGlyph / 4.0);
    vec2 auv = vec2((col + uv.x) / 4.0, 1.0 - (row + uv.y) / 4.0);
    shape = mix(disc, texture2D(uAtlas, auv).a, glyphMix);
  }

  float a = shape * vAlpha;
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

/**
 * 13 Unique 3D Tool Relics (1 instance per tool, ZERO duplicates, ZERO looping):
 * Phase 1 (Chapter 04): Orbiting Gargantua, then sucked & spaghettified INTO the Black Hole on scroll down.
 * Phase 2 (Chapter 06): Those exact 13 unique tools enter the wide mouth of the Wormhole and journey
 *                       DEEPER INWARD (-Z) down the tapering spiral funnel into the distant core as you scroll!
 */
export const toolRelicVertex = /* glsl */ `
uniform float uTime;
uniform float uSwallow;
uniform float uBhOpacity;
uniform float uWhOpacity;
uniform float uWormhole;
uniform float uWormholeProgress;
uniform float uWarp;
uniform float uRelicTotal;

attribute vec4 aOrbit;      // x: orbitRadius, y: startAngle, z: inclinationY, w: atlasIndex (0..12)
attribute vec2 aRelicMeta;  // x: quadSize, y: stagger (0..1)

varying vec2 vAtlasUv;
varying float vAlpha;
varying vec3 vTint;

void main() {
  // --- PHASE 1: BLACK HOLE ACCRETION ORBIT & GRAVITATIONAL INFALL ---
  float localSwallow = clamp((uSwallow - aRelicMeta.y * 0.24) / 0.76, 0.0, 1.0);
  float easeSwallow = localSwallow * localSwallow * (3.0 - 2.0 * localSwallow);

  float rBh = mix(aOrbit.x, 1.15, pow(easeSwallow, 1.45));
  float omega = 0.74 / pow(max(aOrbit.x, 1.2), 1.22);
  float thetaBh = aOrbit.y - (uTime * omega + pow(easeSwallow, 1.75) * 7.4);

  float yBob = sin(uTime * 1.15 + aOrbit.y * 2.0) * aOrbit.z * (1.0 - easeSwallow * 0.9);
  vec3 posBh = vec3(rBh * cos(thetaBh), yBob, rBh * sin(thetaBh));
  float bhHorizonFade = smoothstep(1.20, 1.58, rBh);

  // --- PHASE 2: TRUE 3D LOGARITHMIC SPIRAL VORTEX INTO THE WORMHOLE ---
  // rank 0.0 = outermost spiral arm near camera, rank 1.0 = innermost coil deep in the throat
  float rank = aOrbit.w / max(1.0, uRelicTotal - 1.0);
  // Continuous spiral depth parameter t (0.0 outer mouth -> 1.0 deep wormhole core)
  float t = clamp(rank * 0.62 + uWormholeProgress * 0.38, 0.0, 1.0);

  // Quadratic depth curve keeps outer & mid spiral coils spacious in 3D while plunging deep to -36.0 at core
  float zWh = mix(0.2, -36.0, t * t);
  float distFromCam = 5.4 - zWh;

  // Screen-calibrated funnel radius so projected 2D radius traces a smooth golden spiral across the viewport!
  float screenRadiusFrac = mix(0.82, 0.055, pow(t, 0.78));
  float rWh = distFromCam * 0.4877 * screenRadiusFrac;

  // Consecutive icons step smoothly by +42.5 deg (0.742 rad) along ONE coherent 1.5-turn spiral arm,
  // corkscrewing inward by 1.8 revolutions as user scrolls down!
  float angWh = aOrbit.w * 0.742 - uWormholeProgress * 6.2 - uTime * 0.26;
  vec3 posWh = vec3(rWh * 1.16 * cos(angWh), rWh * 0.92 * sin(angWh), zWh);

  vec3 centerWorld = mix(posBh, posWh, uWormhole);
  vec4 centerView4 = modelViewMatrix * vec4(centerWorld, 1.0);
  vec3 centerView = centerView4.xyz;

  // Black Hole tidal spaghettification vector
  vec3 tangentOrbit = vec3(sin(thetaBh), 0.0, -cos(thetaBh));
  vec3 radialInward = normalize(-posBh + vec3(1e-5));
  vec3 motionWorld = normalize(mix(tangentOrbit, radialInward, easeSwallow * 0.58));
  vec3 motionView = (modelViewMatrix * vec4(motionWorld, 0.0)).xyz;
  vec2 dir2D = normalize(motionView.xy + vec2(1e-5, 0.0));
  vec2 perp2D = vec2(-dir2D.y, dir2D.x);

  float tidal = (1.0 - uWormhole) * smoothstep(2.6, 1.46, rBh) * smoothstep(0.04, 0.32, easeSwallow);
  float stretchAlong = 1.0 + tidal * 1.05;
  float squeezePerp = 1.0 - tidal * 0.44;

  // Fade gently only right as the innermost icon enters the central wormhole core (t > 0.92)
  float whDepthFade = (1.0 - smoothstep(0.92, 1.0, t)) * (1.0 - smoothstep(-2.0, -0.6, centerView.z));

  float bhSize = aRelicMeta.x * (0.35 + 0.65 * bhHorizonFade);
  // Progressive scale compensation keeps mid-coil icons crisp while still shrinking naturally into the core
  float whSize = aRelicMeta.x * mix(1.02, 1.78, t) * (0.35 + 0.65 * (1.0 - smoothstep(0.86, 1.0, t))) * (1.0 + uWarp * 0.14);
  float quadSize = mix(bhSize, whSize, uWormhole);

  vec2 uprightOffset = position.xy * quadSize;
  vec2 stretchedOffset = (dir2D * (position.x * stretchAlong) + perp2D * (position.y * squeezePerp)) * quadSize;
  vec2 finalOffset = mix(uprightOffset, stretchedOffset, tidal);

  gl_Position = projectionMatrix * vec4(centerView.xy + finalOffset, centerView.z, 1.0);

  // Map quad UV (0..1) into 4x4 tool texture atlas cell
  float idx = floor(aOrbit.w + 0.5);
  float col = mod(idx, 4.0);
  float row = floor(idx / 4.0);
  vAtlasUv = vec2((col + uv.x) / 4.0, 1.0 - ((row + (1.0 - uv.y)) / 4.0));

  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  float screenX = dot(posBh, camRight) / max(rBh, 0.001);
  float doppler = mix(clamp(1.0 - 0.32 * screenX, 0.68, 1.35), 1.08 + uWarp * 0.32, uWormhole);
  float photonFlash = 1.0 + tidal * 0.65;

  vec3 starlight = vec3(0.96, 0.98, 1.0);
  vec3 horizonIce = vec3(0.58, 0.78, 1.0);
  vTint = mix(horizonIce, starlight, clamp(doppler * 0.72, 0.0, 1.0)) * photonFlash;

  float bhAlpha = bhHorizonFade * uBhOpacity * clamp(0.78 + 0.22 * doppler, 0.55, 1.0);
  float whAlpha = whDepthFade * uWhOpacity * 0.94;
  vAlpha = bhAlpha + whAlpha;
}
`;

export const toolRelicFragment = /* glsl */ `
uniform sampler2D uToolsAtlas;

varying vec2 vAtlasUv;
varying float vAlpha;
varying vec3 vTint;

void main() {
  vec4 tex = texture2D(uToolsAtlas, vAtlasUv);
  float a = tex.a * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(tex.rgb * vTint, a);
}
`;
