# Storage options for WonderLab (reviewed 2026-12-11)

WonderLab's editor and starter templates save drafts in the browser. Published AR bundles (GLB, image markers, `.mind` tracking files and manifests) currently upload to **Supabase Storage** from `src/lib/supabase.js`; optional visitor sign-in/profiles also use Supabase. Changing *file storage* is not the same as migrating auth or the database. A read-only check of the connected `wonderlab.app` project on 2026-12-11 found **37 objects / 88,205,539 bytes** in `ar-published` and **19 objects / 14,103,240 bytes** in `lesson-media` (about 98 MiB total, not a billing-usage figure). The current `ar-published` INSERT policy allows the `anon` role to write under `published/`; this is an abuse/quota risk even though anonymous overwrite and delete are not allowed.

| Service | Free file storage | Transfer / caveats | Fit |
| --- | --- | --- | --- |
| [Supabase Free](https://supabase.com/pricing) | 1 GB | 5 GB egress + 5 GB cached egress; free projects pause after inactivity. Existing publish integration works, but the public anon insert policy must be tightened before opening publishing to untrusted users. | Existing deployment / auth |
| [Cloudflare R2 Standard](https://developers.cloudflare.com/r2/pricing/) | 10 GB-month, 1M Class A and 10M Class B operations/month | Internet egress free; usage beyond free allowance is billable. Account/payment method may be required. R2 Standard rate is scheduled to increase in 2027; confirm current rate at sign-up. | **Recommended** for public AR downloads |
| [Backblaze B2](https://www.backblaze.com/cloud-storage/pricing) | 10 GB | Free monthly egress up to 3× average stored data; otherwise $0.01/GB; CDN-partner transfer may have different terms. | Good alternative if bandwidth is predictable |

These are **not unlimited free storage**. Quotas and billing can change. For image/3D-heavy public AR, R2's no-egress-fee model is attractive; B2 can be cheaper beyond the free allowance if reads are modest.

## New Supabase project switch (2026-12-11)

The application's default project URL was changed to `https://lscayvxbjtjfaszwcpgh.supabase.co` and its hard-coded former-project publishable key was removed. Previously saved publishing settings are ignored via a new browser storage namespace. The new project's publishable key, bucket, policies, auth configuration and data migration **have not been completed or verified**: the connected Supabase account returned 403 for the new project. Until the new project is accessible and configured, online publishing is disabled and a ZIP export remains available. Older QR codes whose manifests live only in the former project will not be discoverable by the new default; do not delete that former bucket until migration and QR scanning have been tested.

A fresh Supabase Free project has the same per-project 1 GB file storage limit, not 10 GB. If more capacity is the main goal, evaluate R2/B2 rather than opening additional free projects.

## Migration plan (not yet applied)

1. Choose a provider and create an account/bucket. **Do not add account credentials, R2 API keys, B2 app keys or service-role keys to Vite `VITE_*` settings, Git, or browser localStorage.** GitHub Pages is static and cannot safely sign S3/R2 requests.
2. Add an authenticated server-side upload gateway (e.g. a Cloudflare Worker bound to an R2 bucket). Verify the publisher's identity/authorization server-side, enforce file-size and per-user quotas, constrain keys to `published/<UUID>/…`, block overwrites, and apply abuse/rate controls. Public assets should have a deliberate public URL and correct MIME/CORS headers. Do not rely on CORS alone as authentication.
3. Add a storage adapter for upload and manifest lookup. For publications on the former project, migrate the files or arrange an explicit legacy fallback (not present after this requested URL removal); do not assume old QR codes resolve. New QR codes must contain/resolve a stable public storage origin so visitors on other devices do not need the creator's browser settings. Test publishing and scanning on two devices before switching the default.
4. Export existing published bundles, verify counts and checksums after migration, and retain old Supabase storage until old QR codes are proven to work or are reissued. Migrating storage will **not** move Supabase visitor accounts/profiles; that requires a separate security and privacy migration.
5. Stop open anonymous publishing to the current public bucket once a secure alternative is live. Do not delete the old bucket or change visitor auth without a tested rollback plan.

No provider account or private credentials were created or changed here. The new project URL is configured but online publishing will not work until its publishable key and storage bucket/policies are set up. Existing QR images have not been altered, but older published files have not been migrated.
