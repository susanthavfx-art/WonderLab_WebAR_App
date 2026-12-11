import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

const NEW_URL = "https://lscayvxbjtjfaszwcpgh.supabase.co";

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};

test("new default ignores old browser settings and requires its own publishable key", async () => {
  storage.set(
    "wonderlab.webar01.supabase.v1",
    JSON.stringify({
      url: "https://former.example",
      anonKey: "old-publishable-key",
    }),
  );
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  try {
    const cloud = await vite.ssrLoadModule("/src/lib/supabase.js");
    assert.equal(cloud.loadSupabaseSettings().url, NEW_URL);
    assert.equal(cloud.loadSupabaseSettings().anonKey, "");
    assert.equal(cloud.isSupabaseConfigured(), false);
    assert.throws(
      () => cloud.saveSupabaseSettings(),
      /new project's publishable/,
    );
    assert.throws(
      () => cloud.saveSupabaseSettings({ anonKey: "sb_secret_do_not_use" }),
      /secret key/,
    );
    const saved = cloud.saveSupabaseSettings({
      anonKey: "sb_publishable_new_project_key_example",
    });
    assert.equal(saved.url, NEW_URL);
    assert.equal(cloud.isSupabaseConfigured(saved), true);
  } finally {
    await vite.close();
    storage.clear();
  }
});

test("publishable keys are sent as apikey, not Bearer JWTs", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  const previousFetch = globalThis.fetch;
  const requests = [];
  try {
    const cloud = await vite.ssrLoadModule("/src/lib/supabase.js");
    globalThis.fetch = async (url, options) => {
      requests.push({ url, options });
      return new Response(null, { status: 200 });
    };
    const id = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
    await cloud.uploadPublication({
      publicationId: id,
      files: {
        [`public/published/${id}/manifest.json`]: new Uint8Array([123, 125]),
      },
      settings: {
        enabled: true,
        url: NEW_URL,
        anonKey: "sb_publishable_test_key_for_upload",
        bucket: "ar-published",
      },
    });
    const upload = requests.find((req) =>
      req.url.includes("/storage/v1/object/ar-published/"),
    );
    assert.equal(
      upload.options.headers.apikey,
      "sb_publishable_test_key_for_upload",
    );
    assert.equal(upload.options.headers.Authorization, undefined);
  } finally {
    globalThis.fetch = previousFetch;
    await vite.close();
  }
});

test("public manifest lookup does not need the creator's upload key", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "silent",
  });
  const previousFetch = globalThis.fetch;
  try {
    const cloud = await vite.ssrLoadModule("/src/lib/supabase.js");
    let requested;
    globalThis.fetch = async (url) => {
      requested = url;
      return new Response('{"version":1}', {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };
    const manifest = await cloud.fetchPublishedManifest(
      "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
      { enabled: true, url: NEW_URL, anonKey: "", bucket: "ar-published" },
    );
    assert.equal(manifest, '{"version":1}');
    assert.match(
      requested,
      /lscayvxbjtjfaszwcpgh\.supabase\.co\/storage\/v1\/object\/public\/ar-published/,
    );
  } finally {
    globalThis.fetch = previousFetch;
    await vite.close();
  }
});
