from pathlib import Path
import json, csv, re, xml.etree.ElementTree as ET, sys, hashlib
P=Path(__file__).resolve().parents[1]
rd=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
catalog=rd(P/'catalog.json'); by={r['id']:r for r in catalog['items']}
v13=rd(P/'knowledge-v13/manifest.json');curves=rd(P/'knowledge-v13/curve-overlay.json');photos=rd(P/'knowledge-v13/photo-overlay.json')
root=P/'knowledge-v14'; data={}; errors=[]; diagrams={}; groups={}; photo14={}; extras={}
for x in sorted(root.glob('extra-*.json')):
 for id,rows in rd(x).items():
  if id not in by:errors.append('Unknown extra-figure device '+id);continue
  extras.setdefault(id,[]).extend(rows)
for x in sorted(root.glob('photos*.json')):
 for id,rows in rd(x).items():
  if id not in by:errors.append('Unknown photo device '+id);continue
  for q in rows:
   target=(P/q['path']).resolve()
   if P.resolve() not in target.parents or not target.exists() or hashlib.sha256(target.read_bytes()).hexdigest()!=q.get('sha256') or not q.get('license') or not q.get('sourceRefs'):errors.append('Invalid licensed photo '+str(q.get('path')));continue
   photo14.setdefault(id,[]).append(q)
