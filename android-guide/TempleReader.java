package org.temple.guide;

import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.Locale;

/** Install on the UI thread before loading the guide, on a trusted app WebView only. */
public final class TempleReader {
    private final WebView web;
    private final TextToSpeech engine;
    private boolean closed, ready, initialized;
    private int current;
    private Runnable pending;
    private final Locale hindi = new Locale("hi", "IN");

    public TempleReader(WebView view) {
        web = view;
        engine = new TextToSpeech(view.getContext().getApplicationContext(),
            status -> web.post(() -> initialize(status)));
        web.addJavascriptInterface(this, "TempleReader");
    }

    private boolean trusted() {
        String url = web.getUrl();
        return !closed && url != null &&
            url.split("[?#]", 2)[0].equals("https://iskcon-mob.vercel.app/guide.html");
    }

    private void initialize(int status) {
        if (closed) return;
        initialized = true;
        if (status == TextToSpeech.SUCCESS && engine.setLanguage(hindi) >= 0) {
            engine.setSpeechRate(0.82f);
            engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                public void onStart(String id) {}
                public void onDone(String id) { finish(id, true); }
                public void onError(String id) { finish(id, false); }
            });
            ready = true;
        }
        if (pending != null) pending.run();
        pending = null;
    }

    private void finish(String id, boolean ok) {
        web.post(() -> {
            if (!trusted() || !String.valueOf(current).equals(id)) return;
            web.evaluateJavascript("window.templeReadDone && window.templeReadDone("
                + current + "," + ok + ")", null);
        });
    }

    @JavascriptInterface public void read(String line, int token, boolean female) {
        web.post(() -> {
            if (!trusted() || !web.isShown() || token <= 0 || line == null ||
                line.length() > 160 || !line.matches("[\\u0900-\\u097F ]+")) return;
            current = token;
            Runnable speak = () -> {
                if (!trusted() || token != current) return;
                String id = String.valueOf(token);
                if (!ready) { finish(id, false); return; }
                engine.setLanguage(hindi);
                java.util.Set<Voice> voices = engine.getVoices();
                if (voices != null) for (Voice voice : voices) {
                    if (voice.isNetworkConnectionRequired() ||
                        !"hi".equals(voice.getLocale().getLanguage())) continue;
                    String name = voice.getName().toLowerCase(Locale.ROOT);
                    if (name.matches(".*\\b" + (female ? "female" : "male") + "\\b.*")) {
                        engine.setVoice(voice);
                        break;
                    }
                }
                if (engine.speak(line, TextToSpeech.QUEUE_FLUSH, null, id)
                    == TextToSpeech.ERROR) finish(id, false);
            };
            if (initialized) speak.run(); else pending = speak;
        });
    }

    @JavascriptInterface public void stop() { web.post(this::pause); }
    public void pause() {
        current = 0;
        pending = null;
        if (!closed) engine.stop();
    }
    public void destroy() {
        pause();
        closed = true;
        web.removeJavascriptInterface("TempleReader");
        engine.shutdown();
    }
}
