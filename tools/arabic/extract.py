# kaikki dump -> compact lemma records
import json,sys,re,collections,pickle
src,out=sys.argv[1:3]
POS={'noun','verb','adj','adv','prep','pron','conj','particle','num','det','intj','name'}
AR=re.compile(r'[\u0621-\u0652\u0670\u0671]+')
dia=re.compile(r'[\u064b-\u0652\u0670\u0640]')
recs=[]; st=collections.Counter(); snd=0
def root(d):
    for t in d.get('head_templates',[])+d.get('etymology_templates',[]):
        a=t.get('args',{})
        if t['name'] in('ar-rootbox','ar-root','ar-rootbox2'):
            r=a.get('1','')
            if r: return r
        if t['name']=='etymon':
            v=list(a.values())
            for i,x in enumerate(v):
                if x==':root' and i+1<len(v): return re.sub('<.*','',v[i+1])
    cs=[c if isinstance(c,str) else c.get('name','') for c in d.get('categories',[])]
    for s in d['senses']: cs+=[c if isinstance(c,str) else c.get('name','') for c in s.get('categories',[])]
    for c in cs:
        m=re.search(r'belonging to the root (.+)$',c)
        if m: return m[1].split('(')[0].strip()
    return ''
for line in open(src,encoding='utf8'):
    d=json.loads(line)
    if d['pos'] not in POS: continue
    senses=[]; kinds=[]
    for s in d['senses']:
        g=s.get('glosses') or []
        if not g: continue
        senses.append({'g':g,'t':s.get('tags',[]),'x':[(e['text'],e.get('translation') or e.get('english') or '',e.get('ref','')) for e in s.get('examples',[]) if e.get('text')],
          'f':bool(s.get('form_of')),'a':bool(s.get('alt_of'))})
    if not senses: continue
    allform=all(s['f'] or s['a'] for s in senses)
    if allform and not any('noun-from-verb' in s['t'] or 'participle' in s['t'] for s in senses): st['formonly']+=1; continue
    fs=d.get('forms',[])
    can=next((f['form'] for f in fs if 'canonical' in f.get('tags',[])),d['word'])
    rom=next((f['form'] for f in fs if 'romanization' in f.get('tags',[])),'')
    forms=[(f['form'],f.get('tags',[]),f.get('roman',''),f.get('source','')) for f in fs if AR.search(f['form']) and not re.search('[A-Za-z]',f['form']) and not {'canonical'}&set(f.get('tags',[]))]
    au=[x for x in d.get('sounds',[]) if x.get('mp3_url') or x.get('ogg_url')]
    a=''
    for x in au:
        a=x.get('mp3_url') or x.get('ogg_url'); break
    if a: snd+=1
    ipa=next((x['ipa'] for x in d.get('sounds',[]) if x.get('ipa')),'')
    recs.append(dict(w=d['word'],c=can.split(' or ')[0].strip(),r=rom,p=d['pos'],root=root(d),s=senses,f=forms,au=a,ipa=ipa,allform=allform,
       head=[(t['name'],t.get('args',{}),t.get('expansion','')) for t in d.get('head_templates',[])][:2],
       syn=[x['word'] for x in d.get('synonyms',[])][:5],ant=[x['word'] for x in d.get('antonyms',[])][:5]))
    st[d['pos']]+=1; st['root']+=bool(recs[-1]['root'])
pickle.dump(recs,open(out,'wb'))
print(st,'audio',snd,len(recs))
