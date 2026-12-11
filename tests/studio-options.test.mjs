import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) =>
  readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("removed creation tools stay out of the studio", () => {
  const app = source("App.jsx");
  const shapes = source("components/ShapesLibrary.jsx");
  const canvas = source("components/StudioCanvas.jsx");
  for (const label of [
    "Event Photobooth",
    "Show reference person",
    "Add transparent WebM",
    "Add alpha-packed MP4",
    "startChristmasPhotobooth",
    "onStartPhotobooth",
  ]) {
    assert.ok(!app.includes(label), `${label} is still in the studio`);
  }
  assert.ok(!shapes.includes("Event Photobooth"));
  assert.ok(!canvas.includes("reference-person"));
});
