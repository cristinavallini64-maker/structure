import json,re,sys,importlib
sys.path.insert(0,'/home/claude/s')
m=importlib.import_module(sys.argv[1]);S='/home/claude/structure/'
s=open(S+'esercitati-u6.html',encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:60],s.count(a)); s=s.replace(a,b)
i=s.index('const CFG=')+10;_,e=json.JSONDecoder().raw_decode(s[i:])
M=m.META;N=M['n']
cfg=dict(key='esercitati-s-u%d-v1'%N,parts=m.P,levels=[{'title':'★ %s %d'%(p['name'],k+1)} for p in m.P for k in range(len(p['ex']))])
s=s[:i]+json.dumps(cfg,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+s[i+e:]
a=s.index('const WR=');b=s.index('(function(){',a)
W=dict(m.WR);W['key']='esercitati-s-u%d-v1-writing'%N
s=s[:a]+'const WR='+json.dumps(W,ensure_ascii=False)+';\n'+s[b:]
s=re.sub(r'<title>[^<]*</title>','<title>%s</title>'%M['title'],s,1)
s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="%s">'%M['desc'],s,1)
R('EF_PAGE_NAME="Esercitati Unit 6 – S"','EF_PAGE_NAME="Esercitati Unit %d – S"'%N)
R('<span class="logo">Unit 6 · Esercitati</span><span class="logo-sub">The Structure · Conditionals, Wishes &amp; Adverbs</span>','<span class="logo">Unit %d · Esercitati</span><span class="logo-sub">The Structure · %s</span>'%(N,M['sub']))
R('<b>dodici tipi di esercizio</b>','<b>%s tipi di esercizio</b>'%M['count'])
R('"writing:Unit 6 S – traccia "','"writing:Unit %d S – traccia "'%N)
R('scrivi <b>120–150 parole</b>','scrivi <b>%d–%d parole</b>'%(m.WR['min'],m.WR['max']))
if getattr(m,'CM',False):
    R('function grade(e,vals){','function csig(x){const t=normC(x).replace(/,/g," , ").split(/\s+/).filter(Boolean);let n=0;const o=[];t.forEach(w=>{if(w===",")o.push(n);else n++;});return o.join("-");}\nfunction sentOkC(v,acc){const r=sentOk(v,acc);return r&&acc.some(a=>csig(a)===csig(v))?r:0;}\nfunction grade(e,vals){')
    R('return vals.map((v,i)=>sentOk(v,e.items[i].acc));','return vals.map((v,i)=>(e.items[i].cm?sentOkC:sentOk)(v,e.items[i].acc));',2)
    R('const a=norm(v),E=exp.map(norm),m=[];if(!a)return ["non hai scritto niente"];','const a=norm(v),E=exp.map(norm),m=[];if(!a)return ["non hai scritto niente"];if(E.includes(a)&&typeof csig==="function"&&!exp.some(x=>csig(x)===csig(v)))return ["controlla le virgole: senza virgole la relativa dice di quale persona o cosa si parla (defining); fra virgole aggiunge solo un\'informazione in più (non-defining)"];')
left=[x for x in re.findall(r'.{30}Unit 6.{20}',s) if 'Lessico Unit 6' not in x]
assert not left,left
open(S+'esercitati-u%d.html'%N,'w',encoding='utf-8').write(s)
print('ok',len(m.P),'tipologie',sum(len(x['items']) if 'items' in x else len(x['keys']) for p in m.P for x in p['ex']),'item')
