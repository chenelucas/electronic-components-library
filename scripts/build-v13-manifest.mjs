// Build only from actual source files, never from claimed agent totals.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {effectiveData,list,withCurveOverlay} from '../knowledge-v13/effective.mjs';
import {indexResistors,withPart} from '../res-ui.mjs';import {indexCaps,withCap} from '../cap-parts.mjs';import {enrichPowerCatalog,isMosfet} from '../mosfet/index.mjs';import {parameterDefinitions,deviceModels,engineeringReferences} from '../mosfet/data.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''));
const exists=p=>typeof p==='string'&&/^assets\/[A-Za-z0-9_./%-]+$/.test(p)&&!p.includes('..')&&fs.existsSync(path.join(root,p));
const raw=read('catalog.json'),refs=read('reference.json'),questions=fs.readFileSync(path.join(root,'docs/V1.3-core-questions.jsonl'),'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse);
indexResistors(raw,refs);indexCaps(raw,refs);enrichPowerCatalog(raw);
let curveOverlay={},photoOverlay={};try{curveOverlay=read('knowledge-v13/curve-overlay.json')}catch{};try{photoOverlay=read('knowledge-v13/photo-overlay.json')}catch{}
const tasks=new Map(questions.map(q=>[q.id,q]));
if(tasks.size!==raw.items.length)throw Error('核心问题与目录数不一致：'+tasks.size+' / '+raw.items.length);
const verified=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):null;
const checked=new Set(verified&&!verified.errors?.length&&!verified.network?.length&&!verified.bad?.length?list(verified.rows).filter(x=>x.mainOverflow<=1&&x.mobileOverflow<=1&&x.params>0&&x.figs>0&&x.refs>0).map(x=>x.id):[]);
const items={},progress=[],issues=[],filesSet=new Set();
const a=(v)=>Array.isArray(v)?v:[];
const str=v=>v==null?'':Array.isArray(v)?v.map(str).join('、'):typeof v==='object'?Object.values(v).map(str).join('、'):String(v);
for(const item of raw.items){
 const d=withCap(withPart(read('data/'+item.id+'.json'))),q=tasks.get(item.id);
 if(!q)throw Error('目录 ID 缺核心问题：'+item.id);
 const filename='knowledge-v13/data/'+item.id+'.json';let v=null,errors=[];
 try{v=withCurveOverlay(withCurveOverlay(read(filename),curveOverlay[item.id]),photoOverlay[item.id])}catch(e){if(fs.existsSync(path.join(root,filename)))errors.push('JSON 读取失败：'+e.message)}
 if(v){
  if(v.id!==item.id)errors.push('ID 不符');
  for(const k of ['question','lead','confusion'])if(!str(v[k]).trim())errors.push('缺 '+k);
  for(const k of ['applications','principle','parameters','characteristics','failures','references','gaps'])if(!Array.isArray(v[k])||(!v[k].length&&k!=='gaps'))errors.push('缺 '+k);
  if(!a(v.figures).length)errors.push('无页内图解');
  if(!a(v.comparison?.headers).length||!a(v.comparison?.rows).length)errors.push('缺同类对比');
  for(const f of a(v.figures)){if(!exists(f.path))errors.push('图文件缺失：'+f.path);else filesSet.add(f.path);if(!f.title||!f.caption||!f.dataType)errors.push('图名/性质/图注缺少：'+f.path);if(!a(f.sourceRefs).some(u=>typeof u==='string'&&u.startsWith('https://')))errors.push('图无原理依据：'+f.path)}
  if(!a(v.references).some(r=>typeof r.url==='string'&&r.url.startsWith('https://')))errors.push('无原厂/公开来源');
 }
 const assets=a(v?.figures).filter(f=>exists(f.path));const mos=isMosfet(d.id)?{definitions:parameterDefinitions,models:Object.values(deviceModels).filter(m=>m.pageId===d.id),references:Object.entries(engineeringReferences).map(([title,url])=>({title,url,scope:'原有MOSFET专项资料'}))}:null;const refs2=effectiveData({...d,knowledgeV13:v},refs,mos);
 const oldPhotos=a(d.assets?.photos).filter(f=>exists(f.path));
 const legacyCurve=Boolean(item.coverage?.mosDataCurve);
 const numericSource=assets.some(f=>['characteristic','curve'].includes(f.kind)&&/原厂(?:表|曲线)|数字化|(?:^|\s)[AB]\s*[·类]/.test(str(f.dataType))&&!/定性|示意/.test(str(f.dataType)));
 const models=refs2.models.filter(m=>m.part||m.label||m.id);
 const verifiedModel=models.some(m=>m.part&&m.source&&a(m.specs).length);
 const manufacturerDataPoints=assets.some(f=>/A\s*[·类]|原厂表(?:点|值|数据)|原厂(?:典型|规格)离散点/.test(str(f.dataType))&&!/定性|示意/.test(str(f.dataType)))||legacyCurve||item.id==='I03';const manufacturerDigitizedCurve=assets.some(f=>/B\s*[·类]|曲线.{0,3}读点|数字化/.test(str(f.dataType))&&!/定性|示意/.test(str(f.dataType)))||legacyCurve||item.id==='I03';
 const coverage={manufacturerDataPoints,manufacturerDigitizedCurve,v13Knowledge:!!v&&!errors.length,localFigure:assets.length>0,externalFigure:a(d.powerKnowledge?.figures).length>0||a(v?.references).some(r=>/fig\.|图\s*\d|figure\s*\d|结构图|剖面图|接线图/i.test(str(r.locator)+' '+str(r.scope))),photo:oldPhotos.length>0||assets.some(f=>f.kind==='photo'),teachingFigure:assets.some(f=>/定性|教学|示意/.test(str(f.dataType)))||!!item.coverage?.mosStructure,manufacturerCurve:manufacturerDataPoints||manufacturerDigitizedCurve||numericSource,verifiedModel:verifiedModel||!!item.coverage?.mosVerifiedModel,reference:refs2.references.length>0,schematic:assets.some(f=>['symbol','structure','principle','equivalent'].includes(f.kind)||a(f.visualKinds).includes('symbol')),characteristicGraph:assets.some(f=>['characteristic','curve','timing','truth-table'].includes(f.kind)||a(f.visualKinds).includes('characteristic'))||legacyCurve||!!item.coverage?.mosTeachingCurve||item.id==='I03'};
 const gaps=[...a(v?.gaps)];if(!coverage.photo)gaps.push({kind:'照片',reason:'缺少经核实可在本页使用的实物照片'});
 if(!coverage.manufacturerCurve)gaps.push({kind:'原厂曲线',reason:'无可确认的本地原厂离散数据或数字化曲线，若有定性图不计原厂曲线'});
 if(!coverage.verifiedModel)gaps.push({kind:'料号实参',reason:'未取得充分验证的独立具体型号参数（保留现有来源）'});
 const status=!v?'待编写':errors.length?'待修正':checked.has(item.id)?'已完善（资料缺口单列）':'已写入待页面核验';
 const terms=[...refs2.terms,...a(v?.figures).map(f=>f.title),str(v?.question),str(v?.confusion)];
 items[item.id]={status,coverage,terms:[...new Set(terms.filter(Boolean))],modelNames:[...new Set(models.map(m=>m.part||m.label||m.id).filter(Boolean))],gaps,question:q.question};
 progress.push({id:item.id,name:item.name,category:q.category,original:'#'+item.id,question:q.question,status,primaryImage:assets[0]?.path||null,figures:assets.map(f=>({path:f.path,kind:f.kind,nature:f.dataType,sources:f.sourceRefs})),sources:refs2.references.map(r=>({title:r.title,url:r.url,revision:r.revision,locator:r.locator})),parameters:refs2.parameters.length,models:models.map(m=>m.part||m.label||m.id),preserved:v?.preserved||'',gaps,validationErrors:errors});
 if(errors.length)issues.push({id:item.id,errors});
}
const totals=Object.fromEntries(Object.keys(progress.length?items[progress[0].id].coverage:{}).map(k=>[k,Object.values(items).filter(i=>i.coverage[k]).length]));
const finished=progress.filter(p=>p.status==='已写入待页面核验'||p.status==='已完善（资料缺口单列）').length,displayVerified=progress.filter(p=>p.status==='已完善（资料缺口单列）').length;
const manifest={schemaVersion:1,packagesSupplement:fs.existsSync(path.join(root,"knowledge-v13/packages-supplement.json")),total:progress.length,contentReady:finished,displayVerified,coverage:totals,items};
fs.writeFileSync(path.join(root,'knowledge-v13/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(root,'docs/V1.3-PROGRESS.json'),JSON.stringify({schemaVersion:1,total:progress.length,contentReady:finished,displayVerified,coverage:totals,localNewFigures:filesSet.size,issues,devices:progress},null,2)+'\n');
const report=['# V1.3 全库进度（自动生成）','','- 器件：'+progress.length+'；数据及资源结构通过：'+finished+'；新增本地图：'+filesSet.size+'；页面核验通过：'+displayVerified+'。','','|ID|器件|核心问题|状态|主图|来源|缺口|','|---|---|---|---|---|---|---|',...progress.map(p=>[p.id,p.name,p.question,p.status,p.primaryImage||'—',p.sources.length,p.gaps.map(g=>g.kind).join('、')].map(str).map(x=>x.replaceAll('|','／')).join('|')).map(s=>'|'+s+'|')];
fs.writeFileSync(path.join(root,'docs/V1.3-PROGRESS.md'),report.join('\n')+'\n');
const csvEscape=v=>'"'+str(v).replaceAll('"','""')+'"';
const csv=[['ID','器件','分类','核心问题','状态','本地图','原厂/公开资料URL','具体型号','保留依据','仍缺资料及原因'],...progress.map(p=>[p.id,p.name,p.category,p.question,p.status,p.figures.map(f=>f.path).join('；'),p.sources.map(r=>r.url+' '+str(r.locator)).join('；'),p.models.join('；'),p.preserved,p.gaps.map(g=>g.kind+'：'+g.reason).join('；')])].map(row=>row.map(csvEscape).join(',')).join('\r\n');
fs.writeFileSync(path.join(root,'docs/V1.3-PROGRESS.csv'),'\uFEFF'+csv+'\r\n');
console.log(JSON.stringify({total:progress.length,ready:finished,localNewFigures:filesSet.size,displayVerified,coverage:totals,invalid:issues},null,2));
