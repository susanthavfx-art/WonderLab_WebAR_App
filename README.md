# WonderLab Studio — WebAR Creator

A WebAR website with a gallery-led home page, editable starter templates, how-it-works guide, pricing information and contact page, alongside the existing **Create** workspace. The homepage uses WonderLab's own brand illustrations and original occasion stickers; its gallery, capability panels and use-case tabs describe actual WonderLab flows rather than third-party demos. Multi-marker AR experiences share **one QR code**. Monthly subscriptions are **not implemented**; see [the SaaS launch checklist](docs/subscription-readiness.md) before selling access.

Navigate with `#page=home`, `#page=templates`, `#page=card-categories`, `#page=template&template=card-christmas`, `#page=how-it-works`, `#page=pricing`, `#page=contact` or `#page=studio`. In **Templates**, select a starter or Web AR Card category to open its illustrative detail/preview page. Click **Duplicate template & design** to save an independent, editable scene locally and open it in Studio; simply browsing does not create a card. Each click creates a fresh copy and retains existing cards. The selected template includes models and (for occasion cards) a placeable PNG sticker, but it does **not** include a marker or publish automatically: upload your own image and generate its `.mind` tracking file before testing AR. Published `#page=collection&p=<id>` links still route to the AR viewer; publications stored only in the former project are **not migrated**. New QR links include the public storage location (not credentials) so a custom Supabase bucket can be found on a different phone.

**Storage status:** the default now points to the new Supabase project, but online uploads require its publishable key and bucket setup. Visitor account features also require separate auth and database setup on the new project. See [storage options and a safe migration plan](docs/storage-options.md) before switching to a larger free-tier provider; no cloud credentials belong in the browser or repository.

## Features

1. **Website + Create Studio** — Public pages connect to the existing editor without replacing it.
2. **Shapes Tab (Ready-Made 3D Objects)** — 20 built-in 3D objects (Cube, Sphere, Tree, Flower, Mushroom, Cactus, Planet, Rocket, UFO, Moon, Robot, Heart, Gift, Snowman, Star…) generated live with Three.js. Tap one to drop it on the marker — **no `.glb` upload and no modelling tool needed**. Stack several shapes to build a whole little world on one marker.
3. **Empty AR Cards** — "Start an empty AR card" creates a scene without any model, so a project can be built entirely from shapes.
4. **Objects Tab (`.glb` Upload)** — Upload one or multiple `.glb` 3D models. Click any model to open and edit its own scene. Uploaded GLBs and ready-made shapes can live in the same scene.
5. **Lesson Tab (Per-Model Annotations)** — Add **Text**, **Audio** (record voice or upload audio), **Video**, **Image**, and **Link** boxes with dashed pointer lines to parts of each 3D scene. Every card keeps its own separate Lesson boxes and scene transforms.
6. **Markers Tab (Marker Image & `.mind` Upload)** — Upload marker images (`.jpg`, `.png`, `.webp`) and compiled MindAR `.mind` files.
7. **Automatic Same-Name Matching** — Upload files with the same base filename in any order (for example `stegosaurus.glb`, `stegosaurus.jpg`, `stegosaurus.mind`) and they link together automatically. For shape-only cards you can simply **select the card and upload any marker + `.mind` file** — the active card picks them up by itself.
8. **Publish & Share — Single QR Code** — Combines all `.mind` targets into one shared tracker and generates **one single QR code** + printable marker/QR PDF + publish ZIP. Scanning that single QR opens the AR camera directly and shows each scene (shapes, models, Lesson boxes and animations) on its matching marker.
9. **Optional Supabase Auto-Save** — Once the new project is configured, publishing creates a **brand new folder in Supabase Storage** (`ar-published/published/<new-publication-id>/`) and uploads the whole bundle there, so the QR keeps working without uploading anything to GitHub. Old publications keep their own folder; nothing is overwritten.

## Ikman Guide (Singlish)

**A. Ready-made shapes walin AR scene ekak (GLB oni na)**

