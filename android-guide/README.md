# Sketchware Pro V7 · Hindi read-aloud

The website uses the browser's Hindi speech service. For Android WebViews without Web Speech, include TempleReader.java in the app Java source under org/temple/guide. Requires API 21+ and Java 8. Keep the JavaScript interface methods when minifying. Use only on a trusted, first-party WebView. Block third-party frames and send external navigation to a separate browser.

1. Declare a field in the Activity with the WebView.
   ```java
   private org.temple.guide.TempleReader guideReader;
   ```
2. In onCreate / initializeLogic before the first loadUrl block add source directly.
   ```java
   guideReader = new org.temple.guide.TempleReader(webview1);
   ```
3. Add `if (guideReader != null) guideReader.pause();` in onPause and `if (guideReader != null) guideReader.destroy();` in onDestroy before releasing webview1.
4. Merge this queries entry under manifest outside application for Android 11 and later.
   ```xml
   <queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries>
   ```
5. Build a debug APK and test on a device with Hindi voice data installed. Load https://iskcon-mob.vercel.app/guide.html#day-3 and tap Listen, then Stop. Play through the demo and verify one Pancha-tattva prayer, two complete maha-mantras and no speech after leaving. Test unavailable Hindi data and backgrounding. Voice gender depends on installed voice metadata. Only the production guide URL is allowed.

Revert the bridge installation and rebuild to roll back native changes. Website tests run with `node tests/guide.cjs` and mock device speech, audio and canvas.
