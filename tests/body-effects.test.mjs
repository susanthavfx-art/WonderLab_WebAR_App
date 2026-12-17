import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { existsSync, readFileSync } from "node:fs";

test("body effect catalog and draw functions use visible pose points only", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  try {
    const { BODY_EFFECTS, bodyEffect, visiblePoint, drawBodyEffect } =
      await vite.ssrLoadModule("/src/lib/body-effects.js");
    assert.deepEqual(
      BODY_EFFECTS.map(({ id }) => id),
      ["bloom", "starlight", "festival"],
    );
    assert.equal(bodyEffect("unknown").id, "bloom");
    const points = Array.from({ length: 33 }, () => ({
      x: 0.5,
      y: 0.5,
      visibility: 0,
    }));
    assert.equal(visiblePoint(points, 11), null);
    assert.equal(visiblePoint([{ x: NaN, y: 0.4 }], 0), null);
    points[11] = { x: 0.5, y: 0.4, visibility: 0.9 };
    const ctx = new Proxy(
      { clearRect() {}, save() {}, restore() {} },
      {
        get(target, name) {
          return name in target ? target[name] : () => {};
        },
        set(target, name, value) {
          target[name] = value;
          return true;
        },
      },
    );
    for (const effect of BODY_EFFECTS)
      assert.doesNotThrow(() =>
        drawBodyEffect(ctx, points, effect.id, 1000, 640, 480),
      );
  } finally {
    await vite.close();
  }
});

test("body camera is opt-in and runtime assets are served from this app", () => {
  const source = readFileSync(
    new URL("../src/components/BodyARPreview.jsx", import.meta.url),
    "utf8",
  );
  const script = readFileSync(
    new URL("../scripts/copy-pose-assets.mjs", import.meta.url),
    "utf8",
  );
  assert.match(source, /getUserMedia\(\{\s*audio: false/);
  assert.match(source, /body-ar-runtime\/pose\.js/);
  assert.match(
    source,
    /getTracks\(\)\.forEach\(\(track\) => track\.stop\(\)\)/,
  );
  assert.match(source, /visibilitychange/);
  assert.match(source, /not an\s+editable or publishable Studio template/);
  assert.match(script, /pose_solution_simd_wasm_bin\.wasm/);
  assert.ok(
    existsSync(
      new URL("../node_modules/@mediapipe/pose/pose.js", import.meta.url),
    ),
  );
});
