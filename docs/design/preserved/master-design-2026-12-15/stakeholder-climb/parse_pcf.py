import re,glob,json,sys
els=[]
hdr=re.compile(r'^\s*(\d+\.\d+(?:\.\d+)*)\s+(.+?)\s*(?:\((\d{4,6})\))?\s*$')
for f in sorted(glob.glob('/tmp/pcftxt/*.txt')):
    cur=None
    lines=open(f,encoding='utf-8',errors='ignore').read().split('\n')
    i=0
    while i<len(lines):
        l=lines[i]
        if 'ALL RIGHTS RESERVED' in l or l.strip().startswith('K0125'): i+=1; continue
        m=hdr.match(l)
        if m and len(m.group(2))<160 and m.group(2)[0].isupper():
            name=m.group(2); hid=m.group(3)
            if not hid and i+1<len(lines):
                m2=re.match(r'^\s*(.*?)\s*\((\d{4,6})\)\s*$',lines[i+1])
                if m2: name=(name+' '+m2.group(1)).strip(); hid=m2.group(2); i+=1
            if hid:
                cur={'id':m.group(1),'hid':hid,'name':name,'def':''}; els.append(cur); i+=1; continue
        if cur and l.strip(): cur['def']+=' '+l.strip()
        i+=1
json.dump(els,open('/tmp/sh/els.json','w'),indent=0)
print(len(els))
from collections import Counter
print(Counter(e['id'].split('.')[0] for e in els))
