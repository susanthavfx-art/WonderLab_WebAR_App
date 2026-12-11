// Deploy with verify_jwt = false. Only the Edge runtime receives the
// SUPABASE_SERVICE_ROLE_KEY; NEVER expose that secret to GitHub Pages.
const projectUrl = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const origins = new Set([
  "https://susanthavfx-art.github.io",
  "http://localhost:5173",
]);

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") || "";
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    Vary: "Origin",
    ...(origins.has(origin)
      ? {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Headers": "apikey, content-type",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
        }
      : {}),
  };
  const reply = (status: number, data: object) =>
    new Response(JSON.stringify(data), { status, headers });
  if (!origins.has(origin)) return reply(403, { allowed: false });
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return reply(405, { allowed: false });
  if (!projectUrl || !serviceKey) return reply(503, { allowed: false });
  if (Number(request.headers.get("content-length") || 0) > 256)
    return reply(413, { allowed: false });
  let key: string;
  try {
    const body = await request.text();
    if (body.length > 256) return reply(413, { allowed: false });
    key = String(JSON.parse(body).key || "")
      .trim()
      .toUpperCase();
  } catch {
    return reply(400, { allowed: false });
  }
  if (!/^WL-[A-Z0-9-]{16,90}$/.test(key)) return reply(401, { allowed: false });
  const bytes = new TextEncoder().encode(key);
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");
  try {
    const url = new URL("/rest/v1/webar_creator_glb_keys", projectUrl);
    url.searchParams.set("key_hash", `eq.${digest}`);
    url.searchParams.set("select", "expires_at,revoked_at");
    url.searchParams.set("limit", "1");
    const result = await fetch(url, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
    });
    if (!result.ok) return reply(503, { allowed: false });
    const [record] = await result.json();
    if (
      !record ||
      record.revoked_at ||
      !record.expires_at ||
      Date.parse(record.expires_at) <= Date.now()
    ) {
      return reply(401, { allowed: false });
    }
    return reply(200, { allowed: true, expiresAt: record.expires_at });
  } catch {
    return reply(503, { allowed: false });
  }
});
