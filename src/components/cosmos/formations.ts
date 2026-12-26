/**
 * Precomputed particle formations for the cosmic story.
 * Every particle owns one target position per formation; the vertex shader
 * blends between them as the reader scrolls through the chapters.
 *
 * F0 Seed vortex    (00 The Void)
 * F1 Cosmic web     (01 Genesis)
 * F2 Four galaxies  (02 The Multiverse)  stored in galaxy-local space
 * F3 Collision      (03 Incursion)
 * F4 Accretion disk (04 Singularity, 05 Event Horizon)
 * F5 Wormhole       (06 Beyond)
 */

export const FORMATION_COUNT = 6;

export type Formations = {
  positions: Float32Array[];
  rand: Float32Array;
  group: Float32Array;
  scale: Float32Array;
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildFormations(count: number): Formations {
  const rng = mulberry32(20260101);
  const gauss = () => {
    const u = Math.max(rng(), 1e-6);
    const v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const inSphere = (radius: number): [number, number, number] => {
    const u = rng();
    const v = rng();
    const th = 2 * Math.PI * u;
    const ph = Math.acos(2 * v - 1);
    const r = radius * Math.cbrt(rng());
    return [
      r * Math.sin(ph) * Math.cos(th),
      r * Math.sin(ph) * Math.sin(th) * 0.7,
      r * Math.cos(ph),
    ];
  };

  const positions = Array.from(
    { length: FORMATION_COUNT },
    () => new Float32Array(count * 3)
  );
  const rand = new Float32Array(count * 4);
  const group = new Float32Array(count);
  const scale = new Float32Array(count);

  // Cosmic web graph: nodes joined to their two nearest neighbours.
  const nodes = Array.from({ length: 44 }, () => inSphere(10.5));
  const edges: Array<[number, number]> = [];
  nodes.forEach((a, i) => {
    const nearest = nodes
      .map((b, j) => ({
        j,
        d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2,
      }))
      .filter((n) => n.j !== i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 2);
    nearest.forEach((n) => edges.push([i, n.j]));
  });

  const seedTilt = 0.42;
  const cosT = Math.cos(seedTilt);
  const sinT = Math.sin(seedTilt);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const r0 = rng();
    const r1 = rng();
    const r2 = rng();
    const r3 = rng();
    rand.set([r0, r1, r2, r3], i * 4);
    const g = i % 4;
    group[i] = g;
    scale[i] = 0.55 + Math.pow(rng(), 3) * 1.9;

    // F0 seed vortex: dense core plus a tilted orbiting disc of glyphs.
    {
      let x: number;
      let y: number;
      let z: number;
      if (rng() < 0.5) {
        x = gauss() * 0.22;
        y = gauss() * 0.22;
        z = gauss() * 0.22;
      } else {
        const r = 0.45 + Math.pow(rng(), 0.75) * 2.0;
        const th = rng() * Math.PI * 2;
        x = r * Math.cos(th);
        z = r * Math.sin(th);
        y = gauss() * 0.04 * r;
        const ty = y * cosT - z * sinT;
        const tz = y * sinT + z * cosT;
        y = ty;
        z = tz;
      }
      positions[0].set([x, y, z], i3);
    }

    // F1 cosmic web: filaments between nodes plus diffuse dust.
    {
      let p: [number, number, number];
      if (rng() < 0.86) {
        const [a, b] = edges[Math.floor(rng() * edges.length)];
        const t = rng();
        const A = nodes[a];
        const B = nodes[b];
        const spread = 0.18 + 0.25 * Math.sin(Math.PI * t);
        p = [
          A[0] + (B[0] - A[0]) * t + gauss() * spread,
          A[1] + (B[1] - A[1]) * t + gauss() * spread,
          A[2] + (B[2] - A[2]) * t + gauss() * spread,
        ];
      } else {
        p = inSphere(13);
      }
      positions[1].set(p, i3);
    }

    // F2 galaxy (local space): two-armed spiral with a bright bulge.
    {
      let x: number;
      let y: number;
      let z: number;
      if (rng() < 0.18) {
        x = gauss() * 0.32;
        y = gauss() * 0.18;
        z = gauss() * 0.32;
      } else {
        const r = 0.2 + Math.pow(rng(), 1.35) * 3.0;
        const arm = (i >> 2) % 2;
        const th = arm * Math.PI + r * 1.4 + gauss() * 0.3;
        x = r * Math.cos(th);
        z = r * Math.sin(th);
        y = gauss() * 0.07 * (1.3 - r / 3.4);
      }
      positions[2].set([x, y, z], i3);
    }

    // F3 incursion: two galaxies interpenetrating, with tidal tails.
    {
      const side = g < 2 ? -1 : 1;
      const cx = side * 1.3;
      const cy = side * 0.2;
      let x: number;
      let y: number;
      let z: number;
      if (rng() < 0.2) {
        const t = rng();
        const r = 3.0 + t * 5.5;
        const th = side * (0.6 + t * 1.9) + (side < 0 ? Math.PI : 0);
        x = cx + r * Math.cos(th);
        z = r * Math.sin(th) * 0.8;
        y = cy + gauss() * 0.25 + side * t * 1.2;
      } else {
        const r = 0.15 + Math.pow(rng(), 1.3) * 3.3;
        const th = ((i >> 2) % 2) * Math.PI + r * 1.3 + gauss() * 0.3;
        const lx = r * Math.cos(th);
        const lz = r * Math.sin(th);
        const ly = gauss() * 0.08;
        const tilt = side * 0.55;
        x = cx + lx;
        y = cy + ly * Math.cos(tilt) - lz * Math.sin(tilt);
        z = ly * Math.sin(tilt) + lz * Math.cos(tilt);
      }
      positions[3].set([x, y, z], i3);
    }

    // F4 singularity: accretion disk plus the lensed ring facing the camera.
    {
      const th = rng() * Math.PI * 2;
      if (r3 >= 0.78) {
        const r = 1.62 + Math.pow(rng(), 2.2) * 1.05;
        positions[4].set([r * Math.cos(th), r * Math.sin(th), 0], i3);
      } else {
        const r = 1.9 + Math.pow(rng(), 1.8) * 5.6;
        positions[4].set(
          [r * Math.cos(th), gauss() * 0.028 * r, r * Math.sin(th)],
          i3
        );
      }
    }

    // F5 wormhole: 3 helical spiral vortex arms winding down -Z plus ambient cosmic dust.
    {
      const z = -64 + rng() * 70;
      let r: number;
      let th: number;
      if (rng() < 0.78) {
        const arm = i % 3;
        th = arm * ((Math.PI * 2) / 3) + z * 0.13 + gauss() * 0.38;
        r = 2.55 + gauss() * 0.32;
      } else {
        th = rng() * Math.PI * 2;
        r = 2.2 + rng() * 4.2;
      }
      positions[5].set([r * Math.cos(th), r * Math.sin(th), z], i3);
    }
  }

  return { positions, rand, group, scale };
}
