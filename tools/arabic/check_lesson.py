# usage: python3 -I check.py <lesson-id> [...]
import json,sys,os,re
p=os.path.dirname(os.path.abspath(__file__)); AR=re.compile('[\u0621-\u064a]'); DI=re.compile('[\u064b-\u0652\u0670]')
vk=lambda s:re.sub('[\u0652\u0640\u0670]','',s).replace('ٱ','ا')
heads={}
for w in re.findall(r'\["([\u0621-\u0671]+)",',open(p+'/../../js/arabic/words.js',encoding='utf8').read()): heads[vk(w)]=w
bare=lambda s:DI.sub('',s)
TAG=re.compile(r'</?(b|i|br|ul|ol|li)>')
def tri(x,where,E):
    if not(isinstance(x,list) and len(x)==3 and all(isinstance(s,str) and s.strip() for s in x)): E.append(where+': needs [en, ru, uz]'); return
    lat=[TAG.sub('',s) for s in x]
    if len(re.findall('[а-яёА-Я]',x[0]))>len(x[0])/20: E.append(where+': Cyrillic in en')
    if re.search('[а-яёА-Я]',x[2]): E.append(where+': Cyrillic in uz')
    if re.search('[A-Za-z]{4}',lat[0]) and not re.search('[а-яё]',x[1]): E.append(where+': ru not Russian')
    if re.search("[oOgG]['‘’`]",x[2]): E.append(where+': uz must use ʻ (U+02BB) in oʻ gʻ')
    if re.search("[a-z]['’`‘][a-z]",x[2]): E.append(where+': uz tutuq must be ʼ (U+02BC)')
    for s in x:
        m=re.search('[a-zA-Z][а-яё]|[а-яё][a-zA-Z]',TAG.sub(' ',s))
        if m: E.append(where+': mixed Latin/Cyrillic near '+s[max(0,m.start()-8):m.end()+8])
    if '—' in ''.join(x): E.append(where+': no em dash')
    for s in x:
        if re.search(r'<',TAG.sub('',s)): E.append(where+': only <b><i><br><ul><ol><li>')
        o=re.findall(r'<(b|i|ul|ol|li)>',s); c=re.findall(r'</(b|i|ul|ol|li)>',s)
        if sorted(o)!=sorted(c): E.append(where+': unbalanced tags')
def ar(s,where,E,full=True):
    if not isinstance(s,str) or not AR.search(s): E.append(where+': needs Arabic'); return
    if s.count('[')!=s.count(']'): E.append(where+': unbalanced [ ]')
    if full:
        for w in re.findall('[\u0621-\u0652\u0670\u0671]+',re.sub(r'[\[\]]','',s)):
            if len(bare(w))>2 and not DI.search(w): E.append(f'{where}: no vowels on {w}')
