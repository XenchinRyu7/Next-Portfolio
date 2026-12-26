"use client";

import { useEffect } from "react";
import {
  CHAPTERS,
  cosmicState,
  setActiveChapter,
  setFocusedGalaxy,
} from "./story-state";

type Keyframe = {
  id: string;
  chapter: number;
  morph: number;
  collide: number;
  singularity: number;
  wormhole: number;
  dim: number;
  camPos: [number, number, number];
  camLook: [number, number, number];
};

const KEYFRAMES: Keyframe[] = [
  {
    id: "chapter-void",
    chapter: 0,
    morph: 0.0,
    collide: 0.0,
    singularity: 0.0,
    wormhole: 0.0,
    dim: 1.0,
    camPos: [0.0, 0.22, 5.4],
    camLook: [0.0, -0.48, 0.0],
  },
  {
    id: "chapter-genesis",
    chapter: 1,
    morph: 1.0,
    collide: 0.0,
    singularity: 0.0,
    wormhole: 0.0,
    dim: 0.55,
    camPos: [0.4, 1.35, 11.8],
    camLook: [0.0, 0.0, 0.0],
  },
  {
    id: "chapter-multiverse",
    chapter: 2,
    morph: 2.0,
    collide: 0.0,
    singularity: 0.0,
    wormhole: 0.0,
    dim: 0.72,
    camPos: [0.0, 0.35, 11.6],
    camLook: [0.0, 0.0, 0.0],
  },
  {
    id: "chapter-incursion",
    chapter: 3,
    morph: 3.0,
    collide: 0.78,
    singularity: 0.0,
    wormhole: 0.0,
    dim: 0.78,
    camPos: [0.6, 1.65, 10.6],
    camLook: [0.0, 0.0, 0.0],
  },
  {
    id: "chapter-singularity",
    chapter: 4,
    morph: 4.0,
    collide: 1.0,
    singularity: 1.0,
    wormhole: 0.0,
    dim: 0.98,
    camPos: [0.4, 1.32, 8.0],
    camLook: [0.0, 0.0, 0.0],
  },
  {
    id: "chapter-horizon",
    chapter: 5,
    morph: 4.05,
    collide: 1.0,
    singularity: 0.76,
    wormhole: 0.0,
    dim: 0.48,
    camPos: [-3.1, 1.65, 9.5],
    camLook: [1.2, -0.15, 0.0],
  },
  {
    id: "chapter-beyond",
    chapter: 6,
    morph: 5.0,
    collide: 1.0,
    singularity: 0.0,
    wormhole: 1.0,
    dim: 0.58,
    camPos: [0.0, 0.0, 5.8],
    camLook: [0.0, 0.0, -36.0],
  },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Scrubs cosmicState continuously across all 7 chapters using GSAP ScrollTrigger
 * while also revealing [data-story-reveal] blocks cleanly on scroll.
 */
export default function StoryController() {
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/dist/ScrollTrigger"),
      ]);

      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);

      const triggers: ScrollTrigger[] = [];

      // Compute continuous piecewise interpolation from section centers
      const evaluateScroll = () => {
        const vh = window.innerHeight || 1;
        const anchorY = window.scrollY + vh * 0.46;

        const points: Array<{ y: number; kf: Keyframe; rect: DOMRect }> = [];
        for (const kf of KEYFRAMES) {
          const el = document.getElementById(kf.id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const topDoc = rect.top + window.scrollY;
          // Anchor keyframe slightly past section entry so arrival feels locked
          const keyY = topDoc + Math.min(rect.height * 0.28, vh * 0.42);
          points.push({ y: keyY, kf, rect });
        }

        if (points.length === 0) return;

        // Determine active chapter for HUD rail
        let bestChapter = 0;
        for (let i = 0; i < points.length; i++) {
          const topDoc = points[i].rect.top + window.scrollY;
          if (window.scrollY + vh * 0.48 >= topDoc) {
            bestChapter = points[i].kf.chapter;
          }
        }
        setActiveChapter(bestChapter);

        // Reset manual galaxy focus when leaving Chapter 02 Multiverse
        if (bestChapter !== 2 && cosmicState.focusGalaxy !== -1) {
          setFocusedGalaxy(-1);
        }

        // Scrub gravitational infall (0 -> 1) of the 16 orbiting tool relics as user scrolls down past Chapter 04 Singularity
        const singEl = document.getElementById("chapter-singularity");
        if (singEl) {
          const sr = singEl.getBoundingClientRect();
          // Keep relics in stable orbit while entering & viewing SingularityDeck (sr.top >= vh * 0.04),
          // then spiral & swallow them across the event horizon as user scrolls down toward Chapter 05
          const startTop = vh * 0.04;
          const endTop = -Math.max(vh * 0.62, sr.height * 0.56);
          const rawSwallow = (startTop - sr.top) / Math.max(1, startTop - endTop);
          cosmicState.swallow = Math.max(0, Math.min(1, rawSwallow));
        }
        if (bestChapter !== 4 && cosmicState.manualSwallow) {
          cosmicState.manualSwallow = false;
        }

        // Non-repeating 0 -> 1 inward journey down the Wormhole funnel across Chapter 06 (#chapter-beyond)
        const beyondEl = document.getElementById("chapter-beyond");
        if (beyondEl) {
          const br = beyondEl.getBoundingClientRect();
          const startTop = vh * 0.45;
          const totalScroll = Math.max(1, br.height - vh * 0.4);
          const rawWh = (startTop - br.top) / totalScroll;
          cosmicState.wormholeProgress = Math.max(0, Math.min(1, rawWh));
        }

        // Clamp before first or after last keyframe
        if (anchorY <= points[0].y) {
          const first = points[0].kf;
          cosmicState.morph = first.morph;
          cosmicState.collide = first.collide;
          cosmicState.singularity = first.singularity;
          cosmicState.wormhole = first.wormhole;
          cosmicState.dim = first.dim;
          cosmicState.camPos = [...first.camPos];
          cosmicState.camLook = [...first.camLook];
          return;
        }

        const lastIdx = points.length - 1;
        if (anchorY >= points[lastIdx].y) {
          const last = points[lastIdx].kf;
          cosmicState.morph = last.morph;
          cosmicState.collide = last.collide;
          cosmicState.singularity = last.singularity;
          cosmicState.wormhole = last.wormhole;
          cosmicState.dim = last.dim;
          cosmicState.camPos = [...last.camPos];
          cosmicState.camLook = [...last.camLook];
          return;
        }

        // Piecewise segment interpolation
        for (let i = 0; i < lastIdx; i++) {
          const A = points[i];
          const B = points[i + 1];
          if (anchorY >= A.y && anchorY <= B.y) {
            const rawT = (anchorY - A.y) / Math.max(1, B.y - A.y);
            // Smoothstep easing between chapter keyframes
            const t = rawT * rawT * (3 - 2 * rawT);

            cosmicState.morph = lerp(A.kf.morph, B.kf.morph, t);
            cosmicState.singularity = lerp(
              A.kf.singularity,
              B.kf.singularity,
              t
            );
            cosmicState.wormhole = lerp(A.kf.wormhole, B.kf.wormhole, t);
            cosmicState.dim = lerp(A.kf.dim, B.kf.dim, t);
            cosmicState.camPos = lerpVec3(A.kf.camPos, B.kf.camPos, t);
            cosmicState.camLook = lerpVec3(A.kf.camLook, B.kf.camLook, t);

            // Fine-grained collision scrub inside Chapter 03 Incursion
            if (A.kf.chapter === 3 || B.kf.chapter === 3) {
              const incEl = document.getElementById("chapter-incursion");
              if (incEl) {
                const r = incEl.getBoundingClientRect();
                const p = Math.max(
                  0,
                  Math.min(1, (vh * 0.85 - r.top) / Math.max(1, r.height * 0.85))
                );
                cosmicState.collide = p;
              } else {
                cosmicState.collide = lerp(A.kf.collide, B.kf.collide, t);
              }
            } else {
              cosmicState.collide = lerp(A.kf.collide, B.kf.collide, t);
            }
            break;
          }
        }
      };

      // Master ScrollTrigger attached to document body
      const masterTrigger = ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          cosmicState.progress = self.progress;
          evaluateScroll();
        },
      });
      triggers.push(masterTrigger);

      // Animate chapter reveal elements (skipping under prefers-reduced-motion)
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const ctx = gsap.context(() => {
        if (!reduce) {
          const items = gsap.utils.toArray<HTMLElement>("[data-story-reveal]");
          items.forEach((el) => {
            gsap.from(el, {
              y: 28,
              opacity: 0,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            });
          });
        }
      });

      evaluateScroll();
      window.addEventListener("resize", evaluateScroll, { passive: true });

      cleanup = () => {
        window.removeEventListener("resize", evaluateScroll);
        triggers.forEach((t) => t.kill());
        ctx.revert();
      };
    })();

    // Ensure CHAPTERS export stays referenced for bundling consistency
    void CHAPTERS;

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return null;
}
