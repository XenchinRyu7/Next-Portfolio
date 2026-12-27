/**
 * Explicit Three.js surface used by the cosmic stage.
 *
 * Importing `three` as a namespace (`import("three")`) forces the bundler to
 * keep the entire library (~650 KB). Re-exporting only the symbols we use lets
 * tree-shaking drop unused geometries, loaders, materials, math helpers, etc.
 */
export {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  MathUtils,
  Matrix3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Spherical,
  Vector3,
  WebGLRenderer,
} from "three";