def cell(c,w,E): (tri(c,w,E) if isinstance(c,list) else None)
def run(i):
    E=[];W=[]
    try: d=json.load(open(f'{p}/lessons/{i}.json',encoding='utf8'))
    except Exception as e: return [str(e)],[]
    if d.get('id')!=i: E.append('id')
    ar(d.get('ar',''),'ar',E); tri(d.get('t'),'t',E); tri(d.get('sum'),'sum',E)
    kinds=[]
    for n,s in enumerate(d['sec']):
        w=f"sec{n}/{s.get('k')}"; kinds.append(s['k'])
        if 'h' in s: tri(s['h'],w+'.h',E)
        if s['k'] in('p','rule','warn','tip','deep'): tri(s.get('x'),w,E)
        elif s['k']=='ex':
            for m,e in enumerate(s['i']):
                ar(e[0],f'{w}[{m}]',E); tri(e[1],f'{w}[{m}]',E)
                if len(e)>2: tri(e[2],f'{w}[{m}].note',E)
        elif s['k']=='table':
            for c in s['head']: tri(c,w+'.head',E) if isinstance(c,list) else None
            for r in s['rows']:
                if len(r)!=len(s['head']): E.append(w+': row length')
                for c in r: cell(c,w+' cell',E)
        elif s['k']=='fig':
            f=s.get('f'); 
            if f=='sent': [ (ar(a[0],w,E),tri(a[1],w,E),(a[2] in 'abcdef') or E.append(w+' colour a-f')) for a in s['w']]; 'c' in s and tri(s['c'],w,E)
            elif f=='root': re.fullmatch('[ء-ي](-[ء-ي]){2,3}',s['r']) or E.append(w+' r like ك-ت-ب'); [(ar(a[0],w,E),tri(a[1],w,E)) for a in s['w']]; len(s['w'])<=8 or E.append(w+' max 8')
            elif f=='time': [(a[0] in('past','now','future') or E.append(w+' past/now/future'),ar(a[1],w,E),tri(a[2],w,E)) for a in s['w']]
            elif f=='flow': [(tri(a[0],w,E),tri(a[1],w,E)) for a in s['w'][:-1]]; tri(s['w'][-1],w+' last = else answer',E)
            elif f=='place': [(a[0] in 'on under above in infront behind beside between around from to'.split() or E.append(w+' place '+a[0]),ar(a[1],w,E),tri(a[2],w,E)) for a in s['w']]
            elif f=='pics': [(ar(a[1],w,E),tri(a[2],w,E)) for a in s['w']]
            elif f=='clock': [(re.fullmatch(r'\d{1,2}:\d\d',a[0]) or E.append(w),ar(a[1],w,E),tri(a[2],w,E)) for a in s['w']]
            elif f=='tree': tri(s['r'],w+'.r',E); [(tri(a[0],w,E),[ (tri(b,w,E) if isinstance(b,list) else ar(b,w,E)) for b in a[1]]) for a in s['w']]
            else: E.append(w+' unknown figure')
        else: E.append(w+' unknown section')
    if kinds.count('ex')<2: E.append('need 2+ ex sections')
    if not{'fig'}&set(kinds): E.append('need a fig')
    if 'deep' not in kinds: E.append('need a deep section')
    if 'table' not in kinds: W.append('no table')
    v=d.get('vocab',[])
    if not 8<=len(v)<=20: E.append('vocab 8-20')
    for x in v:
        if vk(x) not in heads:
            near=[h for k,h in heads.items() if bare(k)==bare(x)][:4]; E.append(f'vocab {x} not in list; same spelling: {near}')
    q=d.get('q',[]); ks=[x['k'] for x in q]
    if len(q)<9: E.append('need 9+ exercises')
    if len(set(ks))<4: E.append('need 4+ exercise kinds')
    if ks.count('mc')>6: E.append('too many mc')
    pos=[]
    for n,x in enumerate(q):
        w=f"q{n}/{x['k']}"; tri(x.get('q'),w,E)
        if x['k']!='task': tri(x.get('w'),w+'.w',E)
        if x['k']=='mc':
            pos.append(x['a']); 0<=x['a']<len(x['o']) or E.append(w+' a'); 3<=len(x['o'])<=5 or E.append(w+' 3-5 options')
            [cell(o,w,E) for o in x['o']]
            len({json.dumps(o) for o in x['o']})==len(x['o']) or E.append(w+' same options')
        elif x['k']=='type': [ar(a,w,E) for a in x['a']]
        elif x['k']=='order': ar(x['a'],w,E); 3<=len(x['a'].split())<=9 or E.append(w+' 3-9 words')
        elif x['k']=='match': 3<=len(x['p'])<=6 or E.append(w+' 3-6 pairs'); [cell(b,w,E) for a in x['p'] for b in a]
        elif x['k']=='fix': ar(x['s'],w,E,False); ar(x['c'],w,E); 0<=x['a']<len(x['s'].split()) or E.append(w+' a = index of the wrong word')
        elif x['k']=='task': [ar(a,w,E) for a in x['m']]
        else: E.append(w+' unknown kind')
    return E,W
ids=sys.argv[1:]
for i in ids:
    E,W=run(i); print(i,'OK' if not E else f'{len(E)} errors',W); [print('  ',e) for e in E[:40]]
