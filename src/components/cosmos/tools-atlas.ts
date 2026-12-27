import type * as THREE_NS from "three";
import { TOOL_ICON_PATHS } from "./tool-icon-paths";

export type ToolRelicSpec = {
  name: string;
  radius: number;
  angle: number;
  inclination: number;
  size: number;
  stagger: number;
};

/**
 * 13 unique stack mascots and symbols (1 instance each, zero duplicates).
 * Order matters: index = atlas cell = position along the wormhole spiral.
 */
export const TOOL_RELICS: ToolRelicSpec[] = [
  { name: "Docker", radius: 2.42, angle: 0.0, inclination: 0.14, size: 0.52, stagger: 0.02 },
  { name: "PostgreSQL", radius: 2.74, angle: 0.68, inclination: -0.16, size: 0.53, stagger: 0.10 },
  { name: "Linux", radius: 3.06, angle: 1.36, inclination: 0.18, size: 0.53, stagger: 0.18 },
  { name: "GitHub", radius: 3.38, angle: 2.04, inclination: -0.15, size: 0.50, stagger: 0.26 },
  { name: "Go Gopher", radius: 3.72, angle: 2.72, inclination: 0.21, size: 0.54, stagger: 0.34 },
  { name: "Python", radius: 4.06, angle: 3.40, inclination: -0.20, size: 0.50, stagger: 0.42 },
  { name: "Godot", radius: 4.40, angle: 4.08, inclination: 0.19, size: 0.50, stagger: 0.50 },
  { name: "Rust", radius: 4.74, angle: 4.76, inclination: -0.22, size: 0.49, stagger: 0.58 },
  { name: "Kubernetes", radius: 5.08, angle: 5.44, inclination: 0.23, size: 0.50, stagger: 0.66 },
  { name: "React", radius: 5.42, angle: 6.12, inclination: -0.19, size: 0.49, stagger: 0.74 },
  { name: "Swift", radius: 5.76, angle: 6.80, inclination: 0.22, size: 0.48, stagger: 0.82 },
  { name: "Astro", radius: 6.10, angle: 7.48, inclination: -0.21, size: 0.48, stagger: 0.90 },
  { name: "Claude AI", radius: 6.44, angle: 8.16, inclination: 0.18, size: 0.48, stagger: 0.98 },
];

/**
 * Renders the stack icons into a 4x4 monochrome starlight-silver atlas.
 * 512px (128px per cell) keeps icons crisp at their on-screen size while
 * using a quarter of the VRAM and raster time of a 1024px atlas.
 */
type ThreeCanvasApi = Pick<
  typeof THREE_NS,
  "CanvasTexture" | "LinearFilter" | "LinearMipmapLinearFilter"
>;

export function createToolsAtlas(
  THREE: ThreeCanvasApi,
  size = 512
): THREE_NS.CanvasTexture {
  const cells = 4;
  const cell = size / cells;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx && typeof Path2D !== "undefined") {
    ctx.clearRect(0, 0, size, size);

    TOOL_RELICS.slice(0, 16).forEach((tool, idx) => {
      const icon = TOOL_ICON_PATHS.find((p) => p.name === tool.name);
      const col = idx % cells;
      const row = Math.floor(idx / cells);
      const cx = col * cell + cell / 2;
      const cy = row * cell + cell / 2;

      const aura = ctx.createRadialGradient(cx, cy, cell * 0.06, cx, cy, cell * 0.42);
      aura.addColorStop(0, "rgba(147, 197, 253, 0.20)");
      aura.addColorStop(0.65, "rgba(8, 12, 20, 0.34)");
      aura.addColorStop(1, "rgba(4, 5, 7, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(191, 219, 254, 0.22)";
      ctx.lineWidth = Math.max(1, cell / 116);
      ctx.beginPath();
      ctx.arc(cx, cy, cell * 0.35, 0, Math.PI * 2);
      ctx.stroke();

      if (!icon) return;
      const [vbX, vbY, vbW, vbH] = icon.vb;
      const scale = (cell * 0.48) / Math.max(vbW, vbH);

      ctx.save();
      ctx.translate(cx - (vbW * scale) / 2 - vbX * scale, cy - (vbH * scale) / 2 - vbY * scale);
      ctx.scale(scale, scale);
      ctx.shadowColor = "rgba(147, 197, 253, 0.85)";
      ctx.shadowBlur = (cell / 18) / scale;
      ctx.fillStyle = "#FFFFFF";
      for (const d of icon.paths) ctx.fill(new Path2D(d));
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
