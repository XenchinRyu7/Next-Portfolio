"use client";

import React, { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";
import { FiPause, FiPlay } from "react-icons/fi";
import type { Dictionary } from "@/i18n";
import {
  cosmicState,
  GALAXY_CENTERS,
  GALAXY_EULERS,
  GALAXY_TINTS,
} from "./story-state";

type ThreeModule = typeof import("./three-lite");

/** Device budget: fewer particles + lower pixel ratio on phones and weak CPUs. */
function getBudget() {
  const w = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 8;
  const dpr = window.devicePixelRatio || 1;

  // Visual density matches the original look; savings come from shader/compositor
  // fixes plus adaptive pixel ratio, not from thinning out the universe.
  if (w < 768 || coarse) {
    // Keep the full 14k universe density on phones too; the shader now only
    // evaluates the 2 active formations per vertex, so density is cheap.
    // Adaptive DPR protects frame rate on weaker GPUs instead of thinning stars.
    return { tier: "mobile", particles: 14000, stars: 1200, pr: Math.min(dpr, 1.5), size: 2.6, minPr: 0.85 };
  }
  if (cores <= 4) {
    return { tier: "low", particles: 11000, stars: 1500, pr: Math.min(dpr, 1.5), size: 2.9, minPr: 1 };
  }
  return { tier: "desktop", particles: 14000, stars: 1800, pr: Math.min(dpr, 1.75), size: 2.9, minPr: 1 };
}

function eulerToMat3(
  THREE: ThreeModule,
  [rx, ry, rz]: [number, number, number]
): THREE_NS.Matrix3 {
  const e = new THREE.Euler(rx, ry, rz, "XYZ");
  const m4 = new THREE.Matrix4().makeRotationFromEuler(e);
  return new THREE.Matrix3().setFromMatrix4(m4);
}

function buildBackgroundStars(THREE: ThreeModule, count: number): THREE_NS.BufferGeometry {
  const pos = new Float32Array(count * 3);
  const scale = new Float32Array(count);
  const phase = new Float32Array(count);

  let seed = 918273;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const u = rand();
    const v = rand();
    const th = 2 * Math.PI * u;
    const ph = Math.acos(2 * v - 1);
    const r = 38 + rand() * 48;
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph);
    scale[i] = 0.7 + Math.pow(rand(), 2.4) * 2.0;
    phase[i] = rand();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  return geo;
}

/** Waits until the browser is idle so the HTML hero paints before WebGL boots. */
function whenIdle(): Promise<void> {
  return new Promise((resolve) => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    };
    if (w.requestIdleCallback) {
      w.requestIdleCallback(() => resolve(), { timeout: 600 });
    } else {
      setTimeout(resolve, 40);
    }
  });
}

