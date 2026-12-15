import re,os

ROOT='/tmp/jsp'
pages=[p.strip() for p in open('/tmp/pages.txt') if p.strip()]

def slug(p): return p[:-5] if p.endswith('.html') else p

def cluster(s):
    if s.startswith('services-municipal'): return 'municipal'
    if 'certificate' in s: return 'certificates'
    if any(k in s for k in ['admission','entrance-exam','shoolini','ignou']): return 'admissions'
    if s.startswith(('tours-','online-flight','online-train','train-flight','services-flight','services-train','services-bus','services-hotel','services-travel')): return 'travel'
    if any(k in s for k in ['recruitment','vacancy','-jobs','upsc-','hppsc-','jal-shakti','admit-card','syllabus']): return 'govtjobs'
    if 'calculator' in s or s.startswith('maths-formulas'): return 'calculators'
    if s.startswith('blog-'): return 'blog'
    if s.startswith('services'): return 'services'
    return 'site'

def label(s):
    t=re.sub(r'-hi$','',s)
    t=t.replace('services-','').replace('blog-','').replace('tours-','')
    words=[w for w in re.split(r'-',t) if w]
    up={'hp','hppsc','upsc','sbi','ignou','mba','mca','bba','bca','bcom','rrb','tet','jbt','it'}
    out=' '.join(w.upper() if w in up else w.capitalize() for w in words)
    return out or s

def body_of(p):
    b=BODIES_EN.get(p) or BODIES_HI.get(p) or ''
    if not b:
        fp=os.path.join(ROOT,p)
        b=open(fp,encoding='utf-8',errors='ignore').read() if os.path.exists(fp) else ''
    return b

def existing(p):
    return {h.replace('https://jansevapoint.shop','') for h in re.findall(r'href=["\']([^"\']+)["\']',body_of(p))}

def build(p,n=3):
    s=slug(p); c=cluster(s)
    pool=sorted([q for q in pages if q!=p and cluster(slug(q))==c])
    have=existing(p)
    if pool:
        k=sum(ord(ch) for ch in s)%len(pool); pool=pool[k:]+pool[:k]
    chosen=[]
    for q in pool:
        if '/'+q in have: continue
        chosen.append(q)
        if len(chosen)>=n: break
    return c,chosen

def block(chosen):
    lis=''.join('<li><a href="/%s">%s</a></li>'%(q,label(slug(q))) for q in chosen)
    return '<section class="panel jsp-related-pages"><h2>Related pages</h2><ul>%s</ul></section>'%lis

import json
d=json.load(open('/tmp/bodies.json'))
BODIES_EN=d['en']; BODIES_HI=d['hi']

BASE_LABEL=label
def label2(s):
    l=BASE_LABEL(s)
    if s.endswith('-hi'): l=l+' (Hindi)'
    if s=='services-municipal': l='Municipal Services'
    return l

def build2(p,n=3):
    s=slug(p); c=cluster(s); hi=s.endswith('-hi')
    pool=sorted([q for q in pages if q!=p and cluster(slug(q))==c])
    same=[q for q in pool if slug(q).endswith('-hi')==hi]
    other=[q for q in pool if q not in same]
    have=existing(p)
    if same:
        k=sum(ord(ch) for ch in s)%len(same); same=same[k:]+same[:k]
    if other:
        k=sum(ord(ch) for ch in s)%len(other); other=other[k:]+other[:k]
    chosen=[]
    for q in same+other:
        if '/'+q in have: continue
        chosen.append(q)
        if len(chosen)>=n: break
    return c,chosen

def block2(chosen):
    lis=''.join('<li><a href="/%s">%s</a></li>'%(q,label2(slug(q))) for q in chosen)
    return '<section class="panel jsp-related-pages"><h2>Related pages</h2><ul>%s</ul></section>'%lis

def apply_pages(targets):
    """Add the related block to each target page; returns list of (page, mode, links)."""
    import re
    en=open(os.path.join(ROOT,'approved-content.js'),encoding='utf-8').read()
    hi=open(os.path.join(ROOT,'approved-content-hi.js'),encoding='utf-8').read()
    en_lines=[]; hi_lines=[]; static=[]; out=[]
    for p in targets:
        c,ch=build2(p)
        if not ch: out.append((p,'no-links',[])); continue
        blk=block2(ch)
        if p in BODIES_EN:
            en_lines.append('window.JSP_APPROVED["%s"]+="%s";'%(p,blk.replace('"','\\"')))
            out.append((p,'bundle-en',ch))
        elif p in BODIES_HI:
            hi_lines.append('window.JSP_APPROVED_HI["%s"]+="%s";'%(p,blk.replace('"','\\"')))
            out.append((p,'bundle-hi',ch))
        else:
            fp=os.path.join(ROOT,p)
            t=open(fp,encoding='utf-8').read()
            if 'jsp-related-pages' in t:
                out.append((p,'already',ch)); continue
            for marker in ['<nav aria-label="Return to home"','</main>']:
                if marker in t:
                    t=t.replace(marker,blk+marker,1); break
            open(fp,'w',encoding='utf-8').write(t)
            static.append(p)
            out.append((p,'static',ch))
    if en_lines:
        en=en.rstrip()+'\n\n/* Related pages block (15 Dec) */\n'+'\n'.join(en_lines)+'\n'
        open(os.path.join(ROOT,'approved-content.js'),'w',encoding='utf-8').write(en)
    if hi_lines:
        hi=hi.rstrip()+'\n\n/* Related pages block (15 Dec) */\n'+'\n'.join(hi_lines)+'\n'
        open(os.path.join(ROOT,'approved-content-hi.js'),'w',encoding='utf-8').write(hi)
    # bump speed version on every target page html
    for p in targets:
        fp=os.path.join(ROOT,p)
        if not os.path.exists(fp): continue
        t=open(fp,encoding='utf-8').read()
        newt=re.sub(r'(approved-content(?:-hi)?\.js\?speed=)[0-9a-zA-Z\-]+', r'\g<1>20261215-11', t)
        if newt!=t: open(fp,'w',encoding='utf-8').write(newt)
    return out
