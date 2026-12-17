import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("user-supplied WonderLab AR logo is used consistently", () => {
  const ui = source("src/components/UI.jsx");
  assert.match(ui, /brand\/wonderlab-ar-mark-256\.png/);
  assert.match(ui, /brand\/wonderlab-ar-logo-512\.png/);
  for (const path of [
    "public/brand/wonderlab-ar-mark-256.png",
    "public/brand/wonderlab-ar-logo-512.png",
    "public/favicon.png",
    "public/apple-touch-icon.png",
  ]) {
    const png = readFileSync(new URL(`../${path}`, import.meta.url));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
});

test("marketing page has native responsive WebAR inspiration and a real template route", () => {
  const site = source("src/components/Website.jsx");
  const css = source("src/components/Website.css");
  assert.match(site, /Ideas into <em>reality\.<\/em>/);
  assert.match(site, /home-showcase-track/);
  assert.match(site, /Web AR Cards/);
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /\.showcase-card/);
});

test("studio dark mode is scoped, toggleable and saved on device", () => {
  const app = source("src/App.jsx");
  const css = source("src/styles.css");
  const canvas = source("src/components/StudioCanvas.jsx");
  assert.match(app, /localStorage\.getItem\("wonderlab\.studio\.theme\.v1"\)/);
  assert.match(app, /localStorage\.setItem\(\s*"wonderlab\.studio\.theme\.v1"/);
  assert.match(
    app,
    /label=\{darkMode \? "Switch to light mode" : "Switch to dark mode"\}/,
  );
  assert.match(app, /aria-pressed=\{darkMode\}/);
  assert.match(app, /app-shell \$\{darkMode \? "studio-dark" : ""\}/);
  assert.match(css, /\.studio-dark \.workspace/);
  assert.match(canvas, /darkMode \? "#29476a"/);
});
