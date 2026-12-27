import {applications} from './applications.mjs';
import {setScienceIndex,scienceIndex,getScience,enrichScienceCatalog,scienceNav,scienceQuality,sciencePage,bindScience} from './knowledge-v14/page.mjs?v=1.4.0';
import {effectiveData,mergeIndex,withCurveOverlay} from './knowledge-v13/effective.mjs?v=1.3.0';
import {devicePage as knowledgePage,supplement as knowledgeSupplement,bindKnowledge} from './knowledge-v13/page.mjs?v=1.3.0';
import {compareHtml as knowledgeCompare} from './knowledge-v13/compare.mjs?v=1.3.0';
import {powerCategory,powerGroups,isMosfet,enrichPowerCatalog,newQualityLabels,mosComparePresets} from './mosfet/index.mjs?v=1.1.0';
import {caps,groups,indexCaps,withCap,capSpecs} from './cap-parts.mjs';
import {resistorSpecs} from './res-parts.mjs';
import {parts,withPart,indexResistors,componentPage,bindComponent} from './res-ui.mjs?v=1.0.3';
import {profileHtml,specs,comparePlot} from './detail.mjs?v=1.0.4';
import {labels} from './illustrate.mjs';
import {CALC,calculate,defaults} from './calc.mjs';
import {PARAM,MOSPLUS,CAPPLUS,COMP} from './notes.mjs';
const $=id=>document.getElementById(id), main=$('main'), tree=$('tree'), nav=$('navPane'), mq=matchMedia('(max-width:680px)');
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foreign=x=>typeof x==='string'&&x.startsWith('https://')?E(x):'';
const local=x=>typeof x==='string'&&/^assets\/[a-zA-Z0-9_./%-]+$/.test(x)&&!x.includes('..')?E(x):'';
let browseMode='device';
let catalog, refs, knowledgeManifest, packageDb, packageSupplement, curveOverlay, photoOverlay, selected='M01', mode='all', page='device', request=0, drawer=false, active=null, cleanups=[], loaded=new Map(), open=new Set(), subopen=new Set();
const key='power-part-library/settings-v1';

const DRAFT='power-part-library/local-drafts-v1';
let localDrafts=[];
function mergeDrafts(payload,known){
 if(payload?.schemaVersion!==1||!Array.isArray(payload.devices)||payload.devices.length>80)throw Error('器件文件格式不符，需 schemaVersion:1 与 devices 数组（最多 80 条）');
 const q=new Set(),str=(x,m=1800)=>typeof x==='string'&&x.trim()&&x.length<=m;
 return payload.devices.map(x=>{
  if(!x||typeof x!=='object'||!/^U[A-Z0-9]{2,11}$/.test(x.id)||q.has(x.id)||known.has(x.id))throw Error('自定义 ID 应以 U 开头，不得重复或覆盖正式数据');
  if(!catalog.categories.includes(x.category)||!str(x.sub,80)||!str(x.name,100)||!str(x.en,140)||!str(x.intro)||!str(x.principle)||!str(x.equivalent))throw Error('缺少器件名称、已知分类或原理字段：'+x.id);
  if(!Array.isArray(x.params)||x.params.length<3||x.params.length>24||!x.params.every(p=>p&&str(p.name,80)&&str(p.note,500)))throw Error('至少填写 3 个参数及解释：'+x.id);
  q.add(x.id);
  return {id:x.id,category:x.category,sub:x.sub.trim(),name:x.name.trim(),en:x.en.trim(),intro:x.intro.trim(),principle:x.principle.trim(),equivalent:x.equivalent.trim(),params:x.params.map(p=>({name:p.name.trim(),note:p.note.trim()})),applications:str(x.applications,500)?x.applications.trim():'',engineering:str(x.engineering)?x.engineering.trim():'',origin:'本地导入，未审核',exampleModels:[],assets:{photos:[],package:[],internal:[],animations:[]},calc:[],references:[],related:[]};
 });
}
function applyDrafts(rows){
 catalog.items=catalog.items.filter(x=>x.origin!=='本地导入，未审核');for(const d of localDrafts)loaded.delete(d.id);
 localDrafts=rows;
 for(const d of rows){
  loaded.set(d.id,Promise.resolve({...d,effective:effectiveData(d,refs)}));
  catalog.items.push({id:d.id,category:d.category,sub:d.sub,name:d.name,en:d.en,origin:d.origin,exampleModels:[],terms:[...d.params.map(p=>p.name),d.applications],coverage:{photos:false,package:false,internal:false,animations:false,reference:false,application:false,calculator:false,selection:false}});
 }
}


