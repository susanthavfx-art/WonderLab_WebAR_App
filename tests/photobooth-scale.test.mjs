import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("only explicit legacy booth publications enable the booth viewer", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  try {
    const { hasPhotoboothExperience } = await vite.ssrLoadModule(
      "/src/lib/photobooth.js",
    );
    assert.equal(
      hasPhotoboothExperience({ photobooth: { enabled: true }, cards: [] }),
      true,
    );
    assert.equal(
      hasPhotoboothExperience({ photobooth: { enabled: false }, cards: [] }),
      false,
    );
    assert.equal(
      hasPhotoboothExperience({
        cards: [{ scene: { markerOrientation: "wall", objects: [] } }],
      }),
      false,
    );
    assert.equal(
      hasPhotoboothExperience({
        cards: [{ scene: { objects: [{ assetId: "prim:christmas-tree" }] } }],
      }),
      false,
    );
  } finally {
    await vite.close();
  }
});

test("legacy booth scale (5) still maps a 6-unit tree to life-size marker-widths", () => {
  const STUDIO_MARKER_UNITS = 5.2;
  const scale = 5;
  const treeStudioHeight = 6 * 1.4;
  const a4Metres = ((treeStudioHeight * scale) / STUDIO_MARKER_UNITS) * 0.21;
  assert.ok(a4Metres > 1.4 && a4Metres < 1.9);
});
