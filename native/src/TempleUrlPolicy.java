package com.iskcon.hadapsar.santosh.in;

/** Pure-Java link policy, shared by notification taps and WebView navigation. */
public final class TempleUrlPolicy {
    public static final String HOME = "https://bjendermisra-ops.github.io/iskcon-mob/";
    private TempleUrlPolicy() {}
    public static String resolve(String input) {
        if (input == null || input.trim().isEmpty()) return HOME;
        String value = input.trim();
        if (value.length() > 8192 || value.indexOf('\\') >= 0) return null;
        for (int i=0;i<value.length();i++) if (Character.isISOControl(value.charAt(i))) return null;
        try {
            java.net.URI uri = new java.net.URI(HOME).resolve(value).normalize();
            String scheme = uri.getScheme();
            if (scheme == null || uri.getUserInfo() != null) return null;
            scheme = scheme.toLowerCase(java.util.Locale.ROOT);
            if (!(scheme.equals("https") || scheme.equals("http") || scheme.equals("tel") ||
                  scheme.equals("mailto") || scheme.equals("geo") || scheme.equals("market") ||
                  scheme.equals("intent") || scheme.equals("upi") || scheme.equals("whatsapp") ||
                  scheme.equals("phonepe") || scheme.equals("paytmmp") || scheme.equals("paytm") ||
                  scheme.equals("gpay") || scheme.equals("tez") || scheme.equals("bhim"))) return null;
            if ((scheme.equals("http") || scheme.equals("https")) && uri.getHost() == null) return null;
            if ("https".equals(scheme) && ("www.srisriradhakrishnachandra.online".equalsIgnoreCase(uri.getHost()) ||
                "srisriradhakrishnachandra.online".equalsIgnoreCase(uri.getHost())) &&
                (uri.getPort() == -1 || uri.getPort() == 443) && "/live/watch".equals(uri.getRawPath())) {
                if (uri.getRawFragment() != null) return null;
                String event = null, lang = null, q = uri.getRawQuery();
                if (q != null && !q.isEmpty()) for (String part : q.split("&", -1)) {
                    String[] kv = part.split("=", 2);
                    if (kv.length != 2) return null;
                    if ("event".equals(kv[0]) && event == null && kv[1].matches("[A-Za-z0-9_-]{1,64}")) event = kv[1];
                    else if ("lang".equals(kv[0]) && lang == null && kv[1].matches("en|hi|mr")) lang = kv[1];
                    else return null;
                }
                return HOME + "darshan.html" + (event == null ? "" : "?event=" + event);
            }
            // Registration uses the existing verified public content App Link.
            // No user IDs or arbitrary navigation targets are accepted.
            if ("https".equals(scheme) && ("www.srisriradhakrishnachandra.online".equalsIgnoreCase(uri.getHost()) ||
                "srisriradhakrishnachandra.online".equalsIgnoreCase(uri.getHost())) &&
                (uri.getPort() == -1 || uri.getPort() == 443) && "/open/content".equals(uri.getRawPath())) {
                String q = uri.getRawQuery();
                if ("type=page&id=katha".equals(q) || "id=katha&type=page".equals(q)) {
                    return uri.getRawFragment() == null ? HOME + "katha.html" : null;
                }
                if ("type=page&id=courses".equals(q) || "id=courses&type=page".equals(q)) {
                    if (uri.getRawFragment() != null) return null;
                    return HOME + "courses.html";
                }
            }
            // Existing Android watch App Link + an explicitly validated live event.
            if ("https".equals(scheme) && ("www.srisriradhakrishnachandra.online".equalsIgnoreCase(uri.getHost()) ||
                "srisriradhakrishnachandra.online".equalsIgnoreCase(uri.getHost())) &&
                (uri.getPort() == -1 || uri.getPort() == 443) && "/bhakti/watch".equals(uri.getRawPath()) &&
                uri.getRawQuery() != null && java.util.Arrays.stream(uri.getRawQuery().split("&",-1)).anyMatch(s -> s.startsWith("event="))) {
                if (uri.getRawFragment() != null) return null;
                String event = null, video = null, time = null;
                for (String part : uri.getRawQuery().split("&",-1)) {
                    String[] kv = part.split("=",2);
                    if (kv.length != 2) return null;
                    if ("event".equals(kv[0]) && event == null && kv[1].matches("[A-Za-z0-9_-]{1,64}")) event = kv[1];
                    else if ("v".equals(kv[0]) && video == null && kv[1].matches("[A-Za-z0-9_-]{11}")) video = kv[1];
                    else if ("t".equals(kv[0]) && time == null && kv[1].matches("[0-9]{1,5}")) time = kv[1];
                    else return null;
                }
                if (event == null || video == null) return null;
                return HOME + "darshan.html" + ("legacy".equals(event) ? "" : "?event=" + event);
            }
            return uri.toASCIIString();
        } catch (Exception ignored) { return null; }
    }
    public static boolean isInternal(String input) {
        String value = resolve(input);
        if (value == null) return false;
        try {
            java.net.URI u = new java.net.URI(value);
            if (!"https".equalsIgnoreCase(u.getScheme()) ||
                !"bjendermisra-ops.github.io".equalsIgnoreCase(u.getHost()) ||
                (u.getPort() != -1 && u.getPort() != 443) || u.getUserInfo() != null) return false;
            String p = u.getPath();
            // Reject encoded traversal, backslashes and ambiguous double encoding.
            if (p == null || p.indexOf('\\') >= 0 || p.indexOf('%') >= 0) return false;
            for (String part : p.split("/")) if (part.equals("..") || part.equals(".")) return false;
            return p.equals("/iskcon-mob") || p.startsWith("/iskcon-mob/");
        } catch (Exception ignored) { return false; }
    }
}
