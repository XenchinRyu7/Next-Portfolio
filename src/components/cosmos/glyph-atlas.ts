import type * as THREE_NS from "three";

const GLYPHS = [
  "{", "}", "<", ">",
  "/", ";", "0", "1",
  "λ", "∑", "∂", "∞",
  "=", "+", "*", "π",
];

/**
 * Builds a 4x4 monochrome alpha glyph texture atlas so close particles
 * resolve into sharp programming & mathematical symbols in 3D space.
 */
type ThreeCanvasApi = Pick<
  typeof THREE_NS,
  "CanvasTexture" | "LinearFilter"
>;

export function createGlyphAtlas(THREE: ThreeCanvasApi): THREE_NS.CanvasTexture {
  const size = 256;
  const cells = 4;
  const cell = size / cells;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${Math.floor(cell * 0.56)}px "JetBrains Mono", ui-monospace, monospace`;

    GLYPHS.forEach((glyph, idx) => {
      const col = idx % cells;
      const row = Math.floor(idx / cells);
      const cx = col * cell + cell / 2;
      const cy = row * cell + cell / 2;

      // Subtle soft halo behind each glyph
      ctx.shadowColor = "rgba(255, 255, 255, 0.55)";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
      ctx.fillText(glyph, cx, cy + 1);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}
