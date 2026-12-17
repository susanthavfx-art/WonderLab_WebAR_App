import { cpSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

// The camera page loads every runtime file from our own origin, never a CDN.
// Keep third-party binaries out of Git; npm ci supplies the pinned package.
const require = createRequire(import.meta.url);
const root = dirname(require.resolve("@mediapipe/pose/package.json"));
const target = resolve("public/body-ar-runtime");
mkdirSync(target, { recursive: true });
for (const file of [
  "pose.js",
  "pose_web.binarypb",
  "pose_solution_packed_assets.data",
  "pose_solution_packed_assets_loader.js",
  "pose_solution_simd_wasm_bin.js",
  "pose_solution_simd_wasm_bin.wasm",
  "pose_solution_wasm_bin.js",
  "pose_solution_wasm_bin.wasm",
  "pose_landmark_lite.tflite",
  "pose_landmark_full.tflite",
])
  cpSync(resolve(root, file), resolve(target, file));
