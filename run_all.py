import sys,os,re,json
sys.path.insert(0,'/tmp/jsp')
import jsp_related as J

ROOT='/tmp/jsp'
overrides={'artificial-jewellery.html':['find-service.html','services.html','tours.html']}

en_path=os.path.join(ROOT,'approved-content.js')
hi_path=os.path.join(ROOT,'approved-content-hi.js')
en=open(en_path,encoding='utf-8').read()
hi=open(hi_path,encoding='utf-8').read()
en_lines=[]; hi_lines=[]; static_pages=[]; skipped=[]; results={}

def has_block(body): return 'jsp-related-pages' in (body or '')

for p in J.pages:
    body=J.BODIES_EN.get(p) or J.BODIES_HI.get(p) or ''
    if not body:
        fp=os.path.join(ROOT,p)
        body=open(fp,encoding='utf-8',errors='ignore').read() if os.path.exists(fp) else ''
    if has_block(body):
        skipped.append(p); continue
    if p in overrides:
        targets=overrides[p]; cl='override'
    else:
        cl,targets=J.build2(p)
    if not targets:
        skipped.append(p+':no-targets'); continue
    blk=J.block2(targets)
    if p in J.BODIES_EN:
        en_lines.append('window.JSP_APPROVED["%s"]+="%s";'%(p,blk.replace('"','\\"')))
        results[p]='bundle-en'
    elif p in J.BODIES_HI:
        hi_lines.append('window.JSP_APPROVED_HI["%s"]+="%s";'%(p,blk.replace('"','\\"')))
        results[p]='bundle-hi'
    else:
        fp=os.path.join(ROOT,p)
        if not os.path.exists(fp):
            skipped.append(p+':missing'); continue
        t=open(fp,encoding='utf-8').read()
        done=False
        for marker in ['<nav aria-label="Return to home"','</main>']:
            if marker in t:
                t=t.replace(marker,blk+marker,1); done=True; break
        if done:
            open(fp,'w',encoding='utf-8').write(t); results[p]='static'
        else:
            skipped.append(p+':no-marker')

if en_lines:
    en=en.rstrip()+'\n\n/* Related pages block site-wide (15 Dec) */\n'+'\n'.join(en_lines)+'\n'
    open(en_path,'w',encoding='utf-8').write(en)
if hi_lines:
    hi=hi.rstrip()+'\n\n/* Related pages block site-wide (15 Dec) */\n'+'\n'.join(hi_lines)+'\n'
    open(hi_path,'w',encoding='utf-8').write(hi)

# bump speed on all sitemap page html
bumped=0
for p in J.pages:
    fp=os.path.join(ROOT,p)
    if not os.path.exists(fp): continue
    t=open(fp,encoding='utf-8').read()
    new=re.sub(r'(approved-content(?:-hi)?\.js\?speed=)[0-9a-zA-Z\-]+', r'\g<1>20261215-12', t)
    if new!=t:
        open(fp,'w',encoding='utf-8').write(new); bumped+=1

from collections import Counter
print('applied',len(results),Counter(results.values()))
print('skipped',len(skipped),skipped[:8])
print('bumped',bumped)
json.dump(results,open('/tmp/applied.json','w'))