for path in sorted((root/'diagrams').glob('*.svg')):
 try:
  tree=ET.parse(path);s=tree.getroot(); assert s.tag.endswith('svg') and s.get('viewBox')
  title=next((x.text for x in s if x.tag.endswith('title') and x.text),path.stem)
  parts={x.get('data-part'):x.get('data-device') for x in s.iter() if x.get('data-part')}
  if any(x.tag.rsplit('}',1)[-1] in ('script','foreignObject','iframe','object','embed') or any(k.lower().startswith('on') for k in x.attrib) for x in s.iter()):raise ValueError('unsafe SVG')
  links=[x.get('data-device') for x in s.iter() if x.get('data-device')]
  unknown=[x for x in links if x not in by]
  if unknown:errors.append(path.name+': bad linked IDs '+str(unknown))
  diagrams[path.name]={'label':title,'parts':parts,'links':list(dict.fromkeys(links)),'ids':[],'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
 except Exception as e:errors.append(path.name+': '+str(e))
for file in sorted((root/'groups').glob('*.json')):
 try:
  x=rd(file)
  for id,v in x.items():
   if id in data or id not in by:errors.append('Duplicate or unknown device '+id)
   else:data[id]=(file.stem,v)
 except Exception as e:errors.append(file.name+': '+str(e))
def fgroup(i,r):
 c=r['category'];s=r['sub'];k=i
 if i in ('F01','F02','F03','SP08','EX43','FU01','FU02','FU03','FU06','FU08','FU09','EX37','EX03','RE11','PM13'):return '过流、过压、过温与电池保护'
 if k.startswith(('D','R')) and not k.startswith(('RE','RY')) or i in ['EX38','EX14','EX15']:return '整流、单向导电与可控整流'
 if k.startswith(('M','I','S','N','P')) and not k.startswith(('MC','MM','PM')) or i in ['QB01','QB02','EX44']:return '功率开关与信号放大'
 if k.startswith(('V','OC')) or i in ['EX08']:return '驱动与信号隔离'
 if k.startswith(('H','AD')) or i in ['EX39','EX40','EX42']:return '检测、采样与参考'
 if k.startswith('PM'):return '供电与稳压'
 if k in ('C01','C02') or k.startswith(('CC','CF','LM')) or i in ['EX04','EX05','EX06','EX07','EX09','EX10','EX11','EX12','EX13']:return '储能、滤波与磁性变换'
 if k.startswith('RE') or i in ['EX01','EX02']:return '限流、分压、偏置与精密电阻'
 if k.startswith('RY') or i in ['EX16','EX17','EX18','EX41']:return '机械与固态开关'
 if i in ['OP01','EX25','EX26','EX27']:return '发光与光检测'
 if i in ['A02','A03','EX28','EX29','EX30','EX31','EX36']:return '散热、封装与导电连接'
 if i in ['EX32','EX33','EX34','EX35']:return '频率基准与振荡'
 if k.startswith('IF'):return '通信与接口'
 if k.startswith('MM'):return '数据存储'
 if k.startswith('MC') or i in ['EX19','EX20','EX21']:return '数字控制与逻辑'
 if i in ['OA01','CP01','EX22','EX23','EX24']:return '模拟信号处理与数据转换'
 return c+' / '+s
def photo_count(d,fs,cov):
 return bool(cov.get('photo') or any(q.get('kind')=='photo' for q in fs) or d.get('assets',{}).get('photos'))
items={};func={};cov={x:0 for x in ['complete','applications','applicationDiagram','comparison','source','photo','structure','principle','principleExplanation','curve','oemCurve','academicCurve']}
for id,n in by.items():
 old=rd(P/'knowledge-v13/data'/f'{id}.json');raw=rd(P/'data'/f'{id}.json');oc=v13['items'][id]['coverage']
 fs=old.get('figures',[])+curves.get(id,{}).get('figures',[])+photos.get(id,{}).get('figures',[])+photo14.get(id,[])
 group,v=data.get(id,('',{}))
 pri=next((x for x in fs if x.get('kind') in ('structure','principle','equivalent','appearance','symbol')),fs[0] if fs else {})
 app=v.get('applications',[]);cmp=v.get('compare',[]);sources=v.get('sources',[]);newf=v.get('figures',[])+extras.get(id,[])
 count=0;linked=set(); filelist=[];problems=[]
 for a in app:
  if not all(isinstance(a.get(k),str) and a[k].strip() for k in ['title','role','why','without','alternative']):problems.append('不完整应用说明：'+str(a.get('title')))
  f=a.get('diagram');target=a.get('target')
  if f:
   if f not in diagrams or target not in diagrams[f]['parts']:problems.append('未定位图：'+str(f)+'#'+str(target))
   else:
    count+=1; linked.update(diagrams[f]['links']);filelist.append(f)
    diagrams[f]['ids'].append(id)
    # Equivalent schematic symbols may be shared; viewer maps the selected target to the active device ID.
 for a in cmp:
  if a.get('id') not in by or a.get('id')==id or not a.get('difference','').strip():problems.append('无效对比项')
 if len({a.get('id') for a in cmp})!=len(cmp):problems.append('重复对比项')
 for q in newf:
  if q.get('file') not in diagrams:problems.append('附图缺失 '+str(q.get('file')))
 applied=2<=len(app)<=4
 sourceok=bool(sources) and all(q.get('url','').startswith('https://') and q.get('title','').strip() and q.get('locator','').strip() for q in sources)
 valid=all(isinstance(v.get(k),str) and len(v[k].strip())>=12 for k in ['intro','appearance','structure','principle']) and bool(v.get('terms')) and bool(v.get('faq'))
 complete=bool(group and valid and applied and count and len(cmp)>0 and sourceok and not problems)
 if group and not complete:errors.append(id+': '+('; '.join(problems) or 'missing required evidence'))
 hasstruct=any(x.get('kind') in ('structure','equivalent','appearance') or 'structure' in x.get('visualKinds',[]) for x in fs) or any(x.get('type')=='structure' for x in newf)
 hasprinciple=any(x.get('kind') in ('principle','state','states','equivalent') or any(k in x.get('visualKinds',[]) for k in ('principle','state','states')) for x in fs) or any(x.get('type')=='principle' for x in newf)
 hascurve=bool(oc.get('characteristicGraph') or any(x.get('kind') in ('characteristic','curve','timing','truth-table') for x in fs) or any(x.get('type')=='characteristic' for x in newf))
 hp=photo_count(raw,fs,oc)
 c={'complete':complete,'applications':applied,'applicationDiagram':bool(count),'comparison':bool(cmp),'source':sourceok,'photo':hp,'structure':hasstruct,'principle':hasprinciple,'principleExplanation':bool(v.get('principle') and count),'curve':hascurve,'oemCurve':bool(oc.get('manufacturerCurve')),'academicCurve':any('论文实测' in q.get('dataType','') for q in photo14.get(id,[]))}
 for k,b in c.items():cov[k]+=bool(b)
 gaps=[]
 if not hp:gaps.append('实物照片缺口')
 if not hasstruct:gaps.append('本地独立结构图缺口')
 if not hasprinciple:gaps.append('独立多状态/原理图缺口（工作原理文字与应用图另计）')
 if not hascurve:gaps.append('本地独立特性图缺口')
 if not oc.get('manufacturerCurve'):gaps.append('原厂数值/取点曲线缺口')
 if not group:gaps.append('V1.4 未写入')
 gaps.extend(problems)
 function=fgroup(id,n); func.setdefault(function,{'label':function,'ids':[]})['ids'].append(id)
 search=[function,n['name'],n['en']]+(['MOS管','场效应管','功率管','FET'] if id.startswith('M') else ['三极管','BJT'] if id.startswith('QB') else ['电容','电解','滤波'] if id in ['C02','CC04','CC05'] else ['固态继电器','SSR'] if id in ['EX16','EX17'] else ['压敏','MOV','浪涌'] if id=='F02' else ['气体放电管','GDT','浪涌'] if id=='F03' else ['运放','OPA'] if id=='OA01' else ['稳压','LDO'] if id in ['PM01','PM02'] else [])+[x.get('term','') for x in v.get('terms',[])]+[x.get('title','') for x in app]+[x.get('role','') for x in app]+[n.get('name','') for n in by.values() if n['id'] in {x.get('id') for x in cmp}]
 items[id]={'name':n['name'],'group':group,'complete':complete,'applicationCount':len(app),'diagramCount':count,'compareCount':len(cmp),'sourceCount':len(sources),'function':function,'search':list(dict.fromkeys(x for x in search if x)),'primary':pri,'photoAssets':photo14.get(id,[]),'supplementalFigures':extras.get(id,[]),'coverage':c,'gaps':gaps,'files':filelist,'extraFigures':[q.get('file') for q in newf],'linkedIds':sorted(linked)}
out={'schemaVersion':1,'version':'1.4.0','total':len(items),'coverage':cov,'items':items,'functions':func,'circuits':{k:{'label':v['label'],'ids':list(dict.fromkeys(v['ids'])),'links':v['links'],'parts':v['parts']} for k,v in diagrams.items() if v['ids']},'errors':errors}
(root/'manifest.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8',newline='\n')
with (P/'docs/V1.4-PROGRESS.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['ID','器件','状态','实物照片','结构','原理','对比项数','应用数','图解数','特性/时序图','原厂曲线','V1.4图解及图片文件','V1.4资料来源','缺口'])
 for i,o in items.items():
  group,v=data.get(i,('',{}));c=o['coverage']
  w.writerow([i,o['name'],'内容已完善（正式版）' if o['complete'] else '未完成或待修正',c['photo'],c['structure'],c['principle'],o['compareCount'],o['applicationCount'],o['diagramCount'],c['curve'],c['oemCurve'],'; '.join(o['files']+o['extraFigures']+[q['path'] for q in o['photoAssets']]),'; '.join([x['url']+' '+x.get('locator','') for x in v.get('sources',[])]+[u for q in o['photoAssets'] for u in q.get('sourceRefs',[])]), '; '.join(o['gaps'])])
print(json.dumps({'written':len(data),'coverage':cov,'diagrams':len(diagrams),'usedCircuits':len(out['circuits']),'errors':errors},ensure_ascii=False))
if '--strict' in sys.argv and (errors or cov['complete']!=len(by)):sys.exit(2)