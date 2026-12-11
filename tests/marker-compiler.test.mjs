import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("marker upload compiles and stores a matching target before attaching the card", () => {
  const app = read("App.jsx");
  assert.match(app, /compileMarkerTarget\(file,/);
  assert.match(app, /generatedTarget = await saveLocalFile\(mindFile, "target"\)/);
  assert.match(app, /item\.sourceMind = generatedTarget/);
  assert.match(app, /item\.sourceTargetIndex = generatedTarget \? 0 : null/);
  assert.match(app, /kind === "target"[\s\S]*?item\.sourceMind = record/);
  assert.match(app, /Compiling \$\{index \+ 1\}\/\$\{files\.length\}/);
  assert.match(app, /tracking compilation failed/);
});

test("compiler uses the bundled MindAR 1.2.5 browser worker and exports a .mind file", () => {
  const compiler = read("lib/marker-compiler.js");
  const bundle = read("vendor/controller-mGt1s8dJ.js");
  assert.match(bundle, /DY as a,/);
  assert.match(bundle, /compileImageTargets\(/);
  assert.match(compiler, /import\("\.\.\/vendor\/controller-mGt1s8dJ\.js"\)/);
  assert.match(compiler, /compiler\.compileImageTargets\(\[canvas\]/);
  assert.match(compiler, /compiler\.exportData\(\)/);
  assert.match(compiler, /\$\{file\.name\.replace\(.*\}\.mind/);
});
