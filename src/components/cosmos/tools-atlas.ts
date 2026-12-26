import React from "react";
import * as THREE from "three";
import type { IconType } from "react-icons";
import {
  SiAstro,
  SiClaude,
  SiDocker,
  SiGithub,
  SiGodotengine,
  SiKubernetes,
  SiLinux,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRust,
  SiSwift,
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
 * 12 unique, unmistakable stack mascots & symbols (1 instance each, zero duplicates):
 * Whale (Docker), Elephant (PostgreSQL), Penguin (Linux), Octocat (GitHub),
 * Gopher (Go), Twin Snakes (Python), Robot (Godot), Swift Bird (Swift),
 * Gear (Rust), Ship Helm (Kubernetes), Atom (React), Rocket (Astro) / Supernova (Claude AI).
 */
export const TOOL_RELICS: ToolRelicSpec[] = [
  // Two-arm logarithmic spiral placement around Gargantua + continuous spiral order into the Wormhole
  { name: "Docker", icon: SiDocker, radius: 2.42, angle: 0.0, inclination: 0.14, size: 0.52, stagger: 0.02 },
  { name: "PostgreSQL", icon: SiPostgresql, radius: 2.74, angle: 0.68, inclination: -0.16, size: 0.53, stagger: 0.10 },
  { name: "Linux", icon: SiLinux, radius: 3.06, angle: 1.36, inclination: 0.18, size: 0.53, stagger: 0.18 },
  { name: "GitHub", icon: SiGithub, radius: 3.38, angle: 2.04, inclination: -0.15, size: 0.50, stagger: 0.26 },
  { name: "Go Gopher", icon: FaGolang, radius: 3.72, angle: 2.72, inclination: 0.21, size: 0.54, stagger: 0.34 },
  { name: "Python", icon: SiPython, radius: 4.06, angle: 3.40, inclination: -0.20, size: 0.50, stagger: 0.42 },
  { name: "Godot", icon: SiGodotengine, radius: 4.40, angle: 4.08, inclination: 0.19, size: 0.50, stagger: 0.50 },
  { name: "Rust", icon: SiRust, radius: 4.74, angle: 4.76, inclination: -0.22, size: 0.49, stagger: 0.58 },
  { name: "Kubernetes", icon: SiKubernetes, radius: 5.08, angle: 5.44, inclination: 0.23, size: 0.50, stagger: 0.66 },
  { name: "React", icon: SiReact, radius: 5.42, angle: 6.12, inclination: -0.19, size: 0.49, stagger: 0.74 },
  { name: "Swift", icon: SiSwift, radius: 5.76, angle: 6.80, inclination: 0.22, size: 0.48, stagger: 0.82 },
  { name: "Astro", icon: SiAstro, radius: 6.10, angle: 7.48, inclination: -0.21, size: 0.48, stagger: 0.90 },
  { name: "Claude AI", icon: SiClaude, radius: 6.44, angle: 8.16, inclination: 0.18, size: 0.48, stagger: 0.98 },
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
 * Renders the unique stack mascots & symbols into a 1024x1024 (4x4)
 * monochrome starlight-silver texture atlas (zero duplicate waves).
 */
export function createToolsAtlas(): THREE.CanvasTexture {
  const size = 1024;
  const cells = 4;
  const cell = size / cells;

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

      const aura = ctx.createRadialGradient(cx, cy, cell * 0.06, cx, cy, cell * 0.42);
      aura.addColorStop(0, "rgba(147, 197, 253, 0.20)");
      aura.addColorStop(0.65, "rgba(8, 12, 20, 0.34)");
      aura.addColorStop(1, "rgba(4, 5, 7, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = "rgba(191, 219, 254, 0.22)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const { vbX, vbY, vbW, vbH, paths } = extractIconSvg(tool.icon);
      const targetBox = cell * 0.48;
      const scale = targetBox / Math.max(vbW, vbH);

      ctx.save();
      ctx.translate(
        cx - (vbW * scale) / 2 - vbX * scale,
        cy - (vbH * scale) / 2 - vbY * scale
      );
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