const safeState=x=>({theme:x?.theme==='dark'?'dark':'light',stars:Array.isArray(x?.stars)?[...new Set(x.stars.filter(s=>typeof s==='string'&&/^[A-Z0-9]{2,10}$/.test(s)))].slice(0,500):[],recent:Array.isArray(x?.recent)?[...new Set(x.recent.filter(s=>typeof s==='string'&&/^[A-Z0-9]{2,10}$/.test(s)))].slice(0,30):[],compare:Array.isArray(x?.compare)?[...new Set(x.compare.filter(s=>typeof s==='string'&&/^[A-Z0-9]{2,10}$/.test(s)))].slice(0,4):[]});
let settings;try{settings=safeState(JSON.parse(localStorage.getItem(key)||'null'))}catch{settings=safeState(null)}
function save(){try{localStorage.setItem(key,JSON.stringify(settings))}catch{}}
function theme(){document.documentElement.dataset.theme=settings.theme;$('theme').textContent=settings.theme==='dark'?'浅色':'深色'}
theme();
async function get(path){const r=await fetch(path);if(!r.ok)throw Error('读取失败：'+path);return r.json()}
function row(id){return catalog.items.find(x=>x.id===id)}
function withApplications(d){
 const uses=!isMosfet(d.id)&&Array.isArray(d.powerKnowledge?.applications)&&d.powerKnowledge.applications.length?d.powerKnowledge.applications.join('、'):applications[d.id]||d.profile?.applications||d.example?.use||'';
 return {...d,applications:uses,profile:d.profile?{...d.profile,applications:uses}:d.profile};
}
async function withKnowledge(d){
 let knowledgeV13=null,mos=null;
 if(knowledgeManifest?.items?.[d.id]?.coverage?.v13Knowledge)knowledgeV13=withCurveOverlay(withCurveOverlay(await get('./knowledge-v13/data/'+d.id+'.json?v=1.3.0'),curveOverlay?.[d.id]),photoOverlay?.[d.id]);
 if(isMosfet(d.id)){const m=await import('./mosfet/data.mjs?v=1.1.0');mos={definitions:m.parameterDefinitions,models:Object.values(m.deviceModels).filter(x=>x.pageId===d.id),references:Object.entries(m.engineeringReferences).map(([title,url])=>({title,url,scope:'原有MOSFET专项资料'}))};}
 const apps=knowledgeV13?.applications?.map(x=>x.title).filter(Boolean).join('、')||d.applications;
 const packageLinks=(packageDb?.byDevice?.[d.id]||[]).map(id=>packageDb.packages.find(p=>p.id===id)).filter(Boolean).map(p=>({id:p.id,name:p.name}));
 const knowledgeV14=await getScience(d.id);
 const value={...d,applications:knowledgeV14?.applications?.map(x=>x.title).join('、')||apps,knowledgeV13,knowledgeV14,packageLinks};
 const effective=effectiveData(value,refs,mos);
 if(knowledgeV14){effective.applications=knowledgeV14.applications;effective.lead=knowledgeV14.intro;effective.figureAssets=[...effective.figureAssets,...(knowledgeV14.photos||[]),...(knowledgeV14.figures||[]).map(q=>({path:'knowledge-v14/diagrams/'+q.file,kind:q.type,title:q.caption,dataType:'定性教学图'})),...knowledgeV14.applications.filter(q=>q.diagram).map(q=>({path:'knowledge-v14/diagrams/'+q.diagram,kind:'application',title:q.title,caption:q.role,target:q.target,dataType:'教学电路图'}))];effective.terms=[...new Set([...effective.terms,...knowledgeV14.terms.map(x=>x.term)])];const seen=new Set(effective.references.map(x=>x.url+'|'+(x.locator||'')));for(const x of [...knowledgeV14.sources,...(knowledgeV14.photos||[]).map(q=>({url:q.sourceRefs?.[0],title:q.title,locator:q.caption,license:q.license}))]){const k=x.url+'|'+(x.locator||'');if(!seen.has(k)){seen.add(k);effective.references.push({...x,scope:'V1.4 科普与应用资料'});}}const current=scienceIndex()?.items?.[d.id];effective.gapsV13=effective.gaps;effective.gaps=(current?.gaps||[]).map(reason=>({kind:'V1.4 资源边界',reason}));}
 return {...value,effective};
}
function getDetail(i){if(!loaded.has(i))loaded.set(i,get('./data/'+i+'.json').then(withPart).then(withCap).then(withApplications).then(withKnowledge).catch(e=>{loaded.delete(i);throw e}));return loaded.get(i);}
function entry(id){return '<button class="treeEntry" type="button" data-id="'+E(id)+'" '+(id===selected&&page==='device'?'aria-current="true"':'')+'>'+E(row(id)?.name||id)+'</button>';}
function section(id,title,body){return '<section class="panel" id="'+id+'"><h2>'+title+'</h2>'+body+'</section>'}
const hint=s=>'<p class="muted caption">'+E(s)+'</p>';
const missing=s=>'<p class="warn">'+E(s)+'</p>';
function showDrawer(on){drawer=!!on&&mq.matches;document.body.classList.toggle('drawer',drawer);$('menu').setAttribute('aria-expanded',String(drawer));$('shade').hidden=!drawer;main.inert=drawer;if(drawer){if(document.activeElement!==$('query'))$('closeMenu').focus()}else if(mq.matches&&nav.contains(document.activeElement))$('menu').focus();}
$('menu').onclick=()=>showDrawer(!drawer);$('closeMenu').onclick=$('shade').onclick=()=>showDrawer(false);
mq.addEventListener('change',()=>showDrawer(false));
document.addEventListener('keydown',e=>{if(drawer&&e.key==='Escape')showDrawer(false);if(drawer&&e.key==='Tab'){const f=[...nav.querySelectorAll('button,summary,a')].filter(a=>a.getClientRects().length);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}});
const searchIndex=new WeakMap();
function ranked(){
 const q=$('query').value.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
 const order=mode==='history'?settings.recent:null;
 const hit=catalog.items.filter(x=>{
  if($('availability').value&&!x.coverage[$('availability').value])return false;
  if(mode==='stars'&&!settings.stars.includes(x.id))return false;
  if(mode==='history'&&!settings.recent.includes(x.id))return false;
  let txt=searchIndex.get(x);if(!txt){txt=[x.id,x.name,x.en,x.sub,x.category,applications[x.id]||'',...x.terms,...x.exampleModels,...(x.labs||[]),...(x.also||[])].join(' ').normalize('NFKC').toLowerCase();searchIndex.set(x,txt)}
  const compact=v=>v.replace(/[^a-z0-9一-龥]+/gi,'');
  if(q.length&&q.every(t=>compact(t)&&compact(txt).includes(compact(t))))return true;
  return q.every(t=>txt.includes(t));
 });
 if(order&&!q.length)hit.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
 return {hit,query:q.length>0};
}
function visiblePackages(){const q=$('query').value.normalize('NFKC').trim().toLowerCase().replace(/[^a-z0-9一-龥]+/g,'');return mode==='all'&&!$('availability').value?(packageDb?.packages||[]).filter(p=>!q||[p.name,p.formal,p.id].join(' ').normalize('NFKC').toLowerCase().replace(/[^a-z0-9一-龥]+/g,'').includes(q)):[]}
function drawTree(){
 if(!catalog)return;const scroll=nav.scrollTop,{hit,query}=ranked();
 $('count').textContent=hit.length+' / '+catalog.items.length+' 项';
 for(const id of ['all','stars','history'])$(id).setAttribute('aria-pressed',String(id===mode));
 for(const b of document.querySelectorAll('[data-v14-mode]'))b.setAttribute('aria-pressed',String(b.dataset.v14Mode===browseMode));
 if(browseMode!=='device'&&mode==='all'){const h=scienceNav(browseMode,hit,entry);if(h!==null){tree.innerHTML=h||hint('没有匹配器件。');const current=tree.querySelector('[aria-current=true]');if(current){const parent=current.closest('details');if(parent)parent.open=true;}nav.scrollTop=scroll;return}}
 const packs=visiblePackages();if(!hit.length&&!packs.length){tree.innerHTML=hint('没有匹配器件。');return}
 if(mode==='history'&&!query){tree.innerHTML=hit.map(x=>entry(x.id)).join('');nav.scrollTop=scroll;return}
 let html='';
 for(const cat of [powerCategory,...catalog.categories.filter(x=>x!==powerCategory)]){
   if(cat===powerCategory){
    const unique=hit.filter(x=>x.also?.includes(powerCategory)||x.category===powerCategory);
    if(!unique.length&&!packs.length)continue;
    html+='<details class="cat" data-cat="'+E(cat)+'" '+(query||open.has(cat)?'open':'')+'><summary>'+E(cat)+' · '+unique.length+'</summary>';
    for(const [sub,ids] of Object.entries(powerGroups)){
     const linked=unique.filter(x=>ids.includes(x.id)||x.category===cat&&x.sub===sub);
     if(!linked.length&&!(sub==='功率封装'&&packs.length))continue;
     const a=cat+'|'+sub;html+='<details class="sub" data-sub="'+E(a)+'" '+(query||subopen.has(a)?'open':'')+'><summary>'+E(sub)+(sub==='功率封装'?' · 11类':'')+'</summary>'+((sub==='功率封装')?packs.map(p=>'<a class="treeEntry k13-pack-entry" href="#package-'+E(p.id)+'" '+(page==='package'&&selected===p.id?'aria-current="true"':'')+'>'+E(p.name)+'</a>').join('')+linked.map(x=>entry(x.id)).join(''):linked.map(x=>entry(x.id)).join(''))+'</details>';
    }
    const drafts=unique.filter(x=>x.category===cat&&!Object.hasOwn(powerGroups,x.sub));
    if(drafts.length)html+='<details class="sub" open><summary>本地草稿</summary>'+drafts.map(x=>entry(x.id)).join('')+'</details>';
    html+='</details>';continue;
   }
  const hits=hit.filter(x=>x.category===cat),links=hit.filter(x=>x.also?.includes(cat));if(!hits.length&&!links.length)continue;
  html+='<details class="cat" data-cat="'+E(cat)+'" '+(query||open.has(cat)?'open':'')+'><summary>'+E(cat)+' · '+hits.length+'</summary>';
  const subs=new Set(hits.filter(x=>x.id!=='CC09').map(x=>x.sub));
  if(cat==='电容'){
   const order=groups.map(([name])=>name);
   for(const v of [...subs])if(!order.includes(v))order.push(v);
   subs.clear();for(const v of order)if(hits.some(x=>x.id!=='CC09'&&x.sub===v))subs.add(v);
  }
  for(const sub of subs){const z=hits.filter(x=>x.sub===sub&&x.id!=='CC09'),a=cat+'|'+sub;
   html+='<details class="sub" data-sub="'+E(a)+'" '+(query||subopen.has(a)?'open':'')+'><summary>'+E(sub)+'</summary>'+z.map(x=>entry(x.id)).join('')+'</details>';
  }if(hits.some(x=>x.id==='CC09'))html+=entry('CC09');
  if(links.length)html+='<details class="sub" '+(query?'open':'')+'><summary>跨类索引 ↗</summary>'+links.map(x=>entry(x.id)).join('')+'</details>';html+='</details>';
 }
 tree.innerHTML=html;
 if(!query)for(const d of tree.querySelectorAll('[data-cat],[data-sub]'))d.querySelector('summary').addEventListener('click',()=>{const set=d.dataset.cat?open:subopen,key=d.dataset.cat||d.dataset.sub;if(d.open)set.delete(key);else set.add(key)});
 nav.scrollTop=scroll;
}
function cleanup(){for(const f of cleanups.splice(0))try{f()}catch{}}
async function openPackage(id){
 if(!packageDb?.packages.some(p=>p.id===id))return;
 const token=++request;cleanup();page='package';selected=id;active=null;open.add(powerCategory);subopen.add(powerCategory+'|功率封装');drawTree();showDrawer(false);main.scrollTop=0;
 main.innerHTML=section('wait','加载封装资料',hint(id));
 try{const {packagePage}=await import('./power-knowledge/page.mjs?v=1.3.0');const supplement=packageSupplement;
 if(token!==request)return;main.innerHTML=packagePage(id,packageDb,{E,foreign,section,entry:i=>row(i)?entry(i):''},supplement);cleanups.push(bindKnowledge(main));}
 catch(e){if(token===request)main.innerHTML=section('wait','封装资料读取失败',missing(e.message))}
}

