import json,glob,datetime,collections,statistics as stt
U=json.load(open('urovni.json'))
norm={f"{bi+1}.{ui+1}":u.get('norma_s') for bi,b in enumerate(U['bloki']) for ui,u in enumerate(b['urovni'])}
G=[]
for f in sorted(glob.glob('/tmp/logi/av4q9etw/*.json')):
  d=json.load(open(f)); L=d.get('log') or {}; it=L.get('itog') or {}; m=L.get('meta') or {}
  if not L or m.get('vdvoem') or d.get('ur') in (None,'вдвоём'): continue
  t=datetime.datetime.fromtimestamp(d['t']/1000,datetime.UTC)+datetime.timedelta(hours=8)
  if t.strftime('%m-%d')!='12-21': continue
  s=L.get('sily') or []
  # leads
  diffs=[a[1]-a[2] for a in s]
  ch=sum(1 for i in range(1,len(diffs)) if diffs[i]*diffs[i-1]<0)
  mx=max(diffs) if diffs else 0; mn=min(diffs) if diffs else 0
  G.append(dict(t=t,ur=d['ur'],it=d['itog'],br=d.get('brosil'),dl=it.get('dlit'),pot=it.get('poteryano'),zah=it.get('zahvatov'),norm=norm.get(d['ur']),ch=ch,mx=mx,mn=mn,kas=d.get('kasaniy'),zev=(it.get('pocherk') or {}).get('zevki'),last=s[-1] if s else None))
print(len(G))
W=[g for g in G if g['it']==1]; Lz=[g for g in G if g['it']==2]; B=[g for g in G if g['br']]
print('win',len(W),'loss',len(Lz),'quit',len(B))
print('wins without loss', sum(g['pot']==0 for g in W), 'within norm', sum(bool(g['norm'] and g['dl']<=g['norm']) for g in W),'with norm',sum(bool(g['norm']) for g in W))
print('pot in wins', sorted(g['pot'] for g in W))
print('dl/norm wins', [round(g['dl']/g['norm'],2) for g in W if g['norm']])
for g in Lz: print('LOSS',g['ur'],g['dl'],'lead max',g['mx'],'min',g['mn'],'changes',g['ch'],'last',g['last'])
for g in W: print('WIN',g['ur'],g['dl'],'lead max',g['mx'],'min',g['mn'],'changes',g['ch'])
# gaps between games
gs=sorted(G,key=lambda g:g['t'])
gap=[]
for a,b in zip(gs,gs[1:]):
  dt=(b['t']-a['t']).total_seconds()-(b['dl'] or 0)
  gap.append((a['ur'],a['it'],'B' if a['br'] else '',round(dt)))
print(gap)