1. **Shapes** tab ekata gihin shape ekak (uda: `Tree`, `Rocket`, `Robot`) click karanna. Eka scene ekata add wenawa — drag, resize, colour, animation okkoma karanna puluwan.
2. Thawa shapes click karala ekama marker eke podi "world" ekak hadanna.
3. **Markers** tab ekata gihin card eka select karala **marker image** ekak saha **`.mind` file** ekak upload karanna. File name eka monotama one na — select karala thiyena card ekata attach wenawa.
4. New project eke bucket saha publishable key set karala nam **Publish & share** → **Publish to Supabase & Get QR**. Nathnam ZIP eka download karala `public` folder eka site ekata upload karanna. QR eka scan kalahama AR camera ekata gihin oyage scene eka pennanawa.

**B. Oyageම GLB models ekka**

1. **Objects tab** ekata gihin **Upload GLB models** click karala oyage `.glb` models upload karanna (uda: `stegosaurus.glb`, `velociraptor.glb`).
2. Model ekak click karala select karaganna. **Lesson tab** ekata gihin e model ekata adala **Text, Audio, Video, Image, Link** boxes saha pointer lines wena wenama add karanna.
3. **Markers tab** ekata gihin model eke namama thiyena **marker images** (`stegosaurus.jpg`) saha **`.mind` files** (`stegosaurus.mind`) upload karanna. Same name thiyena files auto match wenawa.
4. New project eke bucket saha publishable key setup karala nam **Publish & share** click karala **Publish to Supabase & Get QR** obanna. Eken aluth **Supabase folder ekak** (`ar-published/published/<aluth-id>/`) hedila okkoma models, markers saha `.mind` file ekathu wenawa. GitHub ekata mokuth upload karanna one na.
5. Optional: **ZIP** button eken download karana file eke `public` folder eka GitHub ekata upload karoth, Supabase nagena welawaka backup ekak widiyata weda karanawa.
6. Eka **Single QR code** eka scan kalahama kelinma **AR camera** ekata gihin okkoma markers walata adala models saha wistara pennanawa. (QR eka oyage website URL ekata point wenawa; models Supabase eken load wenawa.)

## Supabase Storage (auto folder per publish)

Publishing is configured for the new project URL below. The bucket and publishable key must be configured before online uploads work; until then use the ZIP export. No files or visitor accounts were moved from the former project.

| Item           | Value                                                                             |
| -------------- | --------------------------------------------------------------------------------- |
| Project URL    | `https://lscayvxbjtjfaszwcpgh.supabase.co`                                        |
| Bucket         | `ar-published` (must be created, public read, 50 MB per file)                                      |
| Folder pattern | `published/<publication-id>/manifest.json` + `published/<publication-id>/files/*` |
| Index table    | `public.publications` (optional; create separately if needed)                                       |

Policies required for browser publishing (NOT yet verified on the new project):

- **INSERT** for `anon` — only inside `published/…`, so the browser can publish.
- No `UPDATE`/`DELETE` for `anon`, so a visitor can never overwrite or wipe an
  existing publication.
- Public read through `/storage/v1/object/public/…` (needed for the QR viewer).

`manifest.json` inside Supabase carries a `storage` block with the bucket base
URL, so the viewer resolves every `published/…` asset against Storage instead of
the website. Older manifests without that block keep loading from GitHub Pages.

The defaults live in `src/lib/supabase.js` and can be overridden at build time
with `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and `VITE_SUPABASE_BUCKET`,
or at runtime from **Publish & share → Supabase settings** (stored in the
browser). Only the anon/publishable key may be used in the browser; never use a secret or service-role key. The current anonymous INSERT design does not authenticate publishers and is vulnerable to storage abuse. Use a trusted publishing gateway before offering public creator accounts. Old browser storage settings are deliberately ignored after this project switch.

To recreate the bucket on another project:

```sql
insert into storage.buckets (id, name, public, file_size_limit)
values ('ar-published', 'ar-published', true, 52428800)
on conflict (id) do update set public = true;

create policy "Anyone can publish an AR bundle"
on storage.objects for insert to anon, authenticated
with check (bucket_id = 'ar-published' and (storage.foldername(name))[1] = 'published');
```

## Local Development & Build

```bash
npm ci
npm run dev
```

Production build for this repository's GitHub Pages site:

```bash
VITE_BASE_PATH=/WonderLab_WebAR_App/ npm run build
```

On merge to `main`, `.github/workflows/static.yml` installs dependencies, runs the tests, builds the app into `site/`, and deploys **that output** to `https://susanthavfx-art.github.io/WonderLab_WebAR_App/`. The former `WebAR01` repository is a separate site and is not updated by this workflow. Creators must enter the new Supabase project's publishable key again in the studio on this live origin; browser settings saved on the Arena preview do not transfer between origins. Do not put a secret/service-role key in any Vite environment variable.