function paramsOf(d){
 const ns=new Map(d.params.map(p=>[p.name,p.note]));
 if(/^M\d+$/.test(d.id)||['S01','S02'].includes(d.id))for(const p of MOSPLUS)if(!ns.has(p))ns.set(p,'');
 if(d.category==='电容')for(const p of CAPPLUS)if((p!=='直流偏压'||d.id==='CC03')&&!ns.has(p)&&!([...ns.keys()].some(n=>({'容量':'电容量','容值':'电容量','纹波':'纹波电流'}[n]===p))))ns.set(p,'');
 return [...ns];
}
function paramsHtml(d){
 return paramsOf(d).map(([n,desc])=>{
 const p=parts[d.id]?resistorSpecs[n]:caps[d.id]?(capSpecs[n]||PARAM[n]):(n==='ESR'&&d.category==='频率器件'||n==='寿命'&&d.category!=='电容'||n==='ID'&&d.profile?.symbol!=='mos'||n==='RDS(on)'&&d.id==='EX17')?null:PARAM[n];
 const unit=d.params.find(p=>p.name===n)?.unit;
 if(!p)return '<details class="param"><summary>'+E(n)+(unit?' <small>'+E(unit)+'</small>':'')+'</summary><div class="callout">'+E(desc||'该参数须按具体型号及使用工况核对。')+'</div>'+ (parts[d.id]||caps[d.id]?'':hint('尚无对应料号的完整测试曲线。'))+'</details>';
 return '<details class="param"><summary>'+E(n)+' <small>'+E(p.unit)+'</small></summary><dl><dt>定义</dt><dd>'+E(p.meaning)+'</dd><dt>测试条件</dt><dd>'+E(p.test)+'</dd><dt>公式 / 读法</dt><dd>'+E(p.formula)+'</dd><dt>设计影响</dt><dd>'+E(p.impact)+'</dd></dl>'+hint('保证值、温度曲线和实物标准以所选料号为准。')+'</details>';
 }).join('');
}
function photo(a){const path=local(a.path);if(!path)return '';return '<figure class="resource photo '+(a.kind==='section'?'structure':'')+'"><img loading="lazy" src="'+path+'" alt="'+E(a.title)+'"><figcaption>'+E(a.title)+'<br>'+credit(a)+'</figcaption></figure>'}
function credit(a){return '<small class="caption">'+E(a.author||a.attribution||'')+' · '+(foreign(a.licenseUrl)?'<a target="_blank" rel="noreferrer" href="'+foreign(a.licenseUrl)+'">'+E(a.license)+'</a>':E(a.license))+' · '+E(a.changes||'')+' '+(foreign(a.source)?'<a target="_blank" rel="noreferrer" href="'+foreign(a.source)+'">出处与许可</a>':'')+'</small>'}
function refList(d){return d.references.map(id=>refs[id]).filter(Boolean);}
function refLink(r){return '<a target="_blank" rel="noreferrer" href="'+foreign(r.url)+'">'+E(r.title)+'</a> <small>'+E(r.author)+' · '+E(r.type)+'</small>'}
async function deviceHtml(d){
 const photoHTML=d.assets.photos.map(photo).join('');
 const uses=d.applications?'<div class="uses"><strong>应用场景：</strong><span>'+d.applications.split('、').map((v,i,all)=>'<span class="useItem">'+E(v)+(i+1<all.length?'、':'')+'</span>').join('')+'</span></div>':'';
 const intro='<section class="panel" id="intro"><p class="muted">'+E(d.category+' / '+d.sub+' / '+d.id)+'</p><h1>'+E(d.name)+'</h1><p>'+E(d.en)+'</p>'+uses+(d.origin==='本地导入，未审核'?missing('本地导入条目，未审核，不进入正式数据库。'):'')+'<div class="row actions"><button id="favorite">'+(settings.stars.includes(d.id)?'★ 已收藏':'☆ 收藏')+'</button><button id="compareAdd">'+(settings.compare.includes(d.id)?'已加入对比':'加入对比')+'</button></div><div class="quick">'+[['detail','详细'],['parameters','参数'],['models','3D'],['motion','动画'],['application','应用'],['design','选型与计算'],['references','来源']].map(([a,b])=>'<button data-jump="'+a+'">'+b+'</button>').join('')+'</div>'+profileHtml(d,E,photoHTML)+'</section>';
 const details=section('detail','详细介绍','<p>'+E(d.principle)+'</p>'+(d.example?'<p>'+E(d.example.detail)+'</p>':'')+(d.profile?'<p><b>结构与工艺　</b>'+E(d.profile.process)+'</p>':'')+'<div class="callout"><strong>简化等效　</strong>'+E(d.equivalent)+'</div>');
 const ps=section('parameters','关键参数',specs(d,E)+paramsHtml(d));
 const models=section('models','3D 外观、内部结构与爆炸图',
  (d.assets.package.length?d.assets.package.map((a,i)=>'<div class="resource"><strong>'+E(a.title)+'</strong><p>'+credit(a)+'</p><button data-model="'+i+'">加载外观模型</button><div id="mod'+i+'"></div></div>').join(''):missing('暂无已核实的外观 3D 文件。'))+
  (d.assets.section||[]).map(photo).join('')+hint('内部 3D 和内部爆炸图待补。外观模型仅供封装识别。')+
  (refList(d).some(r=>r.type==='技术资料')?hint('原厂结构图可通过本页「参考资料」查阅；无再发布许可的不搬进项目。'):''));
 const anim=section('motion','动态工作原理',(d.labs?.length?'<div id="lab"><button id="labOpen">打开交互实验</button></div>':'')+(d.assets.animations.length?d.assets.animations.map((a,i)=>'<div class="resource"><strong>'+E(a.title)+'</strong><p>'+E(a.scope)+'</p><p>'+credit(a)+'</p><button data-motion="'+i+'">载入原始动画</button><div id="anim'+i+'"></div></div>').join(''):d.labs?.length?'':hint('暂无已核实许可的对应动画。')));
 const rr=refList(d);
 const ap=section('application','实际应用电路',rr.filter(r=>['应用手册','参考设计'].includes(r.type)||r.id==='relay'||r.id==='ldo').length?rr.filter(r=>['应用手册','参考设计'].includes(r.type)||r.id==='relay'||r.id==='ldo').map(r=>'<div class="callout"><strong>'+refLink(r)+'</strong><p>'+E(r.context)+'</p>'+hint(r.limit)+'</div>').join(''):missing('暂无此条目的已核原厂应用案例。'));
 const selection=section('design','器件选型与可靠性',
  (d.engineering?'<p>'+E(d.engineering)+'</p>':'')+
  (d.profile?'<div class="callout"><strong>排查方法　</strong>'+E(d.profile.check)+'</div>':'')+
  (d.exampleModels.length?hint('关联型号　'+d.exampleModels.join('、')+'，详见参考资料。'):parts[d.id]||caps[d.id]?'':hint('独立三温曲线、定量降额、故障案例或寿命数据如无证据，保持缺失状态。'))+
  (d.calc.length?'<h3>设计计算</h3>'+d.calc.map(key=>'<details class="calcBlock" data-calc="'+key+'"><summary>'+E(CALC[key].name)+'</summary><div class="calcHost"></div></details>').join(''):parts[d.id]?'<button data-jump="rCalc">打开特性计算</button>':hint('无已验证的专属计算器。')));
 const sources=section('references','参考资料',rr.length?rr.map(r=>'<p>'+refLink(r)+'<br>'+E(r.rights)+'</p>').join(''):missing('该条目尚未逐项核对原厂规格书、SPICE 和参考设计。'));
 const related=section('related','关联器件',[...new Set([...(d.related||[]),...(d.powerKnowledge?.related||[]),...(d.knowledgeV13?.related||[])])].filter(i=>row(i)).map(i=>entry(i)).join('')||hint('暂无关联条目。'));
 const h13={profile:profileHtml(d,E,''),photoHTML,favorite:settings.stars.includes(d.id),compared:settings.compare.includes(d.id),legacyDetails:details,ps,models,anim,ap,selection,sources,related};
 const wrap=markup=>d.knowledgeV13?knowledgeSupplement(d,h13,markup):markup;
 if(d.knowledgeV13&&!isMosfet(d.id)&&d.id!=='I03'&&!parts[d.id]&&!caps[d.id])return knowledgePage(d,h13);
 if(isMosfet(d.id)){
  const {devicePage}=await import('./mosfet/page.mjs?v=1.1.0');
  return wrap(devicePage(d,{photo,favorite:settings.stars.includes(d.id),compared:settings.compare.includes(d.id),legacyDetails:details,ps,models,anim,ap,selection,sources,related}));
 }
 if(d.id==='I03'){
  const {devicePage}=await import('./power-knowledge/igbt-sample.mjs?v=1.3.0');
  return wrap(devicePage(d,h13));
 }
 if(d.powerKnowledge&&!isMosfet(d.id)){
  const {devicePage}=await import('./power-knowledge/page.mjs?v=1.2.0');
  return devicePage(d,{E,foreign,section,entry:id=>row(id)?entry(id):'',photoHTML,favorite:settings.stars.includes(d.id),compared:settings.compare.includes(d.id),legacyDetails:details,ps,models,anim,ap,selection,sources});
 }
 if(parts[d.id]||caps[d.id])return wrap(componentPage(d,{intro,ps,models,anim,ap,selection,sources,related,hasApp:rr.some(r=>['应用手册','参考设计'].includes(r.type)),profile:profileHtml(d,E,photoHTML)}));
 return intro+details+ps+models+anim+ap+selection+sources+related;
}
function press(id,status){const b=$(id);if(b)b.setAttribute('aria-pressed',String(status));}
async function openDevice(id,opts={}){
 if(!row(id))return;if(!ranked().hit.some(x=>x.id===id)){$('query').value='';$('availability').value='';mode='all';}const token=++request;cleanup();selected=id;page='device';active=null;
 const r=row(id);open.add(r.category);subopen.add(r.category+'|'+r.sub);if(isMosfet(id)){open.add(powerCategory);subopen.add(powerCategory+'|Si MOSFET');}
 settings.recent=[id,...settings.recent.filter(s=>s!==id)].slice(0,30);save();if(!opts.noHash)history[location.hash&&location.hash!=='#'+id?'pushState':'replaceState'](null,'','#'+id);
 drawTree();main.innerHTML=section('wait','正在载入',hint(r.name));main.scrollTop=0;
 showDrawer(false);
 try{const d=await getDetail(id);if(token!==request)return;const markup=await deviceHtml(d);if(token!==request)return;active=d;main.innerHTML=d.knowledgeV14?sciencePage(d,d.knowledgeV14,markup,{favorite:settings.stars.includes(d.id),compared:settings.compare.includes(d.id)}):markup;bind(d,token);if(isMosfet(id)){const {bindPage}=await import('./mosfet/page.mjs?v=1.1.0');if(token===request)cleanups.push(bindPage(main.querySelector('.mosfet-page'),id,main));}else if(id==='I03'){const {bindPage}=await import('./power-knowledge/igbt-sample.mjs?v=1.3.0');if(token===request)cleanups.push(bindPage(main.querySelector('.igbt-sample')));}}
 catch(e){if(token===request)main.innerHTML=section('wait','器件载入失败',missing(e.message)+'<button data-id="'+E(id)+'">重试</button>');}
}
function bind(d,token){
 cleanups.push(bindKnowledge(main));
 if(d.knowledgeV14)cleanups.push(bindScience(main));
 if(parts[d.id]||caps[d.id])cleanups.push(bindComponent(d));
 for(const img of main.querySelectorAll('img'))img.onerror=()=>{img.replaceWith(document.createTextNode('图片读取失败，可用下方出处核对。'))};
 if($('lab')){
  const host=$('lab'),button=$('labOpen');
  let started=false;
  const loadLab=async()=>{if(started)return;started=true;button.textContent='加载实验中…';
   try{const {mountLab}=await import('./lab.mjs');if(request===token)cleanups.push(mountLab(host,d.labs))}
   catch{if(request===token){started=false;button.textContent='重试加载实验'}}};
  button.onclick=loadLab;
  const obs=new IntersectionObserver(([ent])=>{if(ent.isIntersecting){obs.disconnect();loadLab()}},{root:main,rootMargin:'200px'});
  obs.observe(host);cleanups.push(()=>obs.disconnect());
 }
 const offscreen=new IntersectionObserver(entries=>{for(const t of entries){const b=t.target.querySelector('[data-open=yes]');if(!t.isIntersecting&&b)b.click()}},{root:main,rootMargin:'450px'});
 for(const r of main.querySelectorAll('#models .resource,#motion .resource'))offscreen.observe(r);
 cleanups.push(()=>offscreen.disconnect());

 $('favorite').onclick=()=>{const i=settings.stars.indexOf(d.id);if(i<0)settings.stars.push(d.id);else settings.stars.splice(i,1);save();$('favorite').textContent=settings.stars.includes(d.id)?'★ 已收藏':'☆ 收藏';drawTree();};
 $('compareAdd').onclick=()=>{const i=settings.compare.indexOf(d.id);if(i<0){if(settings.compare.length>=4){$('compareAdd').textContent='已选满 4 项';return}settings.compare.push(d.id)}else settings.compare.splice(i,1);save();$('compareAdd').textContent=settings.compare.includes(d.id)?'已加入对比':'加入对比'};
 for(const b of main.querySelectorAll('[data-jump]'))b.onclick=()=>{const x=$(b.dataset.jump);if(x){for(let a=x.parentElement;a&&a!==main;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;main.scrollTop+=x.getBoundingClientRect().top-main.getBoundingClientRect().top;}};
 for(const p of main.querySelectorAll('.calcBlock'))p.ontoggle=()=>{if(p.open&&!p.dataset.ready){p.dataset.ready='yes';mountCalc(p.querySelector('.calcHost'),p.dataset.calc)}};
 for(const b of main.querySelectorAll('[data-motion]'))b.onclick=async()=>{const n=Number(b.dataset.motion),host=$('anim'+n),a=d.assets.animations[n];if(!a||!local(a.path))return;if(b.dataset.open){b.dispose?.();b.dataset.open='';host.replaceChildren();b.textContent='载入原始动画';return}sweepAssets();b.disabled=true;try{const m=await import('./gif.mjs');if(token!==request)return;b.dispose=m.mountGif(host,a);b.dataset.open='yes';b.textContent='关闭动画';}finally{b.disabled=false}};
 for(const b of main.querySelectorAll('[data-model]'))b.onclick=async()=>{const n=Number(b.dataset.model),host=$('mod'+n),a=d.assets.package[n];if(!a||!local(a.path))return;if(b.dataset.open){b.dispose?.();b.dataset.open='';host.replaceChildren();b.textContent='加载外观模型';return;}sweepAssets();b.disabled=true;try{const m=await import('./model.mjs');if(token!==request)return;const fn=await m.mountModel(host,a);if(token!==request){if(typeof fn==='function')fn();return;}b.dispose=typeof fn==='function'?fn:null;b.dataset.open='yes';b.textContent='关闭外观模型';}catch(e){if(token===request)host.innerHTML=missing('模型载入失败：'+e.message)}finally{b.disabled=false}};
 function sweepAssets(){for(const b of main.querySelectorAll('button[data-open=yes]'))b.click()}
 cleanups.push(sweepAssets);
}
const fmt=n=>Number(n).toLocaleString('zh-CN',{maximumSignificantDigits:5});
function mountCalc(host,key){
 const c=CALC[key];if(!c)return;
 host.innerHTML='<div class="callout"><p>'+E(c.formula)+'</p><p class="caption muted">'+E(c.limit)+'</p></div><div class="calcInputs">'+c.fields.map(q=>'<label>'+E(q.label+' · '+q.unit)+'<input inputmode="decimal" type="number" step="any" name="'+q.key+'" value="'+q.v+'" min="'+q.min+'"'+(Number.isFinite(q.max)?' max="'+q.max+'"':'')+'></label>').join('')+'</div><div class="calcResult" aria-live="polite"></div>';
 const inputs=[...host.querySelectorAll('input')],out=host.querySelector('.calcResult');
 const update=()=>{
  const x=Object.fromEntries(inputs.map(i=>[i.name,i.value]));const ans=calculate(key,x);
  if(!ans){out.innerHTML=missing('输入超出适用范围或参数不完整。');return;}
  const [label,[_,unit]]=Object.entries(ans)[0],q=c.fields.find(f=>f.key===({life:'t',resistor:'i',mos:'i',ldo:'i',cap:'i',core:'p',magnet:'i',boot:'q',diode:'i'}[key]))||c.fields[0];const center=Number(x[q.key]);
  const seq=Array.from({length:13},(_,j)=>{const z=Math.max(q.min,Math.min(q.max,center+Math.max(.1,Math.abs(center))*(-.35+.7*j/12)));const a=calculate(key,{...x,[q.key]:z});return a?[z,a[label][0]]:null}).filter(Boolean).filter((v,i,all)=>!i||all[i-1][0]!==v[0]);
  let curve='';
  if(seq.length>1&&seq.some(v=>v[1]!==seq[0][1])&&!['ns','np','n'].includes(q.key)){const ys=seq.map(a=>a[1]),min=Math.min(...ys),max=Math.max(...ys),span=max-min||1;const pts=ys.map((yy,j)=>(48+275*(seq[j][0]-seq[0][0])/(seq.at(-1)[0]-seq[0][0]))+','+(88-60*(yy-min)/span)).join(' ');
    curve='<svg class="spark" viewBox="0 0 360 117" role="img" aria-label="'+E(label+'随'+q.label+'变化')+'"><path d="M48 20V89H334" stroke="currentColor" fill="none" opacity=".6"/><text text-anchor="end" x="44" y="32">'+fmt(max)+'</text><text text-anchor="end" x="44" y="88">'+fmt(min)+'</text><polyline points="'+pts+'" stroke="currentColor" fill="none" stroke-width="2"/><text x="38" y="15">'+E(label+' / '+unit)+'</text><text x="38" y="106">'+fmt(seq[0][0])+'</text><text x="176" y="106" text-anchor="middle">'+E(q.label)+' / '+E(q.unit)+'</text><text x="332" y="106" text-anchor="end">'+fmt(seq.at(-1)[0])+'</text></svg>';}
  out.innerHTML='<p class="caption">代入　'+c.fields.map(q=>E(q.label)+' '+fmt(x[q.key])+E(q.unit)).join(' · ')+'</p><div class="table"><table><tbody>'+Object.entries(ans).map(([name,[n,u]])=>'<tr><td>'+E(name)+'</td><td>'+fmt(n)+' '+E(u)+'</td></tr>').join('')+'</tbody></table></div>'+curve;
 };
 for(const i of inputs)i.addEventListener('input',update);update();
}
async function comparisons(){
 if(location.hash!=='#compare')history.pushState(null,'','#compare');
 const token=++request;cleanup();page='compare';active=null;drawTree();showDrawer(false);main.scrollTop=0;main.innerHTML=section('comparison','器件对比',hint('载入中'));
 try{
 const active=await Promise.all(settings.compare.filter(row).map(getDetail));if(token!==request)return;
 const buttons=COMP.filter(c=>c.ids.filter(row).length>1).map((c,i)=>'<button data-set="'+E(c.ids.join(','))+'">'+E(c.label)+'</button>').join('');
 const science=active.filter(x=>x.knowledgeV14).map(x=>'<div class="v14-reading"><b>'+E(x.name)+'</b>'+x.knowledgeV14.compare.filter(c=>active.some(k=>k.id===c.id)).map(c=>'<p>'+E(row(c.id)?.name||c.id)+'：'+E(c.difference)+'</p>').join('')+'</div>').join('');
 const details=(science?'<h3>V1.4 结构、特性和用途差异</h3>'+science:'')+knowledgeCompare(active);
 main.innerHTML=section('comparison','器件对比','<p>点器件详情的「加入对比」，最多 4 项，也可选预设。</p><div class="row">'+buttons+'</div>'+details+comparePlot(active)+hint('定量对比必须使用相同温度、电压、电流、驱动及测试条件。本页不对缺失成本、曲线或可靠性数据排名。'))+section('mosCompare','MOSFET 专项对比','<button id="openMosCompare">加载专项结构与型号对比</button><div id="mosCompareHost"></div>');
 $('openMosCompare').onclick=async()=>{const b=$('openMosCompare'),h=$('mosCompareHost');b.disabled=true;try{const {mountCompare}=await import('./mosfet/data.mjs');if(token!==request)return;if(!document.querySelector('link[data-mos-eng]')){const style=document.createElement('link');style.rel='stylesheet';style.href='./mosfet/engineering.css?v=1.1.0';style.dataset.mosEng='true';document.head.append(style);}const fn=mountCompare(h,{id:active.find(r=>isMosfet(r.id))?.id||'M01',model:null});if(typeof fn==='function')cleanups.push(fn);b.hidden=true;}catch(e){if(token===request){h.textContent='专项对比读取失败：'+e.message;b.disabled=false;}}};
 }catch(e){if(token===request)main.innerHTML=section('comparison','对比读取失败',missing(e.message))}
}
function download(name,value){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function quality(){
 if(location.hash!=='#quality')history.pushState(null,'','#quality');
 ++request;cleanup();page='quality';active=null;drawTree();showDrawer(false);const fs={...labels,calculator:'含计算工具',section:'结构图（含教学图）',...newQualityLabels};const n=catalog.items.length;
 const ck=knowledgeManifest?.coverage||{},keys13={v13Knowledge:'V1.3 专项内容（已写入）',localFigure:'本页新增图解',externalFigure:'原厂图位或外链图（非本地图）',photo:'实际实物照片',teachingFigure:'定性教学图',manufacturerDataPoints:'原厂表值点图（A类）',manufacturerDigitizedCurve:'原厂特性曲线读点（B类）',manufacturerCurve:'原厂表值/曲线综合覆盖',verifiedModel:'具具体型号实参',reference:'有可查资料来源',characteristicGraph:'本地特性图/时序图'};
 const progress13='<div class="k13-coverage-grid">'+Object.entries(keys13).map(([k,name])=>'<div><b>'+Number(ck[k]||0)+' / '+Number(knowledgeManifest?.total||180)+'</b>'+E(name)+'</div>').join('')+'</div><p class="caption muted">其中原厂曲线不包含纯定性教学图；外链资料不算本地图；新图数量不等于真实照片。预览期间状态以实际文件及页面核验为准。</p><details><summary>V1.3 逐器件核心问题、缺口与状态</summary><div class="table"><table><thead><tr><th>器件</th><th>核心问题</th><th>状态</th><th>缺口</th></tr></thead><tbody>'+catalog.items.filter(x=>knowledgeManifest?.items?.[x.id]).map(x=>{const q=knowledgeManifest.items[x.id];return '<tr><td>'+entry(x.id)+'</td><td>'+E(q.question)+'</td><td>'+E(q.status)+'</td><td>'+E((q.gaps||[]).map(g=>g.kind+'：'+g.reason).join('；'))+'</td></tr>'}).join('')+'</tbody></table></div></details>';
 main.innerHTML=section('quality','内容完整度与资源缺口','<p><strong>'+n+' 项</strong>器件（含本地草稿时亦计入）具备独立简介、原理与简化等效内容；下面按证据覆盖统计。V1.1 MOSFET 专项历史基线为5个具体型号、12种曲线模式，共60个组合。V1.3新增型号及资料覆盖见下方。其中15种有 B 类原厂曲线人工取点，23种另有 A 类离散原始表数据（合计38/60有 A 或 B）；实测 C 类 0，新真实内部3D 0。教学曲线不计作实测/原厂数据。</p>'+scienceQuality(catalog,entry)+progress13+'<div class="table"><table><thead><tr><th>内容</th><th>已覆盖</th><th>待补 / 适用范围</th></tr></thead><tbody>'+Object.entries(fs).map(([k,v])=>{const mos=k.startsWith('mos'),a=catalog.items.filter(r=>r.coverage[k]).length;return '<tr><td>'+v+'</td><td>'+a+(mos?'/7（'+(a/7*100).toFixed(1)+'%）':'')+'</td><td>'+((mos?7:n)-a)+(mos?'（本轮仅7种 Si MOSFET）':'')+'</td></tr>'}).join('')+'</tbody></table></div>'+
 '<div class="row"><button id="exportSettings">导出收藏与偏好</button><button id="importSettings">导入收藏与偏好</button><button id="exportIndex">导出器件索引</button><button id="exportDb">导出完整器件数据</button><button id="exportDrafts">导出本地器件</button><button id="importDrafts">导入本地器件</button><input id="draftFile" type="file" accept=".json,application/json" hidden><input id="prefFile" type="file" accept=".json,application/json" hidden></div><p id="prefState" role="status" class="muted"></p><details><summary>按器件查看缺失项目</summary><div class="table"><table><tbody>'+catalog.items.map(r=>'<tr><td>'+entry(r.id)+'</td><td>'+Object.keys(fs).filter(k=>!r.coverage[k]&&(!k.startsWith('mos')||isMosfet(r.id))).map(k=>fs[k]).join('、')+'</td></tr>').join('')+'</tbody></table></div></details>');
 $('exportSettings').onclick=()=>download('器件库偏好.json',{schemaVersion:1,settings});
 $('exportIndex').onclick=()=>download('电子器件索引.json',catalog);
 $('exportDb').onclick=async()=>{try{const devices=await Promise.all(catalog.items.map(r=>getDetail(r.id)));const pm=await import('./mosfet/data.mjs');download('电子器件数据库.json',{schemaVersion:1,devices,references:refs,knowledgeV13:{schemaVersion:1,coverage:knowledgeManifest?.coverage,items:knowledgeManifest?.items,packageData:{...packageDb,supplement:packageSupplement}},knowledgeV14:{schemaVersion:1,manifest:scienceIndex()},semiconductor:{schemaVersion:1,definitions:pm.parameterDefinitions,models:pm.deviceModels,sources:pm.engineeringReferences}});}catch(e){$('prefState').textContent='数据库导出失败：'+e.message}};
 $('exportDrafts').onclick=()=>download('本地器件草稿.json',{schemaVersion:1,devices:localDrafts});
 $('importDrafts').onclick=()=>$('draftFile').click();
 $('draftFile').onchange=async()=>{const f=$('draftFile').files[0];if(!f)return;try{if(f.size>500000)throw Error('文件超过 500 KB');const rows=mergeDrafts(JSON.parse(await f.text()),new Set(catalog.items.filter(c=>c.origin!=='本地导入，未审核').map(c=>c.id)));
 localStorage.setItem(DRAFT,JSON.stringify({schemaVersion:1,devices:rows}));applyDrafts(rows);quality();$('prefState').textContent='已导入 '+rows.length+' 条本地器件；正式库未改动。';}catch(e){$('prefState').textContent='未更改本地器件：'+e.message}};

 $('importSettings').onclick=()=>$('prefFile').click();
 $('prefFile').onchange=async()=>{const f=$('prefFile').files[0];if(!f)return;try{if(f.size>100000)throw Error('文件过大');const x=JSON.parse(await f.text());if(x.schemaVersion!==1||typeof x.settings!=='object'||!x.settings)throw Error('偏好版本或格式不符');settings=safeState(x.settings);save();theme();drawTree();$('prefState').textContent='偏好已导入。';}catch(e){$('prefState').textContent='未更改偏好：'+e.message}};
 main.scrollTop=0;
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.id)openDevice(b.dataset.id);
 if(b.dataset.set){settings.compare=b.dataset.set.split(',').slice(0,4);save();comparisons();}
 if(b.dataset.remove){settings.compare=settings.compare.filter(x=>x!==b.dataset.remove);save();comparisons();}});
