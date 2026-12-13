import json,re,glob,os
H=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(H,'..','..'))
D={}
for f in sorted(glob.glob(os.path.join(H,'ui*.tsv'))):
    for ln in open(f,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip() or '\t' not in ln:continue
        a,b=ln.split('\t',1)
        a=re.sub(r'\s+',' ',a).strip();b=b.strip()
        if a and b and a!=b: D[a]=b
        elif a and b: D[a]=b
# sanity: placeholders count
bad=[k for k,v in D.items() if k.count('{n}')!=v.count('{n}') or k.count('{s}')!=v.count('{s}')]
assert not bad,bad
eng=open(os.path.join(H,'es_engine.js'),encoding='utf-8').read()
data='ES.dict='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n'
for f in ['es_data.js','es_exame.js','es_sant.js']:
    data+=open(os.path.join(H,f),encoding='utf-8').read()+'\n'
out=eng.replace('/*DATA*/',data)
open(os.path.join(ROOT,'js','es.js'),'w',encoding='utf-8').write(out)
print(len(D),'frases;',len(out),'bytes')
