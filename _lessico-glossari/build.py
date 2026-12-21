# Costruisce le pagine Lessico della S (glossario + esercizio nei due versi) da glossari.txt
import re,json,os
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(H)
src=open(R+'/esercitati-u6.html',encoding='utf-8').read()
CSS=re.search(r'<style>.*?</style>',src,re.S).group(0)
T=open(H+'/template.html',encoding='utf-8').read()
def sp(x): return [y.strip() for y in x.split(' ~ ')]
units=[]
for n,l in enumerate(open(H+'/glossari.txt',encoding='utf-8'),1):
    l=l.strip()
    if not l: continue
    if l[0]=='@':
        a,b,c=[x.strip() for x in l[1:].split('|')];units.append(dict(id=a,name=b,desc=c,g=[]))
    elif l[0]=='*': units[-1]['g'].append([l[1:].strip(),[]])
    else:
        note=''
        if ' # ' in l: l,note=l.split(' # ',1)
        assert l.count(' = ')==1,(n,l)
        en,it=[sp(x) for x in l.split(' = ')]
        units[-1]['g'][-1][1].append([en[0],it[0],note.strip(),en[1:],it[1:]])
for u in units:
    old=open(R+'/vecchi/lessico-'+u['id']+'.html',encoding='utf-8').read()
    page=re.search(r'EF_PAGE_NAME="([^"]*)"',old).group(1)
    lv=[{'title':'★ '+d+' · '+g} for d in('IT→EN','EN→IT') for g,_ in u['g']]
    cfg=json.dumps(dict(key='lessico2-s-'+u['id'],unit=u['name'],g=u['g'],levels=lv),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    h=T.replace('%%CSS%%',CSS).replace('%%CFG%%',cfg).replace('%%PAGE%%',page).replace('%%TIT%%','Le parole della '+u['name']+' · «'+u['desc']+'»').replace('%%NAME%%',u['name']).replace('%%DESC%%','Gli argomenti: '+', '.join(g[0][0].lower()+g[0][1:] for g in u['g']))
    assert '%%' not in h
    open(R+'/lessico-'+u['id']+'.html','w',encoding='utf-8').write(h)
    print(u['id'],page,len(u['g']),'gruppi',sum(len(x[1]) for x in u['g']),'parole')
