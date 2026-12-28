# App experience audit — 2026-12-28

Scope: source-level review of all 50 root HTML documents in iskcon-mob; donation checkout is hosted separately on the temple website. This is not a mobile-device benchmark or an audited payment transaction.

## Changes in this release
- Home: dedicated, localized Gita registration card and action, Level 1 entry; compact temple links and credits instead of a copyright/year footer; sticker feature remains accessible without a timed modal.
- Shared native UX: mobile/WebView long-press context menu and ordinary content selection suppressed; editable controls, explicit copy/share, media and pinch gestures retained. This is not DRM or a security boundary.
- Existing shared runtime loads the native UX helper; standalone user screens load it directly. Administrative/test pages and redirect-only donation entry are intentionally untouched.
- Donation website: general seva prominently available; amount presets only select, checkout requires an explicit Pay action. Category selections direct visitors to the form. Existing Razorpay/server validation, receipt and payment status flow remain intact.
- Daily darshan and gallery: show cards progressively; prioritize first visible images, lazy load remaining images and avoid re-rendering identical live snapshots. Public update manifest reused for 30 seconds between navigations; explicit connection recovery bypasses cache.
- Prior release already included course ordering, share routing, public temple image lazy loading/caching.

## Source review
- Ocx.html: 113 KB (source estimate), shared runtime, 6 static/dynamic image-markup references, 4 fetch/listener references, 1 interval references.
- aarti-pustak.html: 75 KB (source estimate), standalone, 1 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- about.html: 296 KB (source estimate), shared runtime, 2 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- academy-login.html: 4 KB (source estimate), standalone, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- admin-courses.html: 13 KB (source estimate), standalone, 0 static/dynamic image-markup references, 2 fetch/listener references, 0 interval references.
- bhakti-video-check.html: 6 KB (source estimate), standalone, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- bhakti_tube.html: 113 KB (source estimate), shared runtime, 3 static/dynamic image-markup references, 1 fetch/listener references, 2 interval references.
- calendar.html: 41 KB (source estimate), standalone, 1 static/dynamic image-markup references, 0 fetch/listener references, 1 interval references.
- contact-us.html: 71 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- contact.html: 21 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- content-console.html: 4 KB (source estimate), standalone, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- courses.html: 33 KB (source estimate), shared runtime, 2 static/dynamic image-markup references, 8 fetch/listener references, 0 interval references.
- daily-reflection.html: 2 KB (source estimate), standalone, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- daily_darshan.html: 32 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- darshan.html: 76 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 6 fetch/listener references, 1 interval references.
- dev.html: 19 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- developer.html: 19 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- dono.html: 0 KB (source estimate), standalone, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- e_mokshada.html: 59 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- e_papanku.html: 52 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- e_rama.html: 61 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- e_utpanna.html: 61 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- e_utthana.html: 56 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- gallery.html: 21 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- game.html: 15 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- global_jap.html: 73 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 1 fetch/listener references, 3 interval references.
- granth-daan.html: 40 KB (source estimate), shared runtime, 7 static/dynamic image-markup references, 2 fetch/listener references, 0 interval references.
- index.html: 156 KB (source estimate), shared runtime, 10 static/dynamic image-markup references, 5 fetch/listener references, 4 interval references.
- katha.html: 16 KB (source estimate), standalone, 2 static/dynamic image-markup references, 0 fetch/listener references, 1 interval references.
- kids_class.html: 69 KB (source estimate), shared runtime, 2 static/dynamic image-markup references, 0 fetch/listener references, 2 interval references.
- lec.html: 33 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 1 fetch/listener references, 1 interval references.
- mantras.html: 31 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- media.html: 70 KB (source estimate), standalone, 5 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.
- my_sadhana.html: 2 KB (source estimate), standalone, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- nar.html: 17 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- privacy-policy.html: 67 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- privacy.html: 162 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- pune.html: 80 KB (source estimate), shared runtime, 2 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- quiz.html: 15 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- quizhome.html: 47 KB (source estimate), shared runtime, 6 static/dynamic image-markup references, 2 fetch/listener references, 4 interval references.
- schedule.html: 62 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 1 fetch/listener references, 1 interval references.
- seva-gau.html: 37 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 2 fetch/listener references, 0 interval references.
- seva-mandir.html: 40 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 2 fetch/listener references, 0 interval references.
- stickers.html: 28 KB (source estimate), standalone, 1 static/dynamic image-markup references, 1 fetch/listener references, 1 interval references.
- temple-development.html: 38 KB (source estimate), shared runtime, 6 static/dynamic image-markup references, 2 fetch/listener references, 0 interval references.
- terms.html: 20 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- tmp_vids.html: 16 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- tul.html: 22 KB (source estimate), shared runtime, 0 static/dynamic image-markup references, 0 fetch/listener references, 0 interval references.
- uuss.html: 47 KB (source estimate), shared runtime, 1 static/dynamic image-markup references, 5 fetch/listener references, 0 interval references.
- vaishnav-geet.html: 21 KB (source estimate), standalone, 0 static/dynamic image-markup references, 1 fetch/listener references, 0 interval references.

## Remaining verification and priorities
- Measure cold/warm startup, scrolling and network usage on a real budget Android device; verify all navigation, dark mode, external media and offline scenarios.
- Large legal/about HTML and multiple remote stylesheet dependencies remain candidates for safe asset extraction. Do not alter legal copy merely to reduce bytes.
- Public darshan/gallery images: verify responsive dimensions, thumbnail/source availability and actual cache headers before applying aggressive caching. Do not cache registrations, donor details, payment or authenticated responses.
- Actual native Sketchware .SWB source and signed APK not modified here; web assets update on the hosted WebView. If native overrides are present, test long press, text editing, and App Links on installed APK.
- No new paid service; no real donation submitted. A successful controlled payment and reconciliation test is required before claiming end-to-end payment validation. No universal performance or uptime guarantees.