for(const b of document.querySelectorAll('[data-v14-mode]'))b.onclick=()=>{browseMode=b.dataset.v14Mode;mode='all';drawTree()};
for(const id of ['all','stars','history'])$(id).onclick=()=>{mode=id;if(id==='all'){$('query').value='';$('availability').value=''}drawTree()};
$('availability').onchange=drawTree;
$('workbench').onclick=experiments;
async function experiments(){
 const token=++request;cleanup();page='experiments';active=null;
 if(location.hash!=='#labs')history.pushState(null,'','#labs');
 drawTree();showDrawer(false);main.scrollTop=0;
 main.innerHTML=section('labPage','工程实验室',hint('正在加载本地电路模型…'));
 try{
  const {mountLab}=await import('./lab.mjs');
  if(token!==request)return;
  const keys=['dab','buck','boost','tank','llc','cllc','gate','rc','rl','rect','ntc','amp'];
  main.innerHTML=section('labPage','工程实验室',hint('调节滑杆查看计算波形。所有初始数字均为可修改的工程假设。')+'<div id="lab"></div><h3>关联器件</h3><div id="labDevices" class="row"></div>')+section('mosSwitchLab','MOSFET 感性负载双脉冲实验','<button id="openMosSwitching">加载双脉冲交互实验</button><div id="mosSwitchHost"></div>');
  const host=$('lab');
   cleanups.push(mountLab(host,keys));
   $('openMosSwitching').onclick=async()=>{
    const button=$('openMosSwitching'),node=$('mosSwitchHost');button.disabled=true;
    try{const {mountSwitching}=await import('./mosfet/switching.mjs?v=1.1.0');if(token!==request)return;const fn=mountSwitching(node,{id:'M01',model:null});if(typeof fn==='function')cleanups.push(fn);button.hidden=true;}
    catch(e){if(token===request){node.textContent='实验载入失败：'+e.message;button.disabled=false;}}
   };
  function links(){
   const current=host.querySelector('[data-key][aria-pressed=true]').dataset.key;
   $('labDevices').innerHTML=catalog.items.filter(x=>x.labs?.includes(current)).map(x=>entry(x.id)).join('');
  }
  host.addEventListener('click',e=>{if(e.target.closest('[data-key]'))links()});links()
 }catch(e){if(token===request)main.innerHTML=section('labPage','实验读取失败',missing(e.message))}
}
let seek;$('query').addEventListener('input',()=>{clearTimeout(seek);$('availability').value='';mode='all';seek=setTimeout(()=>{mode='all';drawTree();if(mq.matches)showDrawer(!!$('query').value.trim());},85);});
$('query').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&catalog){clearTimeout(seek);const h=ranked().hit;if(h.length)openDevice(h[0].id);else if(visiblePackages().length)location.hash='package-'+visiblePackages()[0].id}});
$('compareNav').onclick=comparisons;$('qualityNav').onclick=quality;
$('theme').onclick=()=>{settings.theme=settings.theme==='dark'?'light':'dark';save();theme()};
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(!catalog)return;if(id==='labs')experiments();else if(id==='quality')quality();else if(id==='compare')comparisons();else if(id.startsWith('package-'))openPackage(id.slice(8));else if(row(id))openDevice(id,{noHash:true})});
(async()=>{try{
 [catalog,refs,knowledgeManifest,packageDb,curveOverlay,photoOverlay]=await Promise.all([get('./catalog.json'),get('./reference.json'),get('./knowledge-v13/manifest.json?v=1.3.0'),get('./power-knowledge/packages.json'),get('./knowledge-v13/curve-overlay.json'),get('./knowledge-v13/photo-overlay.json')]);
 packageSupplement=knowledgeManifest?.packagesSupplement?await get('./knowledge-v13/packages-supplement.json'):null;
 indexResistors(catalog,refs);
   indexCaps(catalog,refs);
  enrichPowerCatalog(catalog);mergeIndex(catalog,knowledgeManifest);
   setScienceIndex(await get('./knowledge-v14/manifest.json?v=1.4.0'));enrichScienceCatalog(catalog);
  COMP.push(...mosComparePresets);
   COMP.push({label:'Si MOSFET / IGBT / SiC / GaN',ids:['M02','I03','S01','N01']},{label:'普通 / 快恢复 / 硅肖特基 / SiC二极管',ids:['D01','D02','D04','D05']},{label:'陶瓷 / 薄膜 / 铝电解',ids:['CC03','CF02','C02']},{label:'液态 / 固态 / 混合电解',ids:['C02','CC04','CC05']},{label:'电感 / 变压器 / 耦合 / 共模',ids:['LM03','EX05','EX09','EX10']},{label:'电磁 / 磁保持 / 固态继电器',ids:['RY02','RY03','EX16']},{label:'TVS / MOV / GDT',ids:['F01','F02','F03']},{label:'光耦 / 数字隔离器 / 隔离驱动器',ids:['OC01','OC08','V03']},{label:'LDO / Buck / Boost',ids:['PM02','PM03','PM04']});
 COMP.push({label:'Ⅰ 类 / Ⅱ 类陶瓷',ids:['CC02','CC03']},{label:'PET / PP / PPS 薄膜',ids:['CF01','CF02','CF03']},{label:'安规 X / Y',ids:['CF05','CF06']},{label:'二氧化锰钽 / 聚合物钽',ids:['CC07','CC08']});
 try{const d=localStorage.getItem(DRAFT);if(d)applyDrafts(mergeDrafts(JSON.parse(d),new Set(catalog.items.map(c=>c.id))));}catch{}
 const v=await get('./version.json').catch(()=>({version:'1.0.0'}));$('version').textContent='v'+v.version;
 const id=location.hash.slice(1);if(id==='labs')return experiments();if(id==='quality')return quality();if(id==='compare')return comparisons();if(id.startsWith('package-'))return openPackage(id.slice(8));await openDevice(row(id)?id:row('M01')?'M01':catalog.items[0].id);const initialSection=new URLSearchParams(location.search).get('section');if(/^(?:[1-9]|10)$/.test(initialSection||''))requestAnimationFrame(()=>{const e=$('v14-'+initialSection);if(e)main.scrollTop+=e.getBoundingClientRect().top-main.getBoundingClientRect().top;});
 }catch(e){main.innerHTML=section('error','无法载入器件目录',missing(e.message)+hint('请启动本地 Web 服务，而不是从文件预览直接打开应用。'))}
})();
