#!/usr/bin/env python3
"""Builds the stories seed (SQL) from a local EPUB export. The text is NOT committed to the repo.
usage: build-stories.py <epub-dir> <out.sql>"""
import json,re,sys,html,os
d,outp=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
defs=json.load(open(os.path.join(here,'stories-def.json'),encoding='utf8'))
tr=str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')
items=[]
for i in range(4,10):
    s=open(f'{d}/ch00{i}.xhtml',encoding='utf8').read()
    for m in re.finditer(r'<(h[1-6]|p)[^>]*>(.*?)</\1>',s[s.find('<body>'):],re.S):
        t=html.unescape(re.sub(r'<[^>]+>','',m.group(2))).strip()
        if t: items.append((m.group(1),t))
pat=re.compile(r'^\[سورة (.+?) \(([\d٠-٩]+)\) ?: ?(?:الآيات|آية|الآية) ?([\d٠-٩]+)(?: (?:الى|إلى) ([\d٠-٩]+))?\]$')
secs=[]
for k,(t,x) in enumerate(items):
    if t=='p':
        m=pat.match(x)
        if m: secs.append(dict(k=k,s=int(m.group(2).translate(tr)),a=int(m.group(3).translate(tr)),b=int((m.group(4) or m.group(3)).translate(tr))))
for i,sc in enumerate(secs): sc['end']=secs[i+1]['k'] if i+1<len(secs) else len(items)
def q(s): return "'"+s.replace("'","''")+"'"
sql=["DELETE FROM story_text;","DELETE FROM stories;"]
rep=[]
for n,st in enumerate(defs):
    chosen=[]
    for s,a,b in st['ranges']:
        for sc in secs:
            if sc['s']==s and sc['b']>=a and sc['a']<=b and sc not in chosen: chosen.append(sc)
    chosen.sort(key=lambda c:c['k'])
    seq=0; chars=0; refs=[]
    for sc in chosen:
        refs.append(f"{sc['s']}:{sc['a']}-{sc['b']}")
        seg=[x for t,x in items[sc['k']+1:sc['end']] if t=='p']
        i=0
        while i<len(seg):
            x=seg[i]
            if x.startswith('__________'):          # page footnotes (editor/publisher notes) are left out
                i+=1
                while i<len(seg) and re.match(r'^\([\d٠-٩]+\)',seg[i]):
                    i+=1
                    if i<len(seg) and ('دار الشروق' in seg[i] and len(seg[i])<160 and not seg[i].startswith('«') and not re.match(r'^\([\d٠-٩]+\)',seg[i]) and 'دار الشروق' in seg[i-1]+seg[i] and not any(c in seg[i-1] for c in ['\u2026']) and False): i+=1
                continue
            diac=len(re.findall(r'[\u064B-\u0652]',x))
            kind='ayah' if diac>=12 and re.search(r'\([\d٠-٩]+\)',x) and not x.startswith('«') else 'text'
            x=re.sub(r'\s*\((?:[\d٠-٩]+)\)(?=\s|$|[\.،:])','',x) if kind=='text' else x
            sql.append(f"INSERT INTO story_text(story_id,seq,kind,body) VALUES({q(st['id'])},{seq},{q(kind)},{q(x)});")
            seq+=1; chars+=len(x); i+=1
    sql.insert(2+n,f"INSERT INTO stories(id,ord,title,sub,icon,refs,paragraphs,chars) VALUES({q(st['id'])},{n},{q(st['title'])},{q(st['sub'])},{q(st['icon'])},{q(' | '.join(refs))},{seq},{chars});")
    rep.append((st['id'],refs,seq,chars))
open(outp,'w',encoding='utf8').write('\n'.join(sql)+'\n')
for r in rep: print(*r)
print('total chars',sum(r[3] for r in rep))
