import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("marker upload waits for an explicit Create .mind file click", () => {
  const app = read("App.jsx");
  const upload = app.slice(
    app.indexOf("async function handleUploadFiles"),
    app.indexOf("async function createMindFile"),
  );
  assert.doesNotMatch(upload, /compileMarkerTarget\(/);
  assert.match(upload, /item\.sourceMind = null/);
  assert.match(upload, /item\.sourceTargetIndex = null/);
  assert.match(
    upload,
    /\(kind === "model" \|\| kind === "marker"\) && focusEntryId/,
  );
  assert.match(app, /onClick=\{createMindFile\}/);
  assert.match(
    app,
    /disabled=\{!!busyKind \|\| !activeStatus\?\.markerReady\}/,
  );
  assert.match(app, /Create \.mind file/);
  assert.doesNotMatch(app, /aria-label="Upload mind files"/);
});

test("create button compiles the selected saved image and attaches its single target", () => {
  const app = read("App.jsx");
  const create = app.slice(
    app.indexOf("async function createMindFile"),
    app.indexOf("async function prepareTracker"),
  );
  assert.match(create, /getActiveEntry\(snapshot\)/);
  assert.match(create, /localRecord\(entry\.marker\.ref\)/);
  assert.match(create, /new File\(\[marker\.blob\], marker\.name/);
  assert.match(create, /compileMarkerTarget\(image,/);
  assert.match(create, /saveLocalFile\(mindFile, "target"\)/);
  assert.match(create, /item\.marker\?\.id === marker\.id/);
  assert.match(create, /sourceMind: target, sourceTargetIndex: 0/);
  assert.match(create, /sharedTarget: null/);
  assert.match(create, /trackerSignature: ""/);
});

test("compiler uses bundled MindAR browser worker and exports a .mind file", () => {
  const compiler = read("lib/marker-compiler.js");
  const bundle = read("vendor/controller-mGt1s8dJ.js");
  assert.match(bundle, /DY as a,/);
  assert.match(bundle, /compileImageTargets\(/);
  assert.match(compiler, /import\("\.\.\/vendor\/controller-mGt1s8dJ\.js"\)/);
  assert.match(compiler, /compiler\.compileImageTargets\(\[canvas\]/);
  assert.match(compiler, /compiler\.exportData\(\)/);
  assert.match(compiler, /\$\{file\.name\.replace\(.*\}\.mind/);
});
