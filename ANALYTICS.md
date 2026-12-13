# GA4 web analytics

This integration uses the existing Standard GA4 property radha-krishna-chandra (558259264), web measurement ID G-RLF5FVXC2Y. It is scoped to https://bjendermisra-ops.github.io/iskcon-mob/ and leaves the native Android stream unchanged.

## Measurement and privacy
- The shared temple-analytics.js script tracks 15 selected public pages with one manual page_view per visible page load (also on back/forward-cache restoration).
- Browser cookies retain a GA identity across navigation. User totals are distinct from page views; per-page users must not be summed to calculate unique visitors.
- Optional analytics are off before consent. Users can change their choice on privacy.html. No ad personalization, Google Signals, account IDs, or raw query strings are intentionally sent. Payment/auth callbacks, admin, personal-practice, games and child-specific pages are excluded.
- Keep Enhanced Measurement off for this stream to avoid automatic duplicate page views and automatic form tracking.
- Separate browsers, WebViews, installations, deleted cookies and native streams can be counted separately. GA4 measures active users in reporting windows, not exact simultaneous online presence. Users who decline analytics, block cookies or block the tag may not appear.

## Verification
1. Open the deployed home page in a fresh browser; decline analytics and verify no requests to Google Analytics are sent.
2. Open Privacy Policy and enable optional analytics. Navigate to Home, Courses, Bhakti Tube and Media. Confirm one page_view per navigation in the web stream and a shared browser client ID. Do not sum page-level users.
3. In Google Analytics, choose property 558259264 and Reports > Realtime / Realtime pages; filter to the web stream when comparing web users with native Android analytics.
4. Disable analytics on the privacy page and confirm no additional collection from the integration.
5. Check login, payments, navigation and accessibility on an actual Android WebView. No APK or Firebase authorization changes are required for the covered remote HTML pages.

The local mock tests exercised consent, sanitization, excluded routes, duplicate initialization, hidden pages and back/forward navigation. Production browser and GA4 event ingestion should be verified separately.
