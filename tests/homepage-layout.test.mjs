import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("homepage shows original gallery, usable section controls and real routes", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  try {
    const { default: Website } = await vite.ssrLoadModule(
      "/src/components/Website.jsx",
    );
    const html = renderToStaticMarkup(
      React.createElement(Website, { page: "home" }),
    );
    assert.match(html, /Find your next/);
    assert.match(html, /Previous theme/);
    assert.match(html, /Next theme/);
    assert.match(html, /template-stickers\/birthday\.png/);
    assert.match(html, /page=template&amp;template=card-birthday/);
    assert.match(html, /page=card-categories/);
    assert.match(html, /aria-expanded="true"/);
    assert.match(html, /role="tablist"/);
    assert.match(html, /role="tabpanel"/);
    assert.match(html, /Image-marker AR/);
    assert.match(
      html,
      /subscriptions and online billing are not available yet/i,
    );
  } finally {
    await vite.close();
  }
});
