// Run locally as an administrator. Do not check the printed plaintext key into Git.
import { createHash, randomBytes } from "node:crypto";

const label = process.argv[2]?.trim();
const days = Number(process.argv[3]);
if (
  !label ||
  label.length > 120 ||
  !Number.isInteger(days) ||
  days < 1 ||
  days > 366
) {
  console.error(
    'Usage: node scripts/issue-creator-key.mjs "Customer reference" 30',
  );
  process.exitCode = 1;
} else {
  const key = `WL-${randomBytes(24).toString("hex").toUpperCase()}`;
  const hash = createHash("sha256").update(key).digest("hex");
  const expiry = new Date(Date.now() + days * 86400000).toISOString();
  const safeLabel = label.replaceAll("'", "''");
  console.log(
    `Give this key privately to the customer (shown only once): ${key}`,
  );
  console.log(
    `Run this SQL in the trusted Supabase SQL editor after confirming payment:\nINSERT INTO public.webar_creator_glb_keys (key_hash, label, expires_at) VALUES ('${hash}', '${safeLabel}', '${expiry}');`,
  );
}
