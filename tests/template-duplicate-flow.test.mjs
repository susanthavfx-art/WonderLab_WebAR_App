import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) =>
  readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");

test("browsing templates does not write a project before the user duplicates", () => {
  const site = read("components/Website.jsx");
  assert.match(site, /href=\{`#page=template&template=\$\{item\.id\}`\}/);
  assert.match(site, /page=template&template=card-\$\{id\}/);
  assert.match(site, /onClick=\{duplicateTemplate\}/);
  assert.match(site, /Duplicate template &amp; design/);
  assert.match(site, /useStarter\(starter\.id\)/);
  assert.match(site, /duplicateCardTemplate\(card\.id\)/);
  assert.match(site, /window\.location\.hash = "page=studio"/);
  assert.match(site, /ILLUSTRATIVE PREVIEW/);
  assert.match(site, /Template not found/);
});
