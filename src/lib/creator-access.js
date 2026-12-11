// This verifies creator keys against a server-owned expiry record. Never ship
// accepted keys, hashes, a service-role key, or an "unlocked" localStorage flag.
import { loadSupabaseSettings } from "./supabase";

const PROJECT_URL = "https://lscayvxbjtjfaszwcpgh.supabase.co";
const ENDPOINT = `${PROJECT_URL}/functions/v1/creator-glb-access`;

export async function verifyCreatorKey(value, fetcher = fetch) {
  const key = String(value || "").trim();
  if (!/^WL-[A-Z0-9-]{16,90}$/i.test(key)) {
    throw new Error("Enter the creator access key provided after payment.");
  }
  const settings = loadSupabaseSettings();
  if (settings.url.replace(/\/+$/, "") !== PROJECT_URL || !settings.anonKey) {
    throw new Error(
      "Configure the WonderLab Supabase publishable key in Publish settings first.",
    );
  }
  let response;
  try {
    response = await fetcher(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: settings.anonKey,
      },
      body: JSON.stringify({ key }),
      cache: "no-store",
    });
  } catch {
    throw new Error("Creator access service is unavailable. Try again later.");
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error("Creator access service is not configured yet.");
  }
  if (!response.ok || payload?.allowed !== true || !payload?.expiresAt) {
    throw new Error(
      response.status === 401 || response.status === 403
        ? "This creator key is invalid, expired, or revoked. Contact WonderLab."
        : "Creator access service is not configured yet. Contact WonderLab.",
    );
  }
  const expiresAt = Date.parse(payload.expiresAt);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    throw new Error("Creator access has expired. Contact WonderLab to renew.");
  }
  return { expiresAt: payload.expiresAt };
}
