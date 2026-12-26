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
    dim: 0.5,
    camPos: [0.0, 0.0, 5.4],
    camLook: [0.0, 0.0, -24.0],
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

      // Layout metrics are measured once (and on resize), never inside the scroll
      // handler, so scrolling triggers zero forced layouts.
      type Metric = { kf: Keyframe; top: number; height: number; keyY: number };
      let metrics: Metric[] = [];
      const sections: Record<string, { top: number; height: number }> = {};
      let vh = window.innerHeight || 1;

      const measure = () => {
        vh = window.innerHeight || 1;
        const sy = window.scrollY;
        metrics = [];
        for (const kf of KEYFRAMES) {
          const el = document.getElementById(kf.id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const top = rect.top + sy;
          sections[kf.id] = { top, height: rect.height };
          metrics.push({
            kf,
            top,
            height: rect.height,
            // Anchor keyframe slightly past section entry so arrival feels locked
            keyY: top + Math.min(rect.height * 0.28, vh * 0.42),
          });
        }
      };

      // Compute continuous piecewise interpolation from cached section metrics
      const evaluateScroll = () => {
        const sy = window.scrollY;
        const anchorY = sy + vh * 0.46;
        const points = metrics;

        if (points.length === 0) return;

        let bestChapter = 0;
        for (let i = 0; i < points.length; i++) {
          if (sy + vh * 0.48 >= points[i].top) {
            bestChapter = points[i].kf.chapter;
          }
        }
        setActiveChapter(bestChapter);

        if (bestChapter !== 2 && cosmicState.focusGalaxy !== -1) {
          setFocusedGalaxy(-1);
        }

        // Scrub gravitational infall of the orbiting tool relics past Chapter 04
        const sing = sections["chapter-singularity"];
        if (sing) {
          const srTop = sing.top - sy;
          const startTop = vh * 0.04;
          const endTop = -Math.max(vh * 0.62, sing.height * 0.56);
          const rawSwallow = (startTop - srTop) / Math.max(1, startTop - endTop);
          cosmicState.swallow = Math.max(0, Math.min(1, rawSwallow));
        }
        if (bestChapter !== 4 && cosmicState.manualSwallow) {
          cosmicState.manualSwallow = false;
        }

        // Non-repeating 0 -> 1 inward journey down the Wormhole across Chapter 06
        const beyond = sections["chapter-beyond"];
        if (beyond) {
          const brTop = beyond.top - sy;
          const startTop = vh * 0.45;
          const totalScroll = Math.max(1, beyond.height - vh * 0.4);
          cosmicState.wormholeProgress = Math.max(0, Math.min(1, (startTop - brTop) / totalScroll));
        }

        if (anchorY <= points[0].keyY) {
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
        if (anchorY >= points[lastIdx].keyY) {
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
          if (anchorY >= A.keyY && anchorY <= B.keyY) {
            const rawT = (anchorY - A.keyY) / Math.max(1, B.keyY - A.keyY);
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
              const inc = sections["chapter-incursion"];
              if (inc) {
                const rTop = inc.top - sy;
                cosmicState.collide = Math.max(
                  0,
                  Math.min(1, (vh * 0.85 - rTop) / Math.max(1, inc.height * 0.85))
                );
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

      measure();
      evaluateScroll();

      let resizeRaf = 0;
      const onLayoutChange = () => {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0;
          measure();
          evaluateScroll();
        });
      };
      window.addEventListener("resize", onLayoutChange, { passive: true });
      const ro = new ResizeObserver(onLayoutChange);
      ro.observe(document.body);

      cleanup = () => {
        window.removeEventListener("resize", onLayoutChange);
        ro.disconnect();
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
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
