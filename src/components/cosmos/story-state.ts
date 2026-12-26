/**
 * Shared zero-allocation story state driven by GSAP ScrollTrigger and UI
 * interactions, consumed directly at 60fps by the Three.js render loop.
 */

export type ChapterMeta = {
  index: number;
  code: string;
  id: string;
  label: string;
  coordinate: string;
};

export const CHAPTERS: ChapterMeta[] = [
  {
    index: 0,
    code: "00",
    id: "chapter-void",
    label: "The Void",
    coordinate: "0.00 rs · Seed Origin",
  },
  {
    index: 1,
    code: "01",
    id: "chapter-genesis",
    label: "Genesis",
    coordinate: "1.42 Mpc · Cosmic Web",
  },
  {
    index: 2,
    code: "02",
    id: "chapter-multiverse",
    label: "Multiverse",
    coordinate: "4 Realms · Spiral Cluster",
  },
  {
    index: 3,
    code: "03",
    id: "chapter-incursion",
    label: "Incursion",
    coordinate: "Δv 0.84c · Realm Collision",
  },
  {
    index: 4,
    code: "04",
    id: "chapter-singularity",
    label: "Singularity",
    coordinate: "1.50 rs · Photon Sphere",
  },
  {
    index: 5,
    code: "05",
    id: "chapter-horizon",
    label: "Event Horizon",
    coordinate: "1.00 rs · Captured Artifacts",
  },
  {
    index: 6,
    code: "06",
    id: "chapter-beyond",
    label: "Beyond",
    coordinate: "∞ · Open Transmission",
  },
];

// 3D positions of the 4 Multiverse spiral galaxies (01 Mobile, 02 Fullstack, 03 Games, 04 AI)
export const GALAXY_CENTERS: Array<[number, number, number]> = [
  [-4.6, 1.9, -1.2],
  [4.4, 1.7, -0.8],
  [-4.1, -2.1, 0.9],
  [4.5, -1.9, 0.6],
];

export const GALAXY_EULERS: Array<[number, number, number]> = [
  [0.52, 0.25, -0.34],
  [-0.44, -0.3, 0.28],
  [0.38, -0.42, 0.46],
  [-0.56, 0.35, -0.26],
];

export const GALAXY_TINTS: Array<[number, number, number]> = [
  [0.58, 0.78, 0.99], // 01 Mobile: Horizon Ice
  [0.92, 0.95, 1.0],  // 02 Fullstack: Starlight Silver
  [0.68, 0.73, 0.98], // 03 Games: Orbital Periwinkle
  [0.48, 0.86, 0.98], // 04 AI Engineering: Relativistic Cyan-Ice
];

export type CosmicStoryState = {
  morph: number;          // 0.0 -> 5.0 across the 7 chapters
  collide: number;        // 0.0 -> 1.0 during Chapter 03 Incursion
  singularity: number;    // 0.0 -> 1.0 visibility of Black Hole core, photon ring & plasma disc
  swallow: number;        // 0.0 -> 1.0 scroll-driven gravitational infall of the 16 orbiting stack relics
  manualSwallow: boolean; // Interactive override from SingularityDeck to pull/release relics on demand
  wormhole: number;         // 0.0 -> 1.0 transition into the Einstein-Rosen wormhole funnel
  wormholeProgress: number; // 0.0 -> 1.0 non-repeating inward descent down the wormhole across Chapter 06
  dim: number;            // Particle brightness multiplier (lowered behind dense reading blocks)
  camPos: [number, number, number];
  camLook: [number, number, number];
  focusGalaxy: number;    // -1 = overview of all 4 galaxies, 0..3 = fly camera to selected realm
  userOrbitYaw: number;   // Interactive drag/orbit offset in Chapter 04 Singularity
  userOrbitPitch: number;
  chapter: number;        // 0..6 active chapter index
  progress: number;       // 0..1 overall scroll progress
  paused: boolean;
};

export const cosmicState: CosmicStoryState = {
  morph: 0,
  collide: 0,
  singularity: 0,
  swallow: 0,
  manualSwallow: false,
  wormhole: 0,
  wormholeProgress: 0,
  dim: 0.92,
  camPos: [0, 0.22, 5.4],
  camLook: [0, -0.48, 0],
  focusGalaxy: -1,
  userOrbitYaw: 0,
  userOrbitPitch: 0,
  chapter: 0,
  progress: 0,
  paused: false,
};

type ChapterListener = (chapter: number) => void;
const chapterListeners = new Set<ChapterListener>();

export function setActiveChapter(next: number) {
  if (cosmicState.chapter !== next) {
    cosmicState.chapter = next;
    chapterListeners.forEach((fn) => fn(next));
  }
}

export function subscribeChapter(fn: ChapterListener): () => void {
  chapterListeners.add(fn);
  return () => {
    chapterListeners.delete(fn);
  };
}

export function setFocusedGalaxy(idx: number) {
  cosmicState.focusGalaxy = idx;
  wakeCosmos();
}

/** Asks the 3D stage to render again (needed when paused and the camera target changes). */
export function wakeCosmos() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cosmic-wake"));
  }
}