export default function CosmicStage({
  messages,
}: {
  messages: Dictionary["stage"];
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<() => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      cosmicState.paused = true;
      setPaused(true);
    }

    (async () => {
      await whenIdle();
      if (disposed) return;

      const [THREE, formationsMod, glyphMod, toolsMod, shaders] = await Promise.all([
        import("./three-lite"),
        import("./formations"),
        import("./glyph-atlas"),
        import("./tools-atlas"),
        import("./shaders"),
      ]);
      if (disposed) return;

      const budget = getBudget();
      let pr = budget.pr;

      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        });
      } catch {
        setWebglSupported(false);
        return;
      }

      renderer.setPixelRatio(pr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x040507, 1);
      renderer.domElement.className = "block h-full w-full";
      renderer.domElement.setAttribute("aria-hidden", "true");
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        52,
        window.innerWidth / window.innerHeight,
        0.1,
        160
      );
      camera.position.set(...cosmicState.camPos);

      // 1. Deep-space starfield shell
      const starGeo = buildBackgroundStars(THREE, budget.stars);
      const starMat = new THREE.ShaderMaterial({
        vertexShader: shaders.starVertex,
        fragmentShader: shaders.starFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPR: { value: pr },
          uOpacity: { value: 0.72 },
        },
      });
      const starPoints = new THREE.Points(starGeo, starMat);
      starPoints.frustumCulled = false;
      scene.add(starPoints);

      // 2. Morphing code-glyph & cosmic particle system (6 formations on GPU)
      const formations = formationsMod.buildFormations(budget.particles);
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(formations.positions[0], 3));
      formations.positions.forEach((arr, idx) => {
        pGeo.setAttribute(`aP${idx}`, new THREE.BufferAttribute(arr, 3));
      });
      pGeo.setAttribute("aRand", new THREE.BufferAttribute(formations.rand, 4));
      pGeo.setAttribute("aGroup", new THREE.BufferAttribute(formations.group, 1));
      pGeo.setAttribute("aScale", new THREE.BufferAttribute(formations.scale, 1));

      const atlas = glyphMod.createGlyphAtlas(THREE);
      const pMat = new THREE.ShaderMaterial({
        vertexShader: shaders.particleVertex,
        fragmentShader: shaders.particleFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uCollide: { value: 0 },
          uSize: { value: budget.size },
          uPR: { value: pr },
          uDim: { value: 0.92 },
          uFocusGalaxy: { value: -1 },
          uWormholeProgress: { value: 0 },
          uWarp: { value: 0 },
          uAtlas: { value: atlas },
          uC0: { value: new THREE.Vector3(...GALAXY_CENTERS[0]) },
          uC1: { value: new THREE.Vector3(...GALAXY_CENTERS[1]) },
          uC2: { value: new THREE.Vector3(...GALAXY_CENTERS[2]) },
          uC3: { value: new THREE.Vector3(...GALAXY_CENTERS[3]) },
          uTilt0: { value: eulerToMat3(THREE, GALAXY_EULERS[0]) },
          uTilt1: { value: eulerToMat3(THREE, GALAXY_EULERS[1]) },
          uTilt2: { value: eulerToMat3(THREE, GALAXY_EULERS[2]) },
          uTilt3: { value: eulerToMat3(THREE, GALAXY_EULERS[3]) },
          uTint0: { value: new THREE.Vector3(...GALAXY_TINTS[0]) },
          uTint1: { value: new THREE.Vector3(...GALAXY_TINTS[1]) },
          uTint2: { value: new THREE.Vector3(...GALAXY_TINTS[2]) },
          uTint3: { value: new THREE.Vector3(...GALAXY_TINTS[3]) },
        },
      });

      const particles = new THREE.Points(pGeo, pMat);
      particles.frustumCulled = false;
      particles.renderOrder = 2;
      scene.add(particles);

      // 3. Black hole core + photon ring + accretion disc + orbiting stack relics
      const blackHoleGroup = new THREE.Group();
      scene.add(blackHoleGroup);

      const horizonGeo = new THREE.SphereGeometry(1.46, 40, 24);
      const horizonMat = new THREE.MeshBasicMaterial({
        color: 0x020305,
        transparent: true,
        opacity: 0,
        depthWrite: true,
      });
      const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
      horizonMesh.renderOrder = 0;
      blackHoleGroup.add(horizonMesh);

      const discGeo = new THREE.PlaneGeometry(14, 14);
      const discMat = new THREE.ShaderMaterial({
        vertexShader: shaders.accretionDiscVertex,
        fragmentShader: shaders.accretionDiscFragment,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } },
      });
      const discMesh = new THREE.Mesh(discGeo, discMat);
      discMesh.rotation.x = -Math.PI / 2;
      discMesh.renderOrder = 1;
      blackHoleGroup.add(discMesh);

      const baseQuad = new THREE.PlaneGeometry(1, 1);
      const relicGeo = new THREE.InstancedBufferGeometry();
      relicGeo.index = baseQuad.index;
      relicGeo.attributes.position = baseQuad.attributes.position;
      relicGeo.attributes.uv = baseQuad.attributes.uv;

      const baseTools = toolsMod.TOOL_RELICS.slice(0, 16);
      const relicCount = baseTools.length;
      relicGeo.instanceCount = relicCount;

      const isSmall = budget.tier === "mobile";
      const orbitArr = new Float32Array(relicCount * 4);
      const metaArr = new Float32Array(relicCount * 2);
      baseTools.forEach((t, idx) => {
        orbitArr[idx * 4 + 0] = t.radius;
        orbitArr[idx * 4 + 1] = t.angle;
        orbitArr[idx * 4 + 2] = t.inclination;
        orbitArr[idx * 4 + 3] = idx;
        metaArr[idx * 2 + 0] = isSmall ? t.size * 0.88 : t.size;
        metaArr[idx * 2 + 1] = t.stagger;
      });
      relicGeo.setAttribute("aOrbit", new THREE.InstancedBufferAttribute(orbitArr, 4));
      relicGeo.setAttribute("aRelicMeta", new THREE.InstancedBufferAttribute(metaArr, 2));

      const toolsAtlas = toolsMod.createToolsAtlas(THREE, isSmall ? 384 : 512);
      const relicMat = new THREE.ShaderMaterial({
        vertexShader: shaders.toolRelicVertex,
        fragmentShader: shaders.toolRelicFragment,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        uniforms: {
          uToolsAtlas: { value: toolsAtlas },
          uTime: { value: 0 },
          uSwallow: { value: 0 },
          uBhOpacity: { value: 0 },
          uWhOpacity: { value: 0 },
          uWormhole: { value: 0 },
          uWormholeProgress: { value: 0 },
          uWarp: { value: 0 },
          uRelicTotal: { value: relicCount },
        },
      });
      const relicMesh = new THREE.Mesh(relicGeo, relicMat);
      relicMesh.frustumCulled = false;
      relicMesh.renderOrder = 2;
      scene.add(relicMesh);

      const ringGeo = new THREE.PlaneGeometry(7.6, 7.6);
      const ringMat = new THREE.ShaderMaterial({
        vertexShader: shaders.ringVertex,
        fragmentShader: shaders.ringFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } },
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.renderOrder = 3;
      blackHoleGroup.add(ringMesh);

      // Compile shaders once up front so the first scroll into a chapter never hitches.
      renderer.compile(scene, camera);

      // --- Frame loop with on-demand rendering ---
      let rafId = 0;
      let pointerX = 0;
      let pointerY = 0;
      let smoothPointerX = 0;
      let smoothPointerY = 0;

      const curCam = new THREE.Vector3(...cosmicState.camPos);
      const curLook = new THREE.Vector3(...cosmicState.camLook);
      const targetCam = new THREE.Vector3();
      const targetLook = new THREE.Vector3();
      const tmpA = new THREE.Vector3();
      const tmpB = new THREE.Vector3();
      const offset = new THREE.Vector3();
      const spherical = new THREE.Spherical();
      let curMorph = cosmicState.morph;
      let curCollide = cosmicState.collide;
      let curSingularity = cosmicState.singularity;
      let curSwallow = cosmicState.swallow;
      let curWormhole = cosmicState.wormhole;
      let curWormholeProgress = cosmicState.wormholeProgress;
      let curWarp = 0;
      let curDim = cosmicState.dim;
      let curFocus = cosmicState.focusGalaxy;

      let simTime = 4.0;
      let lastNow = performance.now();

      // Adaptive resolution: if frames are consistently slow, drop pixel ratio a notch.
      let slowFrames = 0;
      let sampledFrames = 0;

      const applyPixelRatio = (next: number) => {
        pr = next;
        renderer.setPixelRatio(pr);
        renderer.setSize(window.innerWidth, window.innerHeight);
        pMat.uniforms.uPR.value = pr;
        starMat.uniforms.uPR.value = pr;
      };

      const start = () => {
        if (rafId || disposed || document.hidden) return;
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      };
      wakeRef.current = start;

      function tick(now: number) {
        rafId = 0;
        const rawDt = (now - lastNow) / 1000;
        const dt = Math.min(rawDt, 0.05);
        lastNow = now;

        if (!cosmicState.paused && rawDt > 0) {
          sampledFrames++;
          if (rawDt > 0.026) slowFrames++;
          if (sampledFrames >= 48) {
            if (slowFrames > 24 && pr > budget.minPr) {
              applyPixelRatio(Math.max(budget.minPr, +(pr - 0.15).toFixed(2)));
            }
            sampledFrames = 0;
            slowFrames = 0;
          }
        }

        const damp = 1 - Math.exp(-5.5 * dt);
        const camDamp = 1 - Math.exp(-4.2 * dt);
        const swallowDamp = 1 - Math.exp(-3.4 * dt);
        const travelDamp = 1 - Math.exp(-8.5 * dt);

        if (!cosmicState.paused) simTime += dt;

        smoothPointerX += (pointerX - smoothPointerX) * damp;
        smoothPointerY += (pointerY - smoothPointerY) * damp;

        const targetSwallow = cosmicState.manualSwallow ? 1.0 : cosmicState.swallow;

        const prevProgress = curWormholeProgress;
        curWormholeProgress += (cosmicState.wormholeProgress - curWormholeProgress) * travelDamp;
        const instWarp = Math.min(
          1,
          (Math.abs(curWormholeProgress - prevProgress) / Math.max(dt, 0.001)) * 1.2
        );
        curWarp += (instWarp - curWarp) * damp;

        curMorph += (cosmicState.morph - curMorph) * damp;
        curCollide += (cosmicState.collide - curCollide) * damp;
        curSingularity += (cosmicState.singularity - curSingularity) * damp;
        curSwallow += (targetSwallow - curSwallow) * swallowDamp;
        curWormhole += (cosmicState.wormhole - curWormhole) * damp;
        curDim += (cosmicState.dim - curDim) * damp;
        curFocus += (cosmicState.focusGalaxy - curFocus) * damp;

        targetCam.set(...cosmicState.camPos);
        targetLook.set(...cosmicState.camLook);

        // Chapter 02 Multiverse galaxy fly-to
        const multiverseWeight = Math.max(0, 1 - Math.abs(curMorph - 2.0));
        if (cosmicState.focusGalaxy >= 0 && multiverseWeight > 0.25) {
          const gc = GALAXY_CENTERS[cosmicState.focusGalaxy];
          if (gc) {
            tmpA.set(gc[0] * 0.72, gc[1] * 0.75 + 0.6, gc[2] + 5.4);
            tmpB.set(gc[0], gc[1], gc[2]);
            targetCam.lerp(tmpA, multiverseWeight * 0.85);
            targetLook.lerp(tmpB, multiverseWeight * 0.85);
          }
        }

        // Chapter 04 Singularity user drag-orbit
        if (
          Math.abs(cosmicState.userOrbitYaw) > 0.001 ||
          Math.abs(cosmicState.userOrbitPitch) > 0.001
        ) {
          const singWeight = Math.max(0, 1 - Math.abs(curMorph - 4.0));
          if (singWeight > 0.05) {
            offset.copy(targetCam).sub(targetLook);
            spherical.setFromVector3(offset);
            spherical.theta += cosmicState.userOrbitYaw * singWeight;
            spherical.phi = THREE.MathUtils.clamp(
              spherical.phi + cosmicState.userOrbitPitch * singWeight,
              0.35,
              Math.PI - 0.35
            );
            offset.setFromSpherical(spherical);
            targetCam.copy(targetLook).add(offset);
          }
        }

        targetCam.x += smoothPointerX * 0.55;
        targetCam.y += -smoothPointerY * 0.38;

        curCam.lerp(targetCam, camDamp);
        curLook.lerp(targetLook, camDamp);

        camera.position.copy(curCam);
        camera.lookAt(curLook);

        pMat.uniforms.uTime.value = simTime;
        pMat.uniforms.uMorph.value = curMorph;
        pMat.uniforms.uCollide.value = curCollide;
        pMat.uniforms.uDim.value = curDim;
        pMat.uniforms.uFocusGalaxy.value = curFocus;
        pMat.uniforms.uWormholeProgress.value = curWormholeProgress;
        pMat.uniforms.uWarp.value = curWarp;

        starMat.uniforms.uTime.value = simTime;

        const bhVisible = curSingularity > 0.005;
        blackHoleGroup.visible = bhVisible;
        if (bhVisible) {
          horizonMat.opacity = THREE.MathUtils.clamp(curSingularity * 1.15, 0, 1);
          horizonMat.depthWrite = curSingularity > 0.35;
          discMat.uniforms.uOpacity.value = curSingularity;
          discMat.uniforms.uTime.value = simTime;
          ringMat.uniforms.uOpacity.value = curSingularity;
          ringMat.uniforms.uTime.value = simTime;
          ringMesh.quaternion.copy(camera.quaternion);
        }

        const relicsVisible = curSingularity > 0.005 || curWormhole > 0.005;
        relicMesh.visible = relicsVisible;
        if (relicsVisible) {
          relicMat.uniforms.uTime.value = simTime;
          relicMat.uniforms.uSwallow.value = curSwallow;
          relicMat.uniforms.uBhOpacity.value =
            THREE.MathUtils.smoothstep(curSingularity, 0.18, 0.88) * (1 - curWormhole);
          relicMat.uniforms.uWhOpacity.value = THREE.MathUtils.smoothstep(curWormhole, 0.08, 0.75);
          relicMat.uniforms.uWormhole.value = curWormhole;
          relicMat.uniforms.uWormholeProgress.value = curWormholeProgress;
          relicMat.uniforms.uWarp.value = curWarp;
        }

        renderer.render(scene, camera);

        // While paused, keep rendering only until the camera and story state settle,
        // then stop the loop completely (zero GPU work until the next scroll/input).
        if (cosmicState.paused) {
          const settled =
            curCam.distanceToSquared(targetCam) < 1e-6 &&
            curLook.distanceToSquared(targetLook) < 1e-6 &&
            Math.abs(cosmicState.morph - curMorph) < 1e-4 &&
            Math.abs(cosmicState.singularity - curSingularity) < 1e-4 &&
            Math.abs(cosmicState.wormhole - curWormhole) < 1e-4 &&
            Math.abs(cosmicState.wormholeProgress - curWormholeProgress) < 1e-4 &&
            Math.abs(targetSwallow - curSwallow) < 1e-4 &&
            Math.abs(cosmicState.dim - curDim) < 1e-4 &&
            Math.abs(cosmicState.collide - curCollide) < 1e-4 &&
            Math.abs(cosmicState.focusGalaxy - curFocus) < 1e-3;
          if (settled) return;
        }

        start();
      }

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        pointerY = (e.clientY / window.innerHeight) * 2 - 1;
        start();
      };
      const onScroll = () => start();
      const onResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        start();
      };
      const onVisibility = () => {
        if (document.hidden) {
          if (rafId) cancelAnimationFrame(rafId);
          rafId = 0;
        } else {
          start();
        }
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("cosmic-wake", onScroll);
      document.addEventListener("visibilitychange", onVisibility);

      start();
      setReady(true);

      cleanup = () => {
        if (rafId) cancelAnimationFrame(rafId);
        wakeRef.current = () => {};
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("cosmic-wake", onScroll);
        document.removeEventListener("visibilitychange", onVisibility);
        starGeo.dispose();
        starMat.dispose();
        pGeo.dispose();
        pMat.dispose();
        atlas.dispose();
        horizonGeo.dispose();
        horizonMat.dispose();
        discGeo.dispose();
        discMat.dispose();
        baseQuad.dispose();
        relicGeo.dispose();
        relicMat.dispose();
        toolsAtlas.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  const togglePause = () => {
    const next = !paused;
    cosmicState.paused = next;
    setPaused(next);
    wakeRef.current();
  };

  return (
    <>
      {/* Persistent fixed full-viewport Three.js canvas (fades in once WebGL is ready) */}
      <div
        ref={mountRef}
        className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040507] transition-opacity duration-700 ease-out ${
          ready || !webglSupported ? "opacity-100" : "opacity-0"
        }`}
      >
        {!webglSupported && (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 38%, rgba(147,197,253,0.16) 0%, rgba(4,5,7,0.96) 58%)",
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(4,5,7,0.06) 0%, rgba(4,5,7,0.54) 100%)",
          }}
        />
      </div>

      {/* Standalone bottom-right Pause / Play 3D control */}
      <button
        type="button"
        onClick={togglePause}
        aria-pressed={paused}
        aria-label={paused ? messages.resumeAria : messages.pauseAria}
        className="pressable fixed bottom-4 right-5 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#05080F]/94 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F7FA] hover:border-[#93C5FD]/60 md:bottom-6 md:right-10"
      >
        {paused ? (
          <>
            <FiPlay className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>{messages.playLabel}</span>
          </>
        ) : (
          <>
            <FiPause className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
            <span>{messages.pauseLabel}</span>
          </>
        )}
      </button>
    </>
  );
}
