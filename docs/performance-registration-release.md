# Performance and registration release — 28 December 2026

## Source audit (not a production latency measurement)
- courses.html sorted on arbitrary admin order, putting Level 1 below locked levels. Initial screen spent most space on a large hero and batch policy. Existing public curriculum IndexedDB cache is retained. Registration eligibility and account records must remain live and security rules unchanged.
- pune.html artificially deferred first render by 600 ms, constructed 18 original photo elements across four temple cards, rebuilt cards every input event, accumulated ripple handlers, animated each card and delayed full photo by 50 ms. Four records do not warrant pagination.
- index.html has a 141 KB HTML source plus remote media, several Firebase listeners and timers; review a trace before modifying messages, live state, payments or updates.
- daily_darshan.html and gallery.html already cache public metadata in localStorage but media and loader behavior should be measured; BhaktiTube already lazy-loads thumbnails. Do not cache live video playback or user/account Firebase responses.
- Native WebView serves the website, so Glide does not accelerate HTML img elements. Use WebView HTTP cache plus the scoped public service worker in this release.

## Shipped source changes
- Level 1 first; registration CTA above batch and locked levels. Compact hero, share, course detail/register, compact multilingual form and same mobile/WhatsApp option.
- Preserve Firebase Google sign-in, registration eligibility, atomic write and duplicate checks. Cached catalogue displays instantly only when available; registration stays disabled until live settings/catalogue.
- Pune thumbnails use Blogger's smaller size variant when original is larger than 480 px, falling back to original. Fullscreen retains original. Offscreen carousel slides have deferred src; initial render no intentional delay. Search debounced 100 ms.
- Bounded 24-image Cache Storage for public Blogger directory images, only for Pune clients, and first-party academy cover assets. Pune HTML network first / offline fallback. Failed writes/quota fall back to HTTP; opaque response size is browser-dependent. No auth, registration, payment, live/API requests are cached. Offline is best effort after first successful visit and browser availability.
- Vercel static cache headers; no new paid services. Existing GitHub Pages WebView origin remains unchanged.
- Registration link: https://www.srisriradhakrishnachandra.online/open/content?type=page&id=courses
  The existing official site's middleware recognizes 'courses' and redirects browsers to Play with rk_type=page&rk_id=courses install referrer. Android opens verified links when allowed; the next native build should retain the existing manifest and route/referrer handler.

## Sketchware Pro V7 instructions (next signed build)
MainActivity > onCreate > after WebView setup, before first loadUrl, Add Source Directly:
```java
android.webkit.WebSettings ws = webview1.getSettings();
ws.setDomStorageEnabled(true);
ws.setCacheMode(android.webkit.WebSettings.LOAD_DEFAULT);
ws.setLoadsImagesAutomatically(true);
```
Remove any existing per-navigation clearCache(true) or LOAD_NO_CACHE from normal navigation only. Keep WebView security settings, logout/account cleanup, user-requested cache clearing and trusted host policy. Do not enable universal file access or cache authenticated requests. For native ImageView/RecyclerView photo lists only, if Glide is already installed, use:
```java
com.bumptech.glide.Glide.with(imageview1)
    .load(publicImageUrl)
    .thumbnail(0.25f)
    .diskCacheStrategy(com.bumptech.glide.load.engine.DiskCacheStrategy.AUTOMATIC)
    .into(imageview1);
```
Replace imageview1/publicImageUrl with the actual component and public URL. Do not add this dependency simply for a WebView.

For Android link routing, merge the added exact courses allowlist branch in native/src/TempleUrlPolicy.java into the current SWB router (do not overwrite a newer full router). Existing onNewIntent should call consumeTempleIntent as before. Verify the existing intent filter for the official HTTPS domain and /open/content and signed assetlinks.json. Preserve existing Play install-referrer mapping for rk_id=courses. Registration starts with the visible Level 1 CTA rather than forcing Google sign-in before the user explicitly taps. No language parameter. Installed phone with unsupported link settings may open Play via browser.

## Capacitor
Do not replace the production Sketchware shell on registration day. Later create a separate Capacitor branch using a local bundled web shell instead of a remote-only production server URL. Use a maintained compatible version of @capacitor/core, @capacitor/cli, @capacitor/android and @capacitor/app (matched major), set webDir to the build output and appId to the existing Android package only for a signing-key-preserving migration. Link route events and cold launch using App.addListener('appUrlOpen',...) and App.getLaunchUrl(), validate the same route; preserve native Google auth, ads, payments, notification, install referrer and existing signing. Build in GitHub Actions and sign with authorized secrets, never commit signing keys. No Capacitor migration or APK is built here.
```sh
npm install @capacitor/core @capacitor/android @capacitor/app
npm install -D @capacitor/cli
npx cap init
npx cap add android
# build the web application into the configured webDir
npx cap sync android
cd android && ./gradlew assembleDebug
```
Retain current Firebase rules and origins; audit Google auth and app links before deploying a new shell.

## Verification
Run node --test tests/performance-registration.test.cjs and javac/java tests/TempleUrlPolicyTest.java. Use a signed Android device to verify registration submission, sign-in, WebView storage persistence, App Links from WhatsApp and Play referrer. Test first-visit and repeat-visit network waterfall on a low-end phone; no claimed speed multiplier without measurements.
