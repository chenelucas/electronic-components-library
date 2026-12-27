// Unified read model; retain raw data alongside a provenance-aware effective view.
import {englishName} from "./english-names.mjs";
export const list=v=>Array.isArray(v)?v:[];
const str=v=>v==null?'':Array.isArray(v)?v.map(str).filter(Boolean).join('；'):typeof v==='object'?Object.values(v).map(str).filter(Boolean).join('；'):String(v);
const norm=v=>str(v).normalize('NFKC').trim().toLowerCase().replace(/[\s_-]+/g,'').replace(/[θϑ]/g,'θ');
const alias=new Map(Object.entries({'容量':'电容量','容值':'电容量','capacitance':'电容量','纹波':'纹波电流','ripplecurrent':'纹波电流','导通电阻':'rdson','漏源导通电阻':'rdson','rds(on)':'rdson','vce(sat)':'vcesat','集电极饱和压降':'vcesat','正向压降':'vf','反向漏电流':'ir','结温':'tj','结电容':'cj','反向恢复时间':'trr','反向恢复电荷':'qrr'}));
const keyFor=(p)=>{const s=norm(p.symbol||p.name);return alias.get(s)||s};
const unique=(values,key=v=>str(v))=>{const seen=new Set();return values.filter(v=>{const k=key(v);if(!k||seen.has(k))return false;seen.add(k);return true;})};
const sourceKey=r=>[String(r.url||r.source||'').replace(/#page=\d+$/,''),str(r.revision),str(r.locator)].join('|');
export function withCurveOverlay(v,overlay){if(!v||!overlay)return v;return {...v,figures:[...list(v.figures),...list(overlay.figures)],characteristics:[...list(v.characteristics),...list(overlay.characteristics)]};}
export function effectiveData(d,refs={},mos=null){
 const v=d.knowledgeV13||{},old=d.powerKnowledge||{};
 const records=[];
 const normalize=(p,origin)=>({symbol:p.symbol||p.name,name:p.name||p.zh||p.label||p.symbol,unit:p.unit||'',meaning:p.meaning||p.note||p.description||'',conditions:p.conditions||p.testConditions||p.test||'',factors:p.factors||[p.temperature,p.bias].filter(Boolean).join('；'),reading:p.reading||p.read||p.method||'',pitfall:p.pitfall||p.misconception||p.pitfalls||'',source:p.source||p.sourceURL||'',locator:p.locator||'',origin,raw:p});
 const add=(p,origin)=>{const q=normalize(p,origin),k=keyFor(q);if(!k)return;const match=records.find(x=>keyFor(x)===k&&(!x.unit||!q.unit||norm(x.unit)===norm(q.unit)));
 if(!match){records.push(q);return;}
 // Preserve alternate wording and source conditions rather than overwriting evidence.
 if(!match.unit&&q.unit)match.unit=q.unit; // keep conditions, value wording and provenance as one set
 (match.alternates??=[]).push(q);
 };
 for(const p of list(v.parameters))add(p,'V1.3 专项');
 for(const p of list(old.parameters))add(p,'V1.2 功率资料');
 if(mos?.definitions)for(const p of mos.definitions)add(p,'原 MOSFET 专项');
 for(const p of list(d.params))add(p,'历史条目（补空）');
 const gatherRefs=[
 ...list(v.references),...list(old.references),
 ...list(v.models).map(m=>({title:m.part+' 原厂资料',manufacturer:m.manufacturer,url:m.source,revision:m.revision,locator:m.locator,scope:'代表型号'})),
 ...list(old.models).map(m=>({title:m.part+' 原厂资料',manufacturer:m.manufacturer,url:m.source,revision:m.revision,locator:m.locator,scope:'代表型号'})),
 ...list(v.characteristics).map(c=>({title:c.title,url:c.source,locator:c.locator,scope:'特性读图依据'})),...list(old.figures).map(c=>({title:c.title,url:c.source||c.url,locator:c.locator,scope:'旧结构图原厂依据'})),...list(v.figures).flatMap(f=>list(f.sourceRefs).map(url=>({title:f.title+' 图解依据',url,scope:'图解参考'}))),
 ...list(d.references).map(id=>refs[id]).filter(Boolean).map(r=>({...r,manufacturer:r.manufacturer||r.author,scope:r.scope||r.context})),
 ...list(mos?.references)
 ].filter(r=>typeof r?.url==='string'&&r.url.startsWith('https://'));
 const reference=unique(gatherRefs,sourceKey);
 const models=[];
 for(const m of [...list(v.models),...list(old.models),...list(mos?.models)]){
  const part=m.part||m.id||m.label;if(!part)continue;
  const manufacturer=m.manufacturer||'';
  const source=m.source||m.sourceURL||list(m.sources)[0]?.url||'';
  const saved={...m,part,manufacturer,source,specs:list(m.specs).map(x=>({...x,symbol:x.symbol||x.parameter||x.name,source:x.source||source}))};
  if(!saved.specs.length&&m.parameters&&typeof m.parameters==='object')saved.specs=Object.entries(m.parameters).flatMap(([symbol,rows])=>list(rows).map(q=>({symbol,value:[q.min!=null?'Min '+q.min:'',q.typ!=null?'Typ '+q.typ:'',q.max!=null?'Max '+q.max:''].filter(Boolean).join(' / ')+(q.unit?' '+q.unit:''),kind:q.dataType||q.verificationStatus,conditions:[q.temperature,q.testConditions].filter(Boolean).join('；'),locator:q.page?'p.'+q.page:'',source:q.sourceURL||source,raw:q})));
  const mk=v=>norm(str(v).split(/[（(]/)[0]);
  const match=models.find(x=>norm(x.part)===norm(saved.part)&&mk(x.manufacturer)===mk(manufacturer)&&(!x.revision||!m.revision||norm(x.revision)===norm(m.revision)));
  if(!match){models.push(saved);continue}
  match.specs=unique([...match.specs,...saved.specs],q=>[norm(q.symbol),norm(q.value),norm(q.kind),norm(q.conditions),norm(q.source),norm(q.locator)].join('|'));
  (match.alternates??=[]).push(m);
 }

 const terms=unique([englishName(d.id,d.en),...list(v.aliases),...list(v.applications).flatMap(a=>[a.title,a.role]),str(v.appearance?.packages),...records.flatMap(p=>[p.symbol,p.name]),...models.map(m=>m.part||m.label||m.id),...list(d.exampleModels)]);
 return {schemaVersion:1,parameters:records,references:reference,models,terms,lead:v.lead||old.summary||d.intro,confusion:v.confusion||'',applications:list(v.applications).length?v.applications:list(old.applications).map(a=>({title:str(a),role:''})),figureAssets:list(v.figures),gaps:list(v.gaps)};
}
export function mergeIndex(catalog,manifest){
 if(!manifest?.items)return catalog;
 for(const r of catalog.items){const q=manifest.items[r.id];if(!q)continue;r.knowledgeStatus=q.status;r.coverageV13=q.coverage;r.gapsV13=q.gaps||[];r.terms=unique([...list(r.terms),...list(q.terms)]);r.exampleModels=unique([...list(r.exampleModels),...list(q.modelNames)]);r.coverage={...r.coverage,...q.coverage,reference:Boolean(r.coverage?.reference||q.coverage.reference),sheet:Boolean(r.coverage?.sheet||q.coverage.verifiedModel),photos:Boolean(r.coverage?.photos||q.coverage.photo),section:Boolean(r.coverage?.section||q.coverage.schematic)};}
 return catalog;
}