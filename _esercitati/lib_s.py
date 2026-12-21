import re
R='https://cristinavallini64-maker.github.io/structure/'
PR=['I','you','he','she','it','we','they','You','He','She','It','We','They','there','There','that','That','what','What','who','Who']
def C(a):
    out=[a]
    for x,y in [(r'^has ',"'s "),(r'^is ',"'s "),(r'^had ',"'d "),(r'^would ',"'d "),(r'^will ',"'ll "),(r'^have ',"'ve "),(r'^am ',"'m "),(r'^are ',"'re ")]:
        if re.search(x,a): out.append(re.sub(x,y,a))
    for p in PR:
        for v,c in [('has',"'s"),('is',"'s"),('had',"'d"),('would',"'d"),('will',"'ll"),('have',"'ve"),('am',"'m"),('are',"'re")]:
            for o in list(out):
                if re.search(r'\b%s %s\b'%(p,v),o): out.append(re.sub(r'\b%s %s\b'%(p,v),p+c,o))
    return list(dict.fromkeys(out))
def _acc(A): return [v for a in (A if isinstance(A,list) else [A]) for v in C(a)]
def word(title,rows):
    items=[]
    for r in rows:
        q,A,w=r[:3]
        if isinstance(A,tuple): items.append({'q':q,'accs':[_acc(x) for x in A],'why':w})
        else: items.append({'q':q,'acc':_acc(A),'why':w})
    return {'type':'word','title':title,'items':items}
def kwt(title,rows):
    return {'type':'word','title':title,'items':[{'q':q,'acc':_acc(A),'why':w,'pre':p,'key':k} for p,k,q,A,w in rows]}
def sent(title,rows):
    return {'type':'sent','title':title,'items':[{'q':q,'acc':_acc(A),'model':A[0],'why':w} for q,A,w in rows]}
def trans(title,rows):
    return {'type':'trans','title':title,'items':[{'q':q,'acc':_acc(A),'model':A[0],'why':w} for q,A,w in rows]}
def story(title,text,keys,why):
    n=len(re.findall(r'\{[^}]*\}',text)); assert n==len(keys)==len(why),(n,len(keys),len(why))
    return {'type':'story','title':title,'text':text,'keys':[_acc(k) for k in keys],'why':why}

def sentC(title,rows):
    e=sent(title,rows)
    for it in e['items']: it['cm']=True
    return e
def transC(title,rows):
    e=trans(title,rows)
    for it in e['items']: it['cm']=True
    return e
