import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

test("website routes leave published collection links intact", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  try {
    const { currentPage } = await vite.ssrLoadModule("/src/lib/deployment.js");
    const { collectionUrl, defaultPublicBase } = await vite.ssrLoadModule(
      "/src/lib/workspace.js",
    );
    globalThis.window = {
      location: { origin: "https://sbx-example.arena.site", hash: "" },
    };
    assert.equal(
      defaultPublicBase(),
      "https://susanthavfx-art.github.io/WonderLab_WebAR_App/",
    );
    const link = collectionUrl(
      "https://example.org/WebAR01/",
      "12345678-1234-1234-1234-123456789abc",
      {
        storage:
          "https://example.supabase.co/storage/v1/object/public/ar-published/",
      },
    );
    assert.equal(
      new URLSearchParams(new URL(link).hash.slice(1)).get("storage"),
      "https://example.supabase.co/storage/v1/object/public/ar-published/",
    );
    for (const [hash, expected] of [
      ["", "home"],
      ["#page=templates", "templates"],
      ["#page=card-categories", "card-categories"],
      ["#page=body-ar&effect=bloom", "body-ar"],
      ["#page=card-categories&mode=existing", "card-categories"],
      ["#page=template&template=holiday", "template"],
      ["#page=template&template=card-christmas", "template"],
      ["#page=pricing", "pricing"],
      ["#page=how-it-works", "how-it-works"],
      ["#page=studio", "studio"],
      ["#page=collection&p=abc", "collection"],
      ["#page=unknown", "home"],
    ]) {
      globalThis.window = { location: { hash } };
      assert.equal(currentPage(), expected, hash);
    }
  } finally {
    delete globalThis.window;
    await vite.close();
  }
});
