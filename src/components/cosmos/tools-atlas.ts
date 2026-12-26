import React from "react";
import * as THREE from "three";
import type { IconType } from "react-icons";
import {
  SiAstro,
  SiClaude,
  SiDocker,
  SiFlutter,
  SiGithub,
  SiGodotengine,
  SiKubernetes,
  SiLinux,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRust,
  SiSwift,
  SiTypescript,
  SiUnity,
} from "react-icons/si";
import { FaGolang } from "react-icons/fa6";

export type ToolRelicSpec = {
  name: string;
  icon: IconType;
  radius: number;
  angle: number;
  inclination: number;
  size: number;
  stagger: number;
};

/**
 * 16 recognizable stack mascots & geometric relics orbiting Gargantua across
 * inner, mid, and outer Keplerian accretion lanes:
 * Whale (Docker), Elephant (PostgreSQL), Penguin (Linux), Octocat (GitHub),
 * Twin Snakes (Python), Robot (Godot), Swift Bird (Swift), Gopher (Go),
 * Gear (Rust), Ship Helm (Kubernetes), Atom (React), Cube (Unity),
 * Wing (Flutter), Monogram (TypeScript), Rocket (Astro), Supernova (Claude AI).
 */
export const TOOL_RELICS: ToolRelicSpec[] = [
  // Inner high-velocity photon-adjacent lane
  { name: "Docker", icon: SiDocker, radius: 2.35, angle: 0.2, inclination: 0.14, size: 0.48, stagger: 0.02 },
  { name: "React", icon: SiReact, radius: 2.55, angle: 1.85, inclination: -0.16, size: 0.44, stagger: 0.08 },
  { name: "Claude AI", icon: SiClaude, radius: 2.75, angle: 3.45, inclination: 0.18, size: 0.44, stagger: 0.14 },
  { name: "Rust", icon: SiRust, radius: 2.95, angle: 5.05, inclination: -0.13, size: 0.45, stagger: 0.19 },

  // Mid accretion disk lane (mascots & engines)
  { name: "PostgreSQL", icon: SiPostgresql, radius: 3.45, angle: 0.85, inclination: 0.22, size: 0.50, stagger: 0.26 },
  { name: "Linux", icon: SiLinux, radius: 3.7, angle: 2.15, inclination: -0.20, size: 0.50, stagger: 0.33 },
  { name: "Godot", icon: SiGodotengine, radius: 3.95, angle: 3.35, inclination: 0.19, size: 0.48, stagger: 0.39 },
  { name: "Python", icon: SiPython, radius: 4.18, angle: 4.55, inclination: -0.22, size: 0.46, stagger: 0.45 },
  { name: "Go Gopher", icon: FaGolang, radius: 4.42, angle: 5.75, inclination: 0.24, size: 0.52, stagger: 0.52 },
  { name: "GitHub", icon: SiGithub, radius: 4.68, angle: 1.4, inclination: -0.18, size: 0.47, stagger: 0.58 },

  // Outer sweeping gravitational capture lane
  { name: "Kubernetes", icon: SiKubernetes, radius: 5.05, angle: 0.45, inclination: -0.25, size: 0.48, stagger: 0.65 },
  { name: "Swift", icon: SiSwift, radius: 5.32, angle: 1.65, inclination: 0.26, size: 0.46, stagger: 0.72 },
  { name: "Unity", icon: SiUnity, radius: 5.58, angle: 2.82, inclination: -0.22, size: 0.46, stagger: 0.78 },
  { name: "Astro", icon: SiAstro, radius: 5.82, angle: 3.95, inclination: 0.24, size: 0.46, stagger: 0.85 },
  { name: "Flutter", icon: SiFlutter, radius: 6.08, angle: 5.02, inclination: -0.26, size: 0.45, stagger: 0.92 },
  { name: "TypeScript", icon: SiTypescript, radius: 6.32, angle: 6.05, inclination: 0.20, size: 0.44, stagger: 0.98 },
];

type ExtractedSvg = {
  vbX: number;
  vbY: number;
  vbW: number;
  vbH: number;
  paths: string[];
};

function collectPaths(node: React.ReactNode, acc: string[]) {
  if (!node) return;
  if (Array.isArray(node)) {
    node.forEach((child) => collectPaths(child, acc));
    return;
  }
  if (React.isValidElement(node)) {
    const props = node.props as { d?: string; children?: React.ReactNode };
    if (typeof props.d === "string" && props.d.length > 0) {
      acc.push(props.d);
    }
    if (props.children) {
      collectPaths(props.children, acc);
    }
  }
}

function extractIconSvg(Icon: IconType): ExtractedSvg {
  const el = Icon({});
  const props = (el?.props ?? {}) as {
    attr?: { viewBox?: string };
    viewBox?: string;
    children?: React.ReactNode;
  };
  const rawVb = props.attr?.viewBox || props.viewBox || "0 0 24 24";
  const parts = rawVb
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const [vbX = 0, vbY = 0, vbW = 24, vbH = 24] = parts;

  const paths: string[] = [];
  collectPaths(props.children, paths);
  return { vbX, vbY, vbW: vbW || 24, vbH: vbH || 24, paths };
}

/**
 * Renders all 16 vector tool silhouettes into a crisp 1024x1024 (4x4)
 * monochrome alpha + luminescence texture atlas for 3D WebGL instancing.
 */
export function createToolsAtlas(): THREE.CanvasTexture {
  const size = 1024;
  const cells = 4;
  const cell = size / cells; // 256px per icon cell

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx && typeof Path2D !== "undefined") {
    ctx.clearRect(0, 0, size, size);

    TOOL_RELICS.slice(0, 16).forEach((tool, idx) => {
      const col = idx % cells;
      const row = Math.floor(idx / cells);
      const x0 = col * cell;
      const y0 = row * cell;
      const cx = x0 + cell / 2;
      const cy = y0 + cell / 2;

      // Subtle circular orbital aura behind each icon so it reads cleanly over accretion filaments
      const aura = ctx.createRadialGradient(cx, cy, cell * 0.06, cx, cy, cell * 0.42);
      aura.addColorStop(0, "rgba(147, 197, 253, 0.20)");
      aura.addColorStop(0.65, "rgba(8, 12, 20, 0.34)");
      aura.addColorStop(1, "rgba(4, 5, 7, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // Thin faint orbital ring frame
      ctx.save();
      ctx.strokeStyle = "rgba(191, 219, 254, 0.22)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Vector silhouette centered inside 128x128 box
      const { vbX, vbY, vbW, vbH, paths } = extractIconSvg(tool.icon);
      const targetBox = cell * 0.48;
      const scale = targetBox / Math.max(vbW, vbH);

      ctx.save();
      ctx.translate(cx - (vbW * scale) / 2 - vbX * scale, cy - (vbH * scale) / 2 - vbY * scale);
      ctx.scale(scale, scale);

      ctx.shadowColor = "rgba(147, 197, 253, 0.85)";
      ctx.shadowBlur = 14 / scale;
      ctx.fillStyle = "#FFFFFF";

      for (const d of paths) {
        const p2d = new Path2D(d);
        ctx.fill(p2d);
      }
      ctx.restore();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
