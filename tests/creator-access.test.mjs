import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const read = (path) =>
  readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const key = `WL-${"A1".repeat(24)}`;

function verifier(
  settings = {
    url: "https://lscayvxbjtjfaszwcpgh.supabase.co",
    anonKey: "sb_publishable_test",
  },
) {
  const context = {
    loadSupabaseSettings: () => settings,
    URL,
    Date,
    Error,
    JSON,
  };
  const source = read("lib/creator-access.js")
    .replace('import { loadSupabaseSettings } from "./supabase";', "")
    .replace(
      "export async function verifyCreatorKey",
      "async function verifyCreatorKey",
    );
  runInNewContext(
    `${source}\nglobalThis.verifyCreatorKey = verifyCreatorKey`,
    context,
  );
  return context.verifyCreatorKey;
}

test("creator key must be verified online and belongs to the intended project", async () => {
  let calls = 0;
  const verify = verifier();
  const access = await verify(key, async (url, request) => {
    calls++;
    assert.equal(
      url,
      "https://lscayvxbjtjfaszwcpgh.supabase.co/functions/v1/creator-glb-access",
    );
    assert.equal(request.method, "POST");
    assert.equal(request.headers.apikey, "sb_publishable_test");
    assert.equal(JSON.parse(request.body).key, key);
    return {
      ok: true,
      status: 200,
      json: async () => ({ allowed: true, expiresAt: "2099-01-01T00:00:00Z" }),
    };
  });
  assert.equal(access.expiresAt, "2099-01-01T00:00:00Z");
  assert.equal(calls, 1);
  await assert.rejects(
    verifier({ url: "https://other.supabase.co", anonKey: "test" })(key, () => {
      calls++;
    }),
    /Configure/,
  );
  assert.equal(calls, 1);
});

test("invalid, expired, unavailable and revoked creator keys fail closed", async () => {
  const verify = verifier();
  await assert.rejects(
    verify("wrong", async () => {
      throw Error("should not call");
    }),
    /Enter/,
  );
  await assert.rejects(
    verify(key, async () => ({
      ok: false,
      status: 401,
      json: async () => ({ allowed: false }),
    })),
    /invalid, expired, or revoked/,
  );
  await assert.rejects(
    verify(key, async () => ({
      ok: true,
      status: 200,
      json: async () => ({ allowed: true, expiresAt: "2020-01-01T00:00:00Z" }),
    })),
    /expired/,
  );
  await assert.rejects(
    verify(key, async () => {
      throw Error("offline");
    }),
    /unavailable/,
  );
});

test("server reads only hashed, expiring keys with service credentials", () => {
  const migration = readFileSync(
    new URL(
      "../supabase/migrations/202612110001_creator_glb_keys.sql",
      import.meta.url,
    ),
    "utf8",
  );
  const edge = readFileSync(
    new URL(
      "../supabase/functions/creator-glb-access/index.ts",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(migration, /key_hash text primary key/);
  assert.match(migration, /enable row level security/);
  assert.match(migration, /revoke all.*anon, authenticated/);
  assert.match(edge, /SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(edge, /crypto\.subtle\.digest\("SHA-256"/);
  assert.match(edge, /record\.revoked_at/);
  assert.match(edge, /Date\.parse\(record\.expires_at\) <= Date\.now\(\)/);
});

test("GLB upload UI is locked without access and rechecks before saving", () => {
  const app = read("App.jsx");
  assert.match(
    app,
    /disabled=\{\s*!!busyKind \|\|\s*!creatorAccess \|\|\s*Date\.parse\(creatorAccess\.expiresAt\) <= Date\.now\(\)\s*\}/,
  );
  assert.match(
    app,
    /if \(kind === "model"\) \{[\s\S]*?setCreatorAccess\(await verifyCreatorKey\(creatorKey\)\)/,
  );
  assert.match(app, /onSubmit=\{activateCreatorKey\}/);
  assert.match(
    app,
    /type="password"[\s\S]*?aria-label="Monthly creator access key"|aria-label="Monthly creator access key"[\s\S]*?type="password"/,
  );
});
