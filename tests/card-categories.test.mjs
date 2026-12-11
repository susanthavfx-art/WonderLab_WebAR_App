import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createServer } from "vite";
import {
  CARD_CATEGORIES,
  stickerPath,
  stickerId,
} from "../src/lib/card-catalog.js";

function storage() {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

async function modules() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  return {
    vite,
    starters: await vite.ssrLoadModule("/src/lib/starter-templates.js"),
    workspace: await vite.ssrLoadModule("/src/lib/workspace.js"),
    assets: await vite.ssrLoadModule("/src/lib/assets.js"),
    shapes: await vite.ssrLoadModule("/src/lib/shapes.js"),
    projects: await vite.ssrLoadModule("/src/lib/projects.js"),
  };
}

test("all Web AR Cards categories offer real filtered 3D assets and original PNG stickers", async () => {
  assert.equal(CARD_CATEGORIES.length, 15);
  assert.equal(
    new Set(CARD_CATEGORIES.map((c) => c.id)).size,
    CARD_CATEGORIES.length,
  );
  const { vite, assets, shapes } = await modules();
  try {
    for (const category of CARD_CATEGORIES) {
      assert.ok(category.models.length >= 3, category.title);
      for (const id of category.models)
        assert.ok(shapes.findShape(id), `${category.id}: ${id}`);
      const file = new URL(
        `../public/${stickerPath(category.id)}`,
        import.meta.url,
      );
      assert.ok(existsSync(file), category.id);
      assert.equal(
        readFileSync(file).subarray(0, 8).toString("hex"),
        "89504e470d0a1a0a",
      );
      assert.equal(assets.getAsset(stickerId(category.id)).kind, "sticker");
    }
  } finally {
    await vite.close();
  }
});

test("selecting a category creates a card and survives reload; changing category keeps scene and marker", async () => {
  storage();
  const { vite, starters, workspace, projects, assets } = await modules();
  try {
    starters.useCardCategory("christmas");
    const first = workspace.loadWorkspaceState();
    assert.equal(first.workspace.entries.length, 1);
    assert.equal(first.workspace.entries[0].templateCategory, "christmas");
    assert.equal(first.scenes[0].objects.length, 0);
    const entry = first.workspace.entries[0];
    first.scenes[0].objects = [assets.sceneObject(stickerId("christmas"))];
    assert.equal(
      projects.validateScene(first.scenes[0]).objects[0].assetId,
      stickerId("christmas"),
    );
    first.workspace.entries[0].marker = { ref: "marker-placeholder" };
    workspace.saveWorkspaceState(first);
    starters.useCardCategory("vesak", { reuseSelected: true });
    const changed = workspace.loadWorkspaceState();
    assert.equal(changed.workspace.entries.length, 1);
    assert.equal(changed.workspace.entries[0].id, entry.id);
    assert.equal(changed.workspace.entries[0].templateCategory, "vesak");
    assert.deepEqual(changed.workspace.entries[0].marker, {
      ref: "marker-placeholder",
    });
    assert.equal(changed.scenes[0].objects[0].assetId, stickerId("christmas"));
    starters.useCardCategory("birthday");
    const next = workspace.loadWorkspaceState();
    assert.equal(next.workspace.entries.length, 2);
    assert.equal(next.workspace.entries[0].templateCategory, "vesak");
    assert.equal(next.workspace.entries[1].templateCategory, "birthday");
    assert.equal(next.workspace.selectedEntryId, next.workspace.entries[1].id);
    const before = localStorage.getItem(workspace.WORKSPACE_KEY);
    assert.throws(() => starters.useCardCategory("unknown"), /not found/);
    assert.equal(localStorage.getItem(workspace.WORKSPACE_KEY), before);
  } finally {
    await vite.close();
  }
});

test("studio uses only selected category's asset list instead of the all-shapes library", () => {
  const app = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
  const library = readFileSync(
    new URL("../src/components/TemplateAssetsLibrary.jsx", import.meta.url),
    "utf8",
  );
  assert.match(app, /categoryId=\{activeEntry\?\.templateCategory\}/);
  assert.doesNotMatch(app, /<ShapesLibrary/);
  assert.match(library, /category\.models\.map/);
  assert.match(library, /stickerId\(category\.id\)/);
  assert.match(library, /#page=card-categories&mode=existing/);
});
