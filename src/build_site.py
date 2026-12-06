import re, json
P='parts/'
rd=lambda f:open(P+f).read()
src=open('logo_source.html').read()
mark=[x for x in re.finditer(r'<svg[^>]*>.*?</svg>',src,re.S) if '#1F5744' in x.group(0) and '#B8975A' in x.group(0)][0].group(0)
# logo colours follow the theme
mark=re.sub(r'(fill|stroke)="#1F5744"',r'style="\1:var(--mk-a)"',mark)
mark=re.sub(r'(fill|stroke)="#B8975A"',r'style="\1:var(--mk-b)"',mark)

tpl=open('template.html').read()   # original single dashboard, kept only for its <head> fonts
head=tpl[:tpl.index('<style>')]
NOFLASH='<script>(function(){try{var p=JSON.parse(localStorage.getItem("samvit_prefs")||"{}"),m=p.theme,d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){}})()</script>\n'
head=head+NOFLASH
base=rd('base.css')+rd('extra.css')+rd('theme.css')
common=rd('common.js')
room=rd('room.js')

THEMES={
 'student':'--green:#1F5744;--green-soft:rgba(31,87,68,.1);--green-line:rgba(31,87,68,.14)',
 'faculty':'--green:#2C3E5C;--green-soft:rgba(44,62,92,.1);--green-line:rgba(44,62,92,.16)',
}
DARK={
 'student':'',
 'faculty':'--green:#8FB0E6;--green-soft:rgba(143,176,230,.14);--green-line:rgba(143,176,230,.22);--green-hover:#A9C4F0',
}
LABELS={'student':'Student','faculty':'Faculty'}

def build(role):
    label=LABELS[role]
    h=head.replace('<title>Samvit | Dashboard</title>','<title>Samvit | %s dashboard</title>'%label).replace('<html lang="en">','<html lang="en" data-role="%s">'%role)
    cls='  <main id="classroom" hidden></main>\n' if role in ('student','faculty') else ''
    sk='  <main id="skillspage" hidden>'+rd('student_skills.html')+'</main>\n' if role=='student' else ''
    bd='  <main id="boardpage" hidden>'+rd('student_board.html')+'</main>\n' if role=='student' else ''
    rm='<script>\n'+room+'\n</script>\n' if role in ('student','faculty') else ''
    body=('<style>'+base+'\n:root{'+THEMES[role]+'}\n:root[data-theme="dark"]{'+DARK[role]+'}</style>\n</head>\n<body>\n<div class="app">\n'
      '  <aside class="side" id="side">\n'
      '    <div class="brand">'+mark+'<span>Samvit</span><span class="rtag">'+label+'</span></div>\n'
      '    <button class="menu" id="menu" aria-expanded="false" aria-controls="nav">Menu</button>\n'
      '    <nav class="nav" id="nav" aria-label="Dashboard"></nav>\n'
      '    <div class="me"><div class="avatar" id="av">'+label[0]+'</div><div><b id="who">'+label+'</b><span id="sub"></span></div><button type="button" class="out" id="out">Sign out</button></div>\n'
      '  </aside>\n'
      '  <main id="home">'+rd(role+'.html')+'</main>\n'
      '  <main id="settings" hidden></main>\n'
      +cls+sk+bd+
      '</div>\n<div class="toast" id="toast" role="status" aria-live="polite"></div>\n'
      '<script>\n'+common+'\n</script>\n'+rm+'<script>\n'+rd(role+'.js')+'\n</script>\n</body>\n</html>\n')
    return h+body

docs={r:build(r) for r in LABELS}
for r,d in docs.items():
    open('dash_%s.html'%r,'w').write(d)
open('index.html','w').write(docs['student'])  # standalone copy for quick testing

sym=mark.replace('<svg viewBox="0 0 100 100" aria-hidden="true">','<symbol id="mk" viewBox="0 0 100 100">',1)
sym=sym[:sym.rfind('</svg>')]+'</symbol>'
symbol='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+sym+'</svg>'
site=open('site_template.html').read().replace('__SYMBOL__',symbol).replace('__THEMECSS__',rd('theme.css'))
site=site.replace('__DASH__',json.dumps(docs).replace('</','<\\/'))
open('site.html','w').write(site)
print({r:len(d) for r,d in docs.items()},len(site))
