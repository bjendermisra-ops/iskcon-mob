import com.iskcon.hadapsar.santosh.in.TempleUrlPolicy;
public class TempleUrlPolicyTest {
    private static int checks;
    private static void expect(boolean ok,String message) { checks++; if(!ok)throw new AssertionError(message); }
    public static void main(String[] args) {
        for(String s:new String[]{"index.html","schedule.html?day=1#top","https://bjendermisra-ops.github.io/iskcon-mob","https://bjendermisra-ops.github.io/iskcon-mob/","https://bjendermisra-ops.github.io/iskcon-mob/dev.html"})
            expect(TempleUrlPolicy.isInternal(s),"Internal: "+s);
        for(String s:new String[]{"https://youtube.com/watch?v=abc","https://youtu.be/abc","https://instagram.com/a","https://play.google.com/store/apps/details?id=com.iskcon.hadapsar.santosh.in","https://bjendermisra-ops.github.io/other/","https://bjendermisra-ops.github.io/iskcon-mob-evil/","https://bjendermisra-ops.github.io.evil.test/iskcon-mob/","https://bjendermisra-ops.github.io:444/iskcon-mob/","https://bjendermisra-ops.github.io/iskcon-mob/%2e%2e/other/","../other/","//evil.test/iskcon-mob/"})
            expect(!TempleUrlPolicy.isInternal(s),"External: "+s);
        for(String s:new String[]{"javascript:alert(1)","file:///secret","data:text/html,foo","https://user:password@example.com","https://example.com\\@evil.test/","https://example.com/\nfoo"})
            expect(TempleUrlPolicy.resolve(s)==null,"Reject: "+s);
        expect(TempleUrlPolicy.resolve("schedule.html?day=1#top").equals(TempleUrlPolicy.HOME+"schedule.html?day=1#top"),"Preserve query/fragment");
        expect(TempleUrlPolicy.resolve("https://www.srisriradhakrishnachandra.online/live/watch?event=abc-123&lang=mr").equals(TempleUrlPolicy.HOME+"darshan.html?event=abc-123"),"Live event deep link");
        expect(TempleUrlPolicy.isInternal("https://www.srisriradhakrishnachandra.online/live/watch?lang=en"),"Live landing is internal");
        for(String s:new String[]{"https://www.srisriradhakrishnachandra.online/live/watch?event=abc&event=def","https://www.srisriradhakrishnachandra.online/live/watch?event=%2F","https://www.srisriradhakrishnachandra.online/live/watch?lang=fr","https://www.srisriradhakrishnachandra.online/live/watch?redirect=https://evil.test"})
            expect(TempleUrlPolicy.resolve(s)==null,"Reject live route: "+s);
        expect(TempleUrlPolicy.resolve("https://www.srisriradhakrishnachandra.online/bhakti/watch?v=abcdefghijk&event=katha-1").equals(TempleUrlPolicy.HOME+"darshan.html?event=katha-1"),"Existing watch route to live event");
        expect(TempleUrlPolicy.resolve("https://www.srisriradhakrishnachandra.online/bhakti/watch?v=abcdefghijk&event=katha-1&event=katha-2")==null,"Reject duplicate live event");
        expect((TempleUrlPolicy.HOME+"katha.html").equals(TempleUrlPolicy.resolve("https://www.srisriradhakrishnachandra.online/open/content?type=page&id=katha")),"Katha invitation");
        expect(!TempleUrlPolicy.isInternal("https://www.srisriradhakrishnachandra.online/open/content?type=page&id=katha&id=other"),"Duplicate Katha ID");
        expect(TempleUrlPolicy.resolve("https://www.srisriradhakrishnachandra.online/open/content?type=page&id=courses").equals(TempleUrlPolicy.HOME+"courses.html"),"Course registration App Link");
        expect(TempleUrlPolicy.isInternal("https://srisriradhakrishnachandra.online/open/content?id=courses&type=page"),"Course registration reversed parameters");
        expect(!TempleUrlPolicy.isInternal("https://www.srisriradhakrishnachandra.online/open/content?type=page&id=courses&id=another"),"Reject duplicate course ID");
        expect(!TempleUrlPolicy.isInternal("https://www.srisriradhakrishnachandra.online/open/content?type=page&id=courses&redirect=https://evil.test"),"Reject arbitrary redirect");
        expect(!TempleUrlPolicy.isInternal("https://www.srisriradhakrishnachandra.online.evil.test/open/content?type=page&id=courses"),"Reject impersonating domain");
        System.out.println(checks+" Java URL policy assertions passed");
    }
}
