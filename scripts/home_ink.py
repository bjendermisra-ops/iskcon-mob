"""Regenerate compact per-page styles. Inline for WebView offline use and News CSP."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
base="""
:root{--nb-paper:#fff9e9;--nb-card:white;--nb-ink:#16131c;--nb-muted:#514856;--nb-line:#17141d;--nb-shadow:#17141d;--nb-soft:#ffefbd;--nb-yellow:#ffe126;--nb-pink:#ff87b8;--nb-mint:#60ecc0;--nb-blue:#91d9ff;--nb-purple:#c5adff}
html:is(.dark,.dark-mode,.dark-theme,[data-theme=dark]),body:is(.dark,.dark-mode,.dark-theme,[data-theme=dark]){--nb-paper:#14131e;--nb-card:#262533;--nb-ink:#fff8ea;--nb-muted:#dfdbe8;--nb-line:#e6dbff;--nb-shadow:#050408;--nb-soft:#403347}
html:root body{background-color:var(--nb-paper)!important;color:var(--nb-ink)}
html:root body :focus-visible{outline:3px solid #286cff;outline-offset:3px}
@media(prefers-reduced-motion:no-preference){html:root body :is(button,a[href]):not(:disabled):active{translate:1px 2px;transition:translate 90ms}}
"""
cards='card coursecard batch info-card status-card temple-card event-card test-reminder-banner hub-card lvl-item legal-section-card stanza-card hall-booking-card calendar-premium-card support-modal-card ad-support-card status-icon-box wall-frame gita-card policy-card info-box content-card contact-card hero-status quiz-card video-card modal-content sheet-live-preview coord slab block faq addr question-card custom-modal-box panel upcoming calendar dialog month-section room gj-live story prayer offence dev welcome-banner high-score-container feature-card'.split()
caps='top-nav top-navbar navbar premium-header app-navbar header-top hdr header top tabbar nav'.split()
actions='go cta primary join join-btn save-btn tap-btn btn-fill btn-sheet-save mapbtn today-btn next-action add gold details-link register-btn start-btn share-btn btn-primary hc-btn lvl-play btn-home'.split()
fields='search-input custom-input date-filter-input lang-select form-select lang-select-mini'.split()
pills='tab filter-chip chip choice-pill lang-btn'.split()
extra={
'guide':('header','row hero','header button,select'),
'calendar':('','','.nav-arrow,.round'),
'news':('header','','input,nav button'),
'global_jap':('','','.num,.go-home-btn'),
'aarti-pustak':('','search hero rhero','.ib,.chips button'),
'vaishnav-geet':('','book row source-link','.toggle'),
'media':('','hero saved-banner','.iconbutton,.outline'),
'stickers':('','hero bub','.ib'),
'courses':('','featured learning details','.secondary'),
'my_sadhana':('','row hero',''),
'japa-room':('','','main a'),
'contact':('','hero','.btn'),
'kids_class':('','signboard phone','.signboard a'),
'katha':('','hero poster','.tools button'),
'daily-reflection':('','','main a'),
}
def styles(name,s):
 css=base
 top,more,controls=extra.get(name,('','',''))
 def used(items):
  return ','.join('.'+x for x in items if re.search(r'(?<![\w-])'+re.escape(x)+r'(?![\w-])',s))
 def group(*xs):return ','.join(filter(bool,xs))
 def rule(sel,body):
  nonlocal css
  if sel:css+='html:root body :is('+sel+'){'+body+'}\n'
 if name in ('guide','calendar','aarti-pustak','news','global_jap','media','vaishnav-geet','stickers'):
  css+='html:root,html:root body{--bg:var(--nb-paper);--paper:var(--nb-paper);--surface:var(--nb-card);--panel:var(--nb-card);--card:var(--nb-card);--ink:var(--nb-ink);--muted:var(--nb-muted);--mut:var(--nb-muted);--soft:var(--nb-soft)}\n'
 border='border:2px solid var(--nb-line)!important;border-radius:16px!important;box-shadow:3px 4px 0 var(--nb-shadow)!important;box-sizing:border-box;'
 face='background:var(--nb-card)!important;color:var(--nb-ink)!important;'
 badge='color:#15131d!important;background:var(--nb-yellow)!important;border:2px solid #16141c!important;border-radius:12px!important;box-shadow:2px 3px 0 #14111a!important;text-shadow:none!important;font-weight:750;'
 rule(group(used(caps),top),'border-bottom:2px solid var(--nb-line)!important;box-shadow:0 2px 0 var(--nb-shadow)!important')
 rule(used(cards+more.split()),border)
 rule(group(used(fields),controls),face+border.replace('16px','12px').replace('3px 4px','2px 2px'))
 rule(used(actions),badge)
 ps=used(pills)
 if ps:
  rule(ps,face+'border:1.5px solid var(--nb-line)!important;border-radius:11px!important;box-shadow:1px 2px 0 var(--nb-shadow)!important')
  rule(':is('+ps+'):is(.on,.active,.selected,[aria-selected=true],[aria-pressed=true])',badge.replace('yellow','pink'))
 rule(used(['search-wrapper','toolbar','stamp-box','qr','thumb-wrapper','pill-group']),'border-radius:14px!important;outline:1.5px solid var(--nb-line);outline-offset:-1px')
 rule(used(['badge-tag','area-badge','meta-badge start-badge','date-badge','lang-badge','role','gchip']),badge.replace('yellow','mint'))
 if name=='news':
  rule('.story:not(:first-child)',face+'padding:12px;margin-bottom:14px')
  rule('.story:first-child,header','background:#282036!important;color:white!important')
  rule('#more',badge)
 if name=='guide':
  rule('.lesson',face+'margin-bottom:12px')
  rule('.lesson em',badge+'padding:2px 9px')
  rule('.lesson:nth-child(3n) em','background:var(--nb-pink)!important')
  rule('.lesson:nth-child(3n+1) em','background:var(--nb-mint)!important')
 if name=='global_jap':
  rule('.room,.info-card',face)
  rule('.room .num',badge.replace('yellow','mint'))
  rule('.room:nth-child(even) .num',badge.replace('yellow','pink'))
  rule('.counter-display','color:var(--nb-ink)!important;-webkit-text-fill-color:currentColor')
 if name=='schedule':
  rule('.header','background:#29213a!important;color:white!important')
  rule('.t-time','color:var(--nb-ink)!important;background:var(--nb-soft);border-radius:6px;padding-inline:4px')
  rule('.btn-bell:not(.scheduled)',badge.replace('yellow','purple'))
 if name=='global_jap':rule('.hero',border)
 if name in ('granth-daan','temple-development','seva-gau','seva-mandir'):
  rule('.slab .ic',badge.replace('yellow','mint'))
  rule('.strip',border)
 if name=='vaishnav-geet':rule('.row .icon',badge.replace('yellow','purple'))
 if name=='calendar':rule('.today-btn',badge.replace('yellow','mint'))
 if name=='aarti-pustak':
  rule('.chips button.on',badge.replace('yellow','pink'))
  rule('.card .ico',badge.replace('yellow','purple'))
 if name in ('daily_darshan','gallery','lec','bhakti_tube'):
  rule('.premium-header,.hdr,.filter-scroll',face)
  rule('.header-title,.htitle,.premium-header i,.hdr .hb','color:var(--nb-ink)!important')
  rule('.pswp-gallery img','border-radius:12px;outline:2px solid var(--nb-line);outline-offset:-2px')
 if name in ('academy-login','admin-courses','content-console','bhakti-video-check','uuss','daily-reflection','japa-room'):
  rule('main,.tile,.c,form',border)
  rule('button[type=submit],main a',badge)
 return css
for path in sorted(root.glob('*.html')):
 if path.stem in ('index','dono'):continue
 s=re.sub(r'<style id="temple-ink">.*?</style>','',path.read_text(),flags=re.S)
 assert '</head>' in s
 path.write_text(s.replace('</head>','<style id="temple-ink">'+styles(path.stem,s)+'</style></head>',1))
