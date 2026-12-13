import json,sys
src=sys.argv[1]; R={}
for line in open(src):
    line=line.strip()
    if not line: continue
    k,slug,acc,tiers,about=[x.strip() for x in line.split(' | ')]
    notes={}
    for part in tiers.split(' / '):
        t,L=part.split(':',1); key={'T':'top','H':'mid','B':'base','N':'all'}[t]
        notes[key]=[{'n':x.split('=')[0],'img':'https://media.parfumo.com/notes_png/'+x.split('=')[1][:2]+'/'+x.split('=')[1]+'_1200.png'} for x in L.split(';')]
    for s in (about,):
        assert '—' not in s and ':' not in s and ';' not in s, k
    R[k]={'parfumoUrl':'https://www.parfumo.com/Perfumes/'+slug,'notes':notes,'accords':acc.split(','),'about':about}
P=json.load(open('data/prices.json')); O=json.load(open('data/owned.json')); n=0
for r in P:
    if 'w:'+r['id'] in R: r.update(R['w:'+r['id']]); n+=1
for o in O:
    if 'o:'+str(o['fid']) in R: o.update(R['o:'+str(o['fid'])]); n+=1
for f,d in [('data/prices.json',P),('data/owned.json',O)]:
    json.dump(d,open(f,'w'),indent=2,ensure_ascii=False); open(f,'a').write('\n')
print('merged',n,'| wantlist with notes',sum(1 for r in P if r.get('notes')),'of',len(P),'| owned',sum(1 for o in O if o.get('notes')),'of',len(O))
