"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { FiPause, FiPlay } from "react-icons/fi";
import { buildFormations } from "./formations";
import { createGlyphAtlas } from "./glyph-atlas";
import {
  accretionDiscFragment,
  accretionDiscVertex,
  particleFragment,
  particleVertex,
  ringFragment,
  ringVertex,
  starFragment,
  starVertex,
} from "./shaders";
import {
  CHAPTERS,
  cosmicState,
  GALAXY_CENTERS,
  GALAXY_EULERS,
  GALAXY_TINTS,
  subscribeChapter,
} from "./story-state";

function eulerToMat3([rx, ry, rz]: [number, number, number]): THREE.Matrix3 {
  const e = new THREE.Euler(rx, ry, rz, "XYZ");
  const m4 = new THREE.Matrix4().makeRotationFromEuler(e);
  return new THREE.Matrix3().setFromMatrix4(m4);
}

function buildBackgroundStars(count: number): THREE.BufferGeometry {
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

export default function CosmicStage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeChapter, setActiveChapterState] = useState(0);
  const [paused, setPaused] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    return subscribeChapter((idx) => setActiveChapterState(idx));
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      cosmicState.paused = true;
      setPaused(true);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 7500 : 14000;
    const pr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75);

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
    const starGeo = buildBackgroundStars(isMobile ? 900 : 1800);
    const starMat = new THREE.ShaderMaterial({
      vertexShader: starVertex,
      fragmentShader: starFragment,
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
    const formations = buildFormations(particleCount);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(formations.positions[0], 3)
    );
    formations.positions.forEach((arr, idx) => {
      pGeo.setAttribute(`aP${idx}`, new THREE.BufferAttribute(arr, 3));
    });
    pGeo.setAttribute("aRand", new THREE.BufferAttribute(formations.rand, 4));
    pGeo.setAttribute("aGroup", new THREE.BufferAttribute(formations.group, 1));
    pGeo.setAttribute("aScale", new THREE.BufferAttribute(formations.scale, 1));

    const atlas = createGlyphAtlas();
    const pMat = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uCollide: { value: 0 },
        uSize: { value: isMobile ? 2.6 : 2.9 },
        uPR: { value: pr },
        uDim: { value: 0.92 },
        uFocusGalaxy: { value: -1 },
        uAtlas: { value: atlas },
        uC0: { value: new THREE.Vector3(...GALAXY_CENTERS[0]) },
        uC1: { value: new THREE.Vector3(...GALAXY_CENTERS[1]) },
        uC2: { value: new THREE.Vector3(...GALAXY_CENTERS[2]) },
        uC3: { value: new THREE.Vector3(...GALAXY_CENTERS[3]) },
        uTilt0: { value: eulerToMat3(GALAXY_EULERS[0]) },
        uTilt1: { value: eulerToMat3(GALAXY_EULERS[1]) },
        uTilt2: { value: eulerToMat3(GALAXY_EULERS[2]) },
        uTilt3: { value: eulerToMat3(GALAXY_EULERS[3]) },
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

    // 3. 3D Black Hole Core + Photon Ring + Volumetric Accretion Disc
    const blackHoleGroup = new THREE.Group();
    scene.add(blackHoleGroup);

    const horizonGeo = new THREE.SphereGeometry(1.42, 48, 32);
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
      vertexShader: accretionDiscVertex,
      fragmentShader: accretionDiscFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.rotation.x = -Math.PI / 2;
    discMesh.renderOrder = 1;
    blackHoleGroup.add(discMesh);

    const ringGeo = new THREE.PlaneGeometry(7.6, 7.6);
    const ringMat = new THREE.ShaderMaterial({
      vertexShader: ringVertex,
      fragmentShader: ringFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.renderOrder = 3;
    blackHoleGroup.add(ringMesh);

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextPr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 1.75);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextPr);
      renderer.setSize(w, h);
      pMat.uniforms.uPR.value = nextPr;
      starMat.uniforms.uPR.value = nextPr;
    };
    window.addEventListener("resize", onResize, { passive: true });

    const curCam = new THREE.Vector3(...cosmicState.camPos);
    const curLook = new THREE.Vector3(...cosmicState.camLook);
    const targetCam = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    let curMorph = cosmicState.morph;
    let curCollide = cosmicState.collide;
    let curSingularity = cosmicState.singularity;
    let curDim = cosmicState.dim;
    let curFocus = cosmicState.focusGalaxy;

    let simTime = 4.0;
    let lastNow = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;

      const damp = 1 - Math.exp(-5.5 * dt);
      const camDamp = 1 - Math.exp(-4.2 * dt);

      if (!cosmicState.paused) {
        simTime += dt;
      }

      smoothPointerX += (pointerX - smoothPointerX) * damp;
      smoothPointerY += (pointerY - smoothPointerY) * damp;

      curMorph += (cosmicState.morph - curMorph) * damp;
      curCollide += (cosmicState.collide - curCollide) * damp;
      curSingularity += (cosmicState.singularity - curSingularity) * damp;
      curDim += (cosmicState.dim - curDim) * damp;
      curFocus += (cosmicState.focusGalaxy - curFocus) * damp;

      targetCam.set(...cosmicState.camPos);
      targetLook.set(...cosmicState.camLook);

      // Chapter 02 Multiverse galaxy fly-to
      const multiverseWeight = Math.max(0, 1 - Math.abs(curMorph - 2.0));
      if (cosmicState.focusGalaxy >= 0 && multiverseWeight > 0.25) {
        const gc = GALAXY_CENTERS[cosmicState.focusGalaxy];
        if (gc) {
          targetCam.lerp(
            new THREE.Vector3(gc[0] * 0.72, gc[1] * 0.75 + 0.6, gc[2] + 5.4),
            multiverseWeight * 0.85
          );
          targetLook.lerp(
            new THREE.Vector3(gc[0], gc[1], gc[2]),
            multiverseWeight * 0.85
          );
        }
      }

      // Chapter 04 Singularity user drag-orbit
      if (
        Math.abs(cosmicState.userOrbitYaw) > 0.001 ||
        Math.abs(cosmicState.userOrbitPitch) > 0.001
      ) {
        const singWeight = Math.max(0, 1 - Math.abs(curMorph - 4.0));
        if (singWeight > 0.05) {
          const offset = targetCam.clone().sub(targetLook);
          const spherical = new THREE.Spherical().setFromVector3(offset);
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

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      starGeo.dispose();
      starMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      atlas.dispose();
      horizonGeo.dispose();
      horizonMat.dispose();
      discGeo.dispose();
      discMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const togglePause = () => {
    const next = !paused;
    cosmicState.paused = next;
    setPaused(next);
  };

  const currentMeta = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <>
      {/* Persistent Fixed Full-Viewport Three.js Canvas */}
      <div
        ref={mountRef}
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#040507]"
      >
        {!webglSupported && (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 65% 45%, rgba(147,197,253,0.16) 0%, rgba(4,5,7,0.96) 58%)",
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

      {/* Unified Full-Width Bottom HUD Bar (Telemetry + Chapter Jump Pills + Pause 3D) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex w-full items-center justify-between gap-3 px-5 md:bottom-4 md:px-10 xl:px-14">
        {/* Left: Active Chapter Telemetry */}
        <div className="hidden items-center gap-2.5 rounded-full border border-white/12 bg-[#040507]/82 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C7D0DF] backdrop-blur-md sm:inline-flex">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#93C5FD]"
          />
          <span>
            CH.{currentMeta.code} {currentMeta.label}
          </span>
          <span className="hidden text-white/20 xl:inline">|</span>
          <span className="hidden text-[#8F9BB0] xl:inline">
            {currentMeta.coordinate}
          </span>
        </div>

        {/* Center: Compact Chapter Navigation Pills (no side-rail collision with full-width sections!) */}
        <nav
          aria-label="Story chapters"
          className="pointer-events-auto hidden items-center gap-1 rounded-full border border-white/12 bg-[#040507]/82 px-2 py-1 backdrop-blur-md lg:flex"
        >
          {CHAPTERS.map((ch) => {
            const active = ch.index === activeChapter;
            return (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                aria-current={active ? "location" : undefined}
                title={`${ch.code} · ${ch.label}`}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-150 ${
                  active
                    ? "bg-[#93C5FD] font-medium text-[#040507]"
                    : "text-[#8F9BB0] hover:bg-white/[0.06] hover:text-[#F5F7FA]"
                }`}
              >
                {ch.code}
                <span className="hidden 2xl:inline"> &middot; {ch.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right: Pause / Play 3D Control */}
        <button
          type="button"
          onClick={togglePause}
          aria-pressed={paused}
          aria-label={
            paused
              ? "Resume 3D cosmos simulation"
              : "Pause 3D cosmos simulation"
          }
          className="pressable pointer-events-auto ml-auto inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-[#040507]/85 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F7FA] backdrop-blur-md hover:border-[#93C5FD]/60 sm:ml-0"
        >
          {paused ? (
            <>
              <FiPlay className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              <span>Play 3D</span>
            </>
          ) : (
            <>
              <FiPause className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
              <span>Pause 3D</span>
            </>
          )}
        </button>
      </div>
    </>
  );
}