## QR visitor accounts (setup required)

The visitor flow is implemented, but **disabled by default** so existing public
QRs and local camera previews do not break. The new project’s signup configuration has not been verified. Its signup switch is
project-wide, so do not change it without testing. To enable the flow:

1. Apply `supabase/migrations/202611040001_visitor_profiles.sql` through
   `202611040003_consent_phone_change.sql`, in order, to your chosen Supabase
   project. They were applied on the former project but have **not** been verified on the new one. Profiles are protected by row-level security; each
   signed-in visitor can only read/write their own profile. Opens are insert-only
   for visitors and available to the project owner in the Supabase dashboard.
2. In Supabase Authentication, enable email signups and configure working SMTP,
   rate limits and CAPTCHA/abuse controls as appropriate. **This affects all apps
   using the same project.** Configure both the confirmation/signup and magic
   link email templates to show `{{ .Token }}` as a code (not just a link), and
   test both a new and an existing user. The app uses email OTP, not WhatsApp OTP.
   No external code delivery is provided by this repository.
3. Configure the website's `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` at
   build time if using a different project. Account auth intentionally ignores
   the browser's editable publishing settings. A service-role key must never be
   placed in the client. For GitHub Pages, set repository variable
   `VITE_VISITOR_ACCOUNTS` to `true` and redeploy. For local builds use
   `VITE_VISITOR_ACCOUNTS=true npm run dev` or `npm run build` with the variable.
   Draft camera previews bypass the gate. To preview only the sign-in screen
   before enabling it globally, add `&visitor=1` to a published collection's
   hash URL; login still requires the backend setup above.
4. Test email delivery, account creation, saved profile, withdrawal of consent,
   sign out, RLS and an actual QR on a phone before sharing. Run
   `node --test tests/visitor-auth.test.mjs` for the mocked client flow.

Visitors 18+ provide a name, title, adult age range, relationship and WhatsApp
number; an optional child's age range does not include the child's identity.
WhatsApp marketing is **off by default**, separate from access, and can be
withdrawn under **My details**. Changing a phone number clears consent; save the
number and then opt in again if desired. The number itself is not verified. A
successful logged-in open of a published collection is recorded, but it is not a
reliable count of QR scans (offline, failed logins, and analytics errors are not
recorded; opens can repeat). Admins can inspect `webar_visitor_profiles` and
`webar_visitor_opens` in the Supabase dashboard. Only use current opted-in
profiles (`whatsapp_marketing = true`) for marketing, recheck consent before
sending, and respect opt-out requests. There is **no automated WhatsApp sending**:
a compliant WhatsApp Business provider, approved templates, recipient
verification, opt-out handling, and applicable legal/privacy review are needed
before marketing. Publish your own privacy policy, retention and deletion/contact
process before collecting real customer information.

### Future paid access / PINs

The login screen is **not a paywall**: published manifests and assets are in the
public `ar-published` bucket and can be fetched directly. Do not sell these as
restricted content yet. There is no payment integration, purchase validation,
PIN issuance, WhatsApp delivery or purchase-access enforcement in this version.
For paid flashcards, first move all paid manifests, models and tracking files to
private storage, enforce per-product entitlements server-side for every asset,
and use short-lived authorized URLs or a protected delivery service. A trusted
admin or verified payment webhook must create/revoke entitlements. If using PINs,
issue high-entropy, single-use, expiring codes, store only a hash, rate-limit
redemption, and bind redemption to an authenticated account. Use a configured
transactional delivery provider; never put PINs, service keys or entitlement
checks only in browser code. Existing public copies must be removed or replaced
before access restrictions can provide protection.

## Simple QR form → Google Sheet → AR camera

