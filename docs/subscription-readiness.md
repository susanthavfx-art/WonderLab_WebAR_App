# WonderLab monthly subscriptions — launch checklist

**Status:** Automated subscriptions and a secure paywall are not implemented. A manual monthly key check for the official GLB upload button is prepared in `docs/creator-glb-access.md`; it requires a Supabase migration and Edge Function on the new project before paid keys work. The site otherwise remains an open preview. Hosting this static app on a private-looking domain, hiding a button, or checking a flag in browser storage does not restrict access to the JavaScript or published AR files.

## Required before selling creator subscriptions

1. **Creator accounts and isolation.** Implement real creator login, team/organization ownership and server-verified sessions. Store each creator's projects and uploaded files server-side (the current editor saves drafts in the current browser's localStorage/IndexedDB). Scope every project, upload and query to its owner using RLS and server authorization. Visitor sign-in in this repo is *not* a creator account.
2. **Billing.** Choose a merchant/payment provider that supports the business's country and recurring charges. Define currency, taxes, renewal/cancellation/refund policy and monthly prices. Verify signed billing webhooks on a backend; idempotently record active/trial/past-due/cancelled subscriptions. Never grant access solely because the browser says a payment succeeded. Do not put provider secret keys into Vite variables or the client bundle.
3. **Enforcement.** Check subscription entitlements server-side for studio writes, publishing, file uploads and download links. Enforce per-plan project/scene/storage/bandwidth limits and prevent anonymous uploads. Rate-limit and monitor abuse. The existing `ar-published` public bucket and anonymous INSERT policy are **not secure** for a customer SaaS.
4. **Visitor access.** If AR content itself will be paid/private, migrate to a private bucket with short-lived authorized delivery and server-side entitlement checks for every manifest, model and tracking file. Old publicly shared copies cannot be made private merely by changing the app; plan revocation and QR migration. If visitors' AR should remain public, separate creator-subscription enforcement from viewer access.
5. **Operations.** Provide account recovery, billing portal, support, backups/restore, privacy/retention/deletion policies, audit logs and a migration/rollback plan. Test on real phones and multiple accounts, including expired subscriptions.

## This change

Event Photobooth, the reference-person height guide and the transparent WebM/alpha-packed MP4 **object creation tools** have been removed from the studio. Existing saved/published scenes are retained and remain viewable; normal lesson audio/video and model uploads remain. Public marketing copy calls the current access an open preview rather than advertising an established monthly plan.
