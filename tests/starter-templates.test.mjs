import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

function browserStorage() {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

async function load() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  return {
    vite,
    templates: await vite.ssrLoadModule("/src/lib/starter-templates.js"),
    workspace: await vite.ssrLoadModule("/src/lib/workspace.js"),
  };
}

test("template starts an editable scene without replacing existing scenes", async () => {
  browserStorage();
  const { vite, templates, workspace } = await load();
  try {
    assert.equal(templates.STARTERS.length, 6);
    templates.useStarter("nature");
    const first = workspace.loadWorkspaceState();
    assert.equal(first.workspace.entries.length, 1);
    assert.equal(first.scenes[0].objects.length, 3);
    assert.equal(first.workspace.entries[0].marker, null);
    templates.useStarter("space");
    const next = workspace.loadWorkspaceState();
    assert.equal(next.workspace.entries.length, 2);
    assert.equal(next.scenes.length, 2);
    assert.equal(next.workspace.entries[0].id, first.workspace.entries[0].id);
    assert.equal(next.workspace.selectedEntryId, next.workspace.entries[1].id);
    assert.ok(
      next.scenes[1].objects.some((object) => object.assetId === "prim:rocket"),
    );
  } finally {
    await vite.close();
  }
});

test("duplicating a card template creates independent editable scenes without changing existing cards", async () => {
  browserStorage();
  const { vite, templates, workspace } = await load();
  try {
    templates.duplicateCardTemplate("christmas");
    const first = workspace.loadWorkspaceState();
    assert.equal(first.workspace.entries.length, 1);
    assert.equal(first.workspace.entries[0].templateCategory, "christmas");
    assert.equal(first.workspace.entries[0].marker, null);
    assert.equal(first.workspace.entries[0].sourceMind, null);
    assert.deepEqual(
      first.scenes[0].objects.map((o) => o.assetId),
      ["prim:christmas-tree", "prim:snowman", "sticker:christmas"],
    );
    templates.duplicateCardTemplate("christmas");
    const second = workspace.loadWorkspaceState();
    assert.equal(second.workspace.entries.length, 2);
    assert.notEqual(
      second.workspace.entries[0].id,
      second.workspace.entries[1].id,
    );
    assert.notEqual(second.scenes[0].id, second.scenes[1].id);
    assert.notEqual(
      second.scenes[0].objects[0].id,
      second.scenes[1].objects[0].id,
    );
    assert.equal(
      second.workspace.selectedEntryId,
      second.workspace.entries[1].id,
    );
    assert.equal(second.workspace.entries[0].id, first.workspace.entries[0].id);
    const snapshot = localStorage.getItem(workspace.WORKSPACE_KEY);
    assert.throws(
      () => templates.duplicateCardTemplate("missing"),
      /not found/,
    );
    assert.equal(localStorage.getItem(workspace.WORKSPACE_KEY), snapshot);
  } finally {
    await vite.close();
  }
});

test("invalid templates do not change saved data", async () => {
  browserStorage();
  const { vite, templates } = await load();
  try {
    templates.useStarter("nature");
    const snapshot = localStorage.getItem("wonderlab.webar01.workspace.v1");
    assert.throws(() => templates.useStarter("missing"), /not found/);
    assert.equal(
      localStorage.getItem("wonderlab.webar01.workspace.v1"),
      snapshot,
    );
  } finally {
    await vite.close();
  }
});
