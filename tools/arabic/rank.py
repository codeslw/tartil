import pickle,re,collections,sys,math
S=sys.argv[1]
dia=re.compile(r'[\u064b-\u0652\u0670\u0640\u0653-\u0655]')
bare=lambda s:dia.sub('',s).replace('ٱ','ا').strip()
norm=lambda s:re.sub('[أإآ]','ا',s).replace('ى','ي')
vkey=lambda s:re.sub(r'[\u0652\u0640]','',s).replace('ٱ','ا')
G={'noun':'n','adj':'n','name':'N','verb':'v'}
BAD={'obsolete','archaic','rare','dated','dialectal','historical'}
form2=collections.defaultdict(set); nf=[]; normix=collections.defaultdict(set); isv=[]; isf=[]
def merge():
    "one lemma per vocalised form; nouns and adjectives together, verbs apart"
    recs=pickle.load(open(S+'/work/lem.pkl','rb'))
    lem=collections.OrderedDict()
    for r in recs:
        if ' ' in r['w'] or len(bare(r['c']))<1: continue
        if r['p']=='name': g='N'
        else: g=G.get(r['p'],'f')
        k=(vkey(r['c']),g)
        lem.setdefault(k,[]).append(r)
    L=list(lem.items()); print('lemmas',len(L))
    return L
def prepare(L):
    "index every written form of every lemma"
    # clitic forms allowed
    for i,(k,rs) in enumerate(L):
        fs=set()
        for r in rs:
            fs.add(bare(r['c']))
            for f,t,ro,src in r['f']:
                b=bare(f)
                if ' ' in b or not b: continue
                if k[1]!='v' and b.startswith('ال') and 'definite' in t: b=b[2:]
                if r['p']=='verb' and ('participle' in t or 'noun-from-verb' in t): continue
                fs.add(b)
                if b.endswith('ا') and 'accusative' in t: fs.add(b)
        nf.append(len(fs))
        for f in fs: form2[f].add(i)
    for f,s in form2.items(): normix[norm(f)]|=s
    isv.extend(k[1]=='v' for k,_ in L); isf.extend(k[1]=='f' for k,_ in L)
SUF=['','ه','ها','هم','هما','هن','ك','كم','كما','كن','ي','نا']
VSUF=SUF+['ني']
def cands(tok,ix,nn):
    out={}
    def add(ids,verb,nom,cost):
        for i in ids:
            if isv[i] and not verb or not isv[i] and not nom: continue
            if cost<out.get(i,99): out[i]=cost
    for c in ('','و','ف'):
        if c and not tok.startswith(c): continue
        a=tok[len(c):]
        if len(a)<1: continue
        for p,verb,nom in (('',1,1),('س',1,0),('ل',1,1),('ب',0,1),('ك',0,1),('ال',0,1),('بال',0,1),('كال',0,1),('لل',0,1)):
            if not a.startswith(p): continue
            b=a[len(p):]
            if len(b)<(1 if not p and not c else 2): continue
            cost=(1 if c else 0)+(1 if p and p!='ال' else 0)
            for s in VSUF:
                if s and not b.endswith(s): continue
                if s and p.endswith('ال') or s and p=='لل': continue
                x=b[:len(b)-len(s)] if s else b
                if len(x)<2 and (s or p or c): continue
                v,n=verb,nom and s!='ني'
                cs=cost+(1.0 if s else 0)
                if x in ix: add(ix[x],v,n,cs)
                if s:
                    if x.endswith('ت') and x[:-1]+'ة' in ix: add(ix[x[:-1]+'ة'],0,n,cs)
                    if x.endswith('و') and x+'ا' in ix: add(ix[x+'ا'],v,0,cs)
                    if x.endswith('ا') and x[:-1]+'ى' in ix: add(ix[x[:-1]+'ى'],v,n,cs)
                    if x.endswith('ي') and x[:-1]+'ى' in ix: add(ix[x[:-1]+'ى'],0,n,cs)
    return out
if __name__=='__main__':
    L=merge(); prepare(L)
    data=[];tot=miss=0;missed=[]
    for line in open(S+'/dl/freq/ar_full.txt',encoding='utf8'):
        w,_,c=line.rpartition(' '); c=int(c)
        if c<8: break
        if not re.fullmatch('[\u0621-\u064a\u064b-\u0652]+',w): continue
        w=bare(w); tot+=c
        cs=cands(w,form2,0) or cands(norm(w),normix,1)
        if not cs: miss+=c; missed.append((w,c)); continue
        data.append((c,[(i,(0.25**k)/ (nf[i]**0.6)) for i,k in cs.items()]))
    print('tokens',tot,'unmatched %.1f%%'%(100*miss/tot),len(data)); print(missed[:80])
    th=[1.0]*len(L)
    for i,(k,rs) in enumerate(L):
        sn=[s for r in rs for s in r['s']]
        if all(set(s['t'])&BAD for s in sn): th[i]=.02
        elif all(r['allform'] for r in rs): th[i]=.3
        if k[1]=='N': th[i]*=.3
    pri=th[:]
    for it in range(12):
        new=[0.0]*len(L)
        for c,cs in data:
            ws=[th[i]*e*(pri[i]) for i,e in cs]; z=sum(ws)
            if z<=0: continue
            for (i,_),w in zip(cs,ws): new[i]+=c*w/z
        th=[x+.01 for x in new]
    order=sorted(range(len(L)),key=lambda i:-th[i])
    pickle.dump(dict(L=L,score=th,order=order,total=tot),open(S+'/work/rank.pkl','wb'))
    for a in (0,1000,3000,5000,6800,8000,9000):
        print(a,[(L[i][0][0],L[i][0][1],int(th[i]),(L[i][1][0]['s'][0]['g'][0])[:22]) for i in order[a:a+22]])
    top=order[:8500]
    print('noroot',sum(not any(r['root'] for r in L[i][1]) for i in top),collections.Counter(L[i][0][1] for i in top))