An alternative to the email account flow above is included for collecting a
visitor's name, job/role and WhatsApp number **without login**. The Google Sheet
[WonderLab AR – Visitor Responses](https://docs.google.com/spreadsheets/d/1Uaqxyh7Y5EjUj-5hjf67N79x0Mw2OraxFjlJ9TY7qvM/edit)
was created in the connected `wonderlab.app@gmail.com` account. Its Responses
header has a submission ID for retry deduplication; keep column G intact.

The sheet connector is available only during this assisted session, not to
visitors' browsers. To save future responses securely without putting Google
credentials in the site, the owner must deploy the included Google Apps Script:

1. Sign in as `wonderlab.app@gmail.com`, open the response sheet, and choose
   **Extensions → Apps Script**. Paste `integrations/google-apps-script/Code.gs`
   into `Code.gs`. Add an HTML file named **Index** and paste
   `integrations/google-apps-script/Index.html` into it. Save the project. The
   sheet ID and current GitHub Pages URL are already in `Code.gs`; change both
   if using a different sheet or site.
2. Choose **Deploy → New deployment → Web app**, execute as **Me**, and allow
   access to **Anyone** so QR visitors need no Google account. Authorize the
   requested Sheets access as the sheet owner. Copy the deployed `/exec` URL.
   The web app must be public for submitting but the **spreadsheet itself should
   remain private**. Never share Google credentials or a service-account key.
3. The GitHub Pages workflow defaults to the `/exec` URL supplied for the
   WonderLab sheet. If you deploy a different script, set the GitHub repository
   variable `VITE_VISITOR_FORM_URL` to its `/exec` URL, then deploy this website.
   For local testing, set the same environment variable when starting/building
   Vite. The form is not active on the live site until the update is deployed.
   When configured,
   this form takes precedence over the optional email account flow. Draft camera
   previews remain unchanged. Each tab asks once per publication, then permits
   refreshes in the same tab. Existing QR links (including the supplied PDF's
   `abfb8ba5-ef91-4134-915c-2b175ddf12af` link) work after deployment; the PDF
   does not need a new QR, provided the website stays at the current URL.
4. Scan a QR on a phone, submit test details and check the response row and AR
   camera. Test connection errors too: the app must not claim success when a
   save fails. Apps Script returns a continuation link only after Sheets reports
   a successful save. If automatic navigation is blocked, tap **Open AR camera**.
   Camera use still requires HTTPS and the visitor's permission.

The form asks an adult to provide their own details, with marketing opt-in
unchecked by default; record “Yes” before using a number for promotions. Provide
an accessible privacy policy, retention/deletion process and a way to withdraw
consent before use, and honor opt-outs. WhatsApp numbers are not verified and
no marketing messages are sent by this integration. A publicly accessible Apps
Script can receive spam or forged submissions; its random submission ID avoids
accidental retries, **not** abuse or fraudulent entries. Monitor quotas and
consider a backend with CAPTCHA/rate limiting before large-scale use. This form
is not a purchase check or protection for public AR assets. Do not use it as a
paywall.

For the script's mocked validation and duplicate-save tests, run
`node --test tests/sheet-visitor.test.mjs`.

### Removed studio options

Event Photobooth, the reference-person height guide, and the transparent WebM / alpha-packed MP4 object upload buttons are no longer available to creators. Existing locally saved scenes and already published collections are **not deleted**. Legacy booth manifests and video objects can still be viewed so existing QR experiences are not intentionally broken. New draft/publish bundles do not carry legacy photobooth settings, even if an old browser workspace still contains them. Lesson-box audio/video uploads and ordinary 3D model uploads remain available.

### Experimental Body AR previews

Open `#page=body-ar` from the Templates page to try **Bloom Garden**, **Starlight Motion**, and **Festival Glow**. These are original WonderLab canvas decorations following pose landmarks, not Kivicube footage or assets. Camera permission is requested only after **Try live effect** is clicked; video is processed locally and not uploaded. Camera tracks stop when leaving the page, stopping manually, or hiding the tab. Use HTTPS, a camera, good light, and one person in the frame; performance and availability vary by device. This is a **live preview only**: Body AR is not part of the image-marker editor, cannot yet be duplicated as a Studio scene or published as a QR experience. The existing marker templates and `.mind` workflow are unchanged.

The pinned Apache-2.0 `@mediapipe/pose` dependency supplies the pose tracker. `npm run dev` and `npm run build` copy the required WASM/model runtime files from `node_modules` into `public/body-ar-runtime/` so the browser loads them from the **same origin**, without a third-party CDN. The copied files are ignored by Git and bundled into the Pages build; run `npm ci` first. This integration has automated tests but still needs real-camera verification on target phones and browsers before production claims.
