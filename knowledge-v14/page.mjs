import {englishName} from '../knowledge-v13/english-names.mjs';
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=x=>Array.isArray(x)?x:[];
const p=x=>x?'<p>'+E(x)+'</p>':'';
const validId=x=>/^[A-Z][A-Z0-9]{1,11}$/.test(x||'');
const asset=x=>typeof x==='string'&&/^assets\/[A-Za-z0-9_./%-]+$/.test(x)&&!x.includes('..');
const diagram=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]*\.svg$/i.test(x);
const H=(x,t)=>/^https:\/\//.test(x||'')?'<a href="'+E(x)+'" target="_blank" rel="noopener noreferrer">'+E(t||'查看来源')+'</a>':'';
const navLink=(id,name)=>validId(id)?'<button type="button" class="v14-link" data-id="'+E(id)+'">'+E(name||id)+' ↗</button>':'';
const dedup=(arr,k)=>{const seen=new Set();return arr.filter(x=>{const key=k(x);if(!key||seen.has(key))return false;seen.add(key);return true;})};
const section=(i,t,body)=>'<section class="panel v14-section" id="v14-'+i+'"><h2><span class="v14-number">'+String(i).padStart(2,'0')+'</span>'+E(t)+'</h2>'+body+'</section>';
const titles=['快速认识','外观与识别','内部结构','工作原理','同类器件区别','典型应用','关键参数','特性曲线','常见疑问','关联器件与原厂资料'];
const captions=(f)=>[f.caption,f.dataType].filter(Boolean).join(' · ');
function oldFigure(f){if(!asset(f?.path))return '';return '<figure class="v14-figure"><button type="button" data-k13-image="'+E(f.path)+'" data-k13-title="'+E(f.title||'图解')+'" class="v14-imgbtn"><img loading="lazy" alt="'+E(f.title||'器件图解')+'" src="./'+E(f.path)+'"><span>放大查看 ＋</span></button><figcaption><b>'+E(f.title||'器件图解')+'</b>'+p(captions(f))+'<div>'+A(f.sourceRefs).map((u,i)=>H(u,(f.kind==='photo'||f.license)?(i===0?'图片出处':'许可信息'):'图解依据 '+(i+1))).join(' · ')+'</div></figcaption></figure>'}
const svgPicture=(f,caption)=>diagram(f)?'<figure class="v14-figure"><button type="button" class="v14-imgbtn" data-v14-static="'+E(f)+'" data-caption="'+E(caption)+'"><img loading="lazy" class="v14-new-svg" alt="'+E(caption)+'" src="./knowledge-v14/diagrams/'+E(f)+'"><span>放大查看 ＋</span></button><figcaption>'+E(caption)+' · 定性教学图</figcaption></figure>':'';
const label=(x,n)=>'<b>'+E(x)+'</b>'+p(n);
const detail=(title,body)=>'<details class="v14-detail"><summary>'+E(title)+'</summary>'+body+'</details>';
function refs(items){return '<ul class="v14-refs">'+dedup(A(items).filter(x=>/^https:\/\//.test(x.url||'')),x=>x.url+'|'+(x.locator||'')).map(x=>'<li>'+H(x.url,x.title||x.url)+p([x.locator,x.revision,x.scope].filter(Boolean).join(' · '))+'</li>').join('')+'</ul>'}
const sourcePayload=new Map();
let idx=null;
export function setScienceIndex(x){idx=x;}
export function scienceIndex(){return idx;}
export async function getScience(id){
 const group=idx?.items?.[id]?.group;
 if(!group||!(/^[a-z]+$/.test(group)))return null;
 if(!sourcePayload.has(group))sourcePayload.set(group,fetch('./knowledge-v14/groups/'+group+'.json?v=1.4.0').then(r=>{if(!r.ok)throw Error('科普资料载入失败');return r.json()}).catch(e=>{sourcePayload.delete(group);throw e}));
 const v=(await sourcePayload.get(group))[id];return v?{...v,photos:idx?.items?.[id]?.photoAssets||[],figures:[...A(v.figures),...A(idx?.items?.[id]?.supplementalFigures)]}:null;
}
export function enrichScienceCatalog(catalog){
 for(const r of catalog.items){const n=idx?.items?.[r.id];if(!n)continue;r.terms=[...new Set([...A(r.terms),...A(n.search)])];r.knowledgeStatusV14=n.complete?'科普内容已编写，资源缺口另列':'待完善';r.coverageV14=n.coverage;r.gapsV14=n.gaps;r.coverage={...r.coverage,v14Knowledge:!!n.complete,v14Application:!!n.diagramCount,photos:!!(r.coverage?.photos||n.coverage?.photo),application:!!n.diagramCount};}
 return catalog;
}
export function scienceNav(mode,hit,entry){
 if(!idx||mode==='device')return null;
 const groups=mode==='function'?idx.functions:idx.circuits;
 const hitIds=new Set(hit.map(x=>x.id));
 return Object.entries(groups||{}).map(([key,item])=>{const ids=A(item.ids).filter(i=>hitIds.has(i));return ids.length?'<details class="cat v14-browse"><summary>'+E(item.label||key)+' · '+ids.length+'</summary>'+ids.map(entry).join('')+'</details>':''}).filter(Boolean).join('');
}
export function scienceQuality(catalog,entry){
 if(!idx)return '';
 const c=idx.coverage||{};
 const cells=[['complete','科普阅读'],['applications','2–4项应用'],['applicationDiagram','专属应用图解'],['comparison','关联差异'],['source','可追溯来源'],['photo','真实照片（含旧版）'],['structure','结构/构成图'],['principleExplanation','工作原理说明及应用图'],['principle','独立原理/状态图'],['curve','特性/定性图'],['oemCurve','原厂表值/读点']];
 return '<h3>V1.4 全库进度</h3><div class="k13-coverage-grid">'+cells.map(([k,t])=>'<div><b>'+Number(c[k]||0)+' / '+Number(idx.total||0)+'</b>'+E(t)+'</div>').join('')+'</div><p class="caption muted">图解是独立教学示意，而非原厂实测。照片和原厂曲线缺口按实有统计；进度表可核对每条图形和出处。</p>'+detail('逐器件 V1.4 完成情况、图形和缺口','<div class="table"><table><thead><tr><th>器件</th><th>应用</th><th>图解</th><th>比较</th><th>已知缺口</th></tr></thead><tbody>'+catalog.items.filter(x=>idx.items[x.id]).map(x=>{const i=idx.items[x.id];return '<tr><td>'+entry(x.id)+'</td><td>'+i.applicationCount+'</td><td>'+i.diagramCount+'</td><td>'+i.compareCount+'</td><td>'+E(A(i.gaps).join('；'))+'</td></tr>'}).join('')+'</tbody></table></div>');
}
function compareCard(d,c){
 const current=idx?.items?.[d.id],other=idx?.items?.[c.id];const views=[[current,d.name],[other,other?.name||c.id]].map(([a,n])=>a?.primary&&asset(a.primary.path)?'<figure><button class="v14-imgbtn" data-k13-image="'+E(a.primary.path)+'" data-k13-title="'+E(a.primary.title||n)+'"><img loading="lazy" src="./'+E(a.primary.path)+'" alt="'+E(n)+'"><span>放大 ＋</span></button><figcaption>'+E(n)+' · '+E(a.primary.title||'教学图解')+'</figcaption></figure>':'<div class="v14-nopic">'+E(n)+'：未核实可用结构图</div>').join('');
 return '<article class="v14-compare-card"><header>'+navLink(c.id,other?.name||c.id)+'</header><div class="v14-compare-grid">'+views+'</div><p>'+E(c.difference)+'</p></article>';
}
function applicationsHtml(v,id){return A(v.applications).map((a,i)=>'<article class="v14-app"><header><span class="v14-app-num">'+(i+1)+'</span><h3>'+E(a.title)+'</h3></header>'+(diagram(a.diagram)?'<div class="v14-diagram" data-current="'+E(id)+'" data-file="'+E(a.diagram)+'" data-target="'+E(a.target||'')+'"><div class="v14-diagram-tools"><button type="button" data-v14-zoom="fit">全图</button><button type="button" data-v14-zoom="focus">近看器件</button><button type="button" data-v14-zoom="plus">放大 ＋</button><button type="button" data-v14-zoom="minus">缩小 −</button><span class="muted">蓝框：当前器件；点其它器件跳转；手机点“近看器件”可阅读标签和局部横滑</span></div><div class="v14-svg-scroll"><div class="v14-svg-root" role="group" aria-label="'+E(a.title)+'">按需载入图解…</div></div><div class="v14-chiplinks"></div><p class="caption muted">教学电路 / 系统图，未给出数值与具体设计要求。滑动或放大查看标注。</p></div>':'<p class="caption muted">该场景补充说明；至少一项应用配有对应电路图。</p>')+'<div class="v14-app-lines"><div>'+label('起什么作用',a.role)+'</div><div>'+label('为什么需要它',a.why)+'</div><div>'+label('缺少会怎样',a.without)+'</div><div>'+label('能否替换',a.alternative)+'</div></div></article>').join('')}
export function sciencePage(d,v,old,options){
 if(!v)return old;
 const v13=d.knowledgeV13||{},e=d.effective||{},f=[...A(v13.figures),...A(v.photos)],add=A(v.figures);
 const photo=A(d.assets?.photos).filter(x=>asset(x.path)).map(x=>({...x,kind:d.id==='RY02'&&x.title?.includes('G5V-1')?'referencePhoto':'photo',caption:[x.attribution||x.author,x.license,x.changes].filter(Boolean).join(' · '),sourceRefs:[x.source,x.licenseUrl].filter(Boolean)}));
 const appearance=dedup([...f.filter(q=>['photo','appearance','symbol'].includes(q.kind)),...photo],x=>x.path);
 const structures=f.filter(q=>['structure','equivalent','appearance'].includes(q.kind)||A(q.visualKinds).includes('structure'));const internalConnections=!structures.length&&/^R0[1-6]$/.test(d.id)?f.filter(q=>['symbol','principle'].includes(q.kind)):[];
 const principles=f.filter(q=>['principle','state','states','equivalent'].includes(q.kind)||A(q.visualKinds).some(k=>['principle','state','states'].includes(k)));
 const curves=f.filter(q=>['characteristic','curve','timing','truth-table'].includes(q.kind)||A(q.visualKinds).includes('characteristic'));
 const extra=t=>add.filter(q=>q.type===t&&diagram(q.file)).map(q=>svgPicture(q.file,q.caption||t)).join('');
 const chips=A(v.terms).map(t=>'<div><b>'+E(t.term)+'</b>'+p(t.meaning)+'</div>').join('');
 const params=A(e.parameters).map((q,i)=>'<details class="v14-param" '+(i<3?'open':'')+'><summary><b>'+E(q.symbol||q.name)+'</b> '+E(q.name)+' <span>'+E(q.unit)+'</span></summary>'+p(q.meaning)+(q.reading?label('怎样理解 / 读取',q.reading):'')+(q.conditions?label('适用条件',q.conditions):'')+(q.factors?label('主要影响因素',q.factors):'')+(q.pitfall?label('常见误区',q.pitfall):'')+(q.source?H(q.source,'资料依据')+' '+E(q.locator):'')+'</details>').join('');
 const refsAll=dedup([...A(v.sources),...A(e.references),...A(v.photos).map(q=>({url:q.sourceRefs?.[0],title:q.title,locator:q.caption}))],x=>x.url+'|'+(x.locator||''));
 const related=dedup([...A(v.compare).map(x=>x.id),...A(d.related),...A(v13.related)],x=>x).map(id=>navLink(id,idx?.items?.[id]?.name)).join(' ');
 const heroFigure=A(v.photos).find(q=>q.kind==='photo')||appearance.find(q=>q.kind==='photo')||structures[0]||principles[0]||f[0];const head='<div class="v14-eyebrow">'+E(d.category+' / '+d.sub+' / '+d.id)+' <span>V1.4 科普图解</span></div><h1>'+E(d.name)+'</h1><p class="v14-en">'+E(englishName(d.id,d.en))+'</p><p class="v14-lead">'+E(v.intro)+'</p><p class="v14-why">一眼识别：'+E(v.appearance.split(/[。；]/)[0])+'。</p><div class="v14-hero-grid'+(heroFigure?'':' v14-hero-nofigure')+'">'+(heroFigure?oldFigure(heroFigure):'')+'<div class="v14-hero-tools"><div class="row actions"><button id="favorite">'+(options.favorite?'★ 已收藏':'☆ 收藏')+'</button><button id="compareAdd">'+(options.compared?'已加入对比':'加入对比')+'</button></div><nav class="v14-quick">'+titles.map((t,i)=>'<button data-jump="v14-'+(i+1)+'">'+String(i+1).padStart(2,'0')+' '+E(t)+'</button>').join('')+'<button data-jump="v14-advanced">进阶资料及原功能</button></nav><details class="v14-detail" open><summary>本页术语先认识</summary><div class="v14-terms">'+chips+'</div></details></div></div>';
 const parts=[
 section(1,titles[0],head),
 section(2,titles[1],p(v.appearance)+'<div class="v14-linkrow">'+A(d.packageLinks).map(q=>'<a href="#package-'+E(q.id)+'">'+E(q.name)+' ↗</a>').join('')+'</div>'+(!appearance.some(q=>q.kind==='photo')?'<p class="v14-note">尚缺可合法本地展示的实物照片。以下仅为可核查图解；原厂外观资料见来源。</p>':'')+'<div class="v14-figgrid">'+appearance.map(oldFigure).join('')+'</div>'),
 section(3,titles[2],p(v.structure)+'<div class="v14-figgrid">'+extra('structure')+structures.map(oldFigure).join('')+internalConnections.map(oldFigure).join('')+'</div>'+(internalConnections.length?'<p class="muted">上图为模块内部电气连接关系，并非实际内部封装剖面。</p>':!structures.length&&!extra('structure')?'<p class="muted">独立结构图未确认，参考厂商原文与工作功能图。</p>':'')),
 section(4,titles[3],p(v.principle)+'<div class="v14-figgrid">'+extra('principle')+principles.map(oldFigure).join('')+'</div>'+(!principles.length&&!extra('principle')?'<p class="muted">独立多状态原理图尚未确认。下方典型应用图展示电路位置与工作过程。</p><button class="v14-link" data-jump="v14-6">查看应用原理图 ↓</button>':'')+detail('原有进阶原理',A(v13.principle).map(q=>label(q.title,q.body)).join(''))),
 section(5,titles[4],'<p class="caption muted">并排图为结构或原理示意；手机可在每组图内横向滑动并放大。</p><button class="v14-link" data-set="'+E([d.id,...A(v.compare).slice(0,3).map(q=>q.id)].join(','))+'">打开本组器件参数对比 ↗</button><div class="v14-compare-list">'+A(v.compare).map(c=>compareCard(d,c)).join('')+'</div>'+extra('comparison')),
 section(6,titles[5],'<p class="v14-note">结合器件在电路里的具体位置理解用途。选中的器件使用蓝框；其余可点的器件支持跳转。</p>'+applicationsHtml(v,d.id)),
 section(7,titles[6],'<p class="muted">参数定义及条件来自已有有效资料，不把某一型号的额定值当作整个类型的性能。</p>'+params),
 section(8,titles[7],'<div class="v14-figgrid">'+extra('characteristic')+curves.map(oldFigure).join('')+'</div>'+A(v13.characteristics).map(q=>'<article class="v14-reading"><b>'+E(q.title)+'</b>'+p(q.reading)+p(q.limit)+H(q.source,'原厂或读图依据')+' '+E(q.locator)+'</article>').join('')+(!curves.length&&!extra('characteristic')?'<p class="v14-note">该器件暂无独立本地特性曲线；优先看适用的功能关系、时序和原厂资料。不会编造曲线。</p>':'')),
 section(9,titles[8],A(v.faq).map(q=>'<details class="v14-faq" open><summary>'+E(q.q)+'</summary>'+p(q.a)+'</details>').join('')),
 section(10,titles[9],'<div class="v14-linkrow">'+related+'</div>'+refs(refsAll)),
 ];
 const preserved=old.replace(/<button\b[^>]*\bid="(?:favorite|compareAdd)"[^>]*>[\s\S]*?<\/button>/g,'');
 return '<article class="v14-page">'+parts.join('')+'</article><details id="v14-advanced" class="panel v14-advanced"><summary>进阶阅读 · 原有 V1.3 专项、全部资料与工具</summary><p class="caption muted">原有3D、动画、实验、计算、参数与型号功能全部保留。展开后访问。</p>'+preserved+'</details>';
}
function sanitizedSvg(raw){
 const doc=new DOMParser().parseFromString(raw,'image/svg+xml');
 const svg=doc.documentElement;
 if(svg.localName!=='svg'||doc.querySelector('parsererror,script,foreignObject,iframe,object,embed'))throw Error('不支持的图形资源');
 for(const el of svg.querySelectorAll('*'))for(const attr of [...el.attributes]){if(/^on/i.test(attr.name)||(/(?:^|:)href$/i.test(attr.name)&&!attr.value.startsWith('#'))||/url\s*\(\s*(?:https?:|\/\/)/i.test(attr.value))throw Error('图形含外部资源或不安全属性');}
 return document.importNode(svg,true);
}
const svgCache=new Map();
function svgText(file){if(!svgCache.has(file))svgCache.set(file,fetch('./knowledge-v14/diagrams/'+file+'?v=1.4.0').then(r=>{if(!r.ok)throw Error('图解文件不可用');return r.text()}).catch(e=>{svgCache.delete(file);throw e}));return svgCache.get(file)}
export function bindScience(host){
 let live=true;const pending=[];let zoomDialog=null;const zoomClick=e=>{const b=e.target.closest('[data-v14-static]');if(!b||!diagram(b.dataset.v14Static))return;zoomDialog?.remove();const d=document.createElement('dialog');zoomDialog=d;d.className='k13-dialog';d.innerHTML='<div class="k13-dialog-bar"><strong>'+E(b.dataset.caption)+'</strong><button data-v14-dialog="close">关闭</button><button data-v14-dialog="fit">全图</button><button data-v14-dialog="plus">放大＋</button><button data-v14-dialog="minus">缩小−</button></div><div class="k13-zoom"><img src="./knowledge-v14/diagrams/'+E(b.dataset.v14Static)+'" alt="'+E(b.dataset.caption)+'"></div>';document.body.append(d);const z=d.querySelector('.k13-zoom'),im=z.querySelector('img');let w=0;for(const btn of d.querySelectorAll('[data-v14-dialog]'))btn.onclick=()=>{const a=btn.dataset.v14Dialog;if(a==='close'){d.close();return}w=a==='fit'?0:Math.max(0,(w||z.clientWidth)+(a==='plus'?230:-230));im.style.width=w?Math.max(w,z.clientWidth)+'px':'100%'};d.onclose=()=>{d.remove();zoomDialog=null};d.showModal()};host.addEventListener('click',zoomClick);
 const obs=new IntersectionObserver(items=>{for(const a of items)if(a.isIntersecting){obs.unobserve(a.target);load(a.target)}},{root:host,rootMargin:'300px'});
 async function load(box){
  const file=box.dataset.file,target=box.dataset.target;if(!diagram(file))return;
  const mount=box.querySelector('.v14-svg-root');
  try{
   const raw=await svgText(file);if(!live||!box.isConnected)return;
   const svg=sanitizedSvg(raw),shadow=mount.attachShadow({mode:'open'}),style=document.createElement('style');style.textContent=':host{display:block;background:white}svg{display:block;width:100%;height:auto;overflow:visible} [data-device]{cursor:pointer} [data-device]:focus{outline:3px solid #1558b0} .v14-mark{fill:#0a76e51a;stroke:#0a67d2;stroke-width:3;stroke-dasharray:8 4;pointer-events:none}';
   shadow.append(style,svg);const chosen=[...svg.querySelectorAll('[data-part]')].find(x=>x.getAttribute('data-part')===target);if(chosen&&validId(box.dataset.current))chosen.setAttribute('data-device',box.dataset.current);const parts=[...svg.querySelectorAll('[data-device]')];
   for(const el of parts){const id=el.getAttribute('data-device');if(!validId(id)||!idx?.items?.[id])continue;el.setAttribute('tabindex','0');el.setAttribute('role','link');el.setAttribute('aria-label','查看 '+idx.items[id].name);const go=()=>{location.hash='#'+id};el.addEventListener('click',e=>{e.stopPropagation();go()});el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();go()}})}
   const part=[...svg.querySelectorAll('[data-part]')].find(x=>x.getAttribute('data-part')===target);
   if(part){try{const b=part.getBBox(),m=part.getCTM(),inv=svg.getCTM().inverse(),p1=new DOMPoint(b.x,b.y).matrixTransform(m).matrixTransform(inv),p2=new DOMPoint(b.x+b.width,b.y+b.height).matrixTransform(m).matrixTransform(inv);const mark=document.createElementNS('http://www.w3.org/2000/svg','rect');mark.setAttribute('class','v14-mark');mark.setAttribute('x',Math.min(p1.x,p2.x)-5);mark.setAttribute('y',Math.min(p1.y,p2.y)-5);mark.setAttribute('width',Math.abs(p2.x-p1.x)+10);mark.setAttribute('height',Math.abs(p2.y-p1.y)+10);mark.setAttribute('rx','5');svg.append(mark);}catch{}}
   else{box.insertAdjacentHTML('beforeend','<p class="v14-note">当前器件定位未找到，原图保持可读。</p>')}
   box.querySelector('.v14-chiplinks').innerHTML=dedup(parts.filter(x=>validId(x.getAttribute('data-device'))&&idx?.items?.[x.getAttribute('data-device')]),x=>x.getAttribute('data-device')).map(x=>{const id=x.getAttribute('data-device');return navLink(id,idx.items[id].name)}).join('');
   const view=box.querySelector('.v14-svg-scroll');let width=0;for(const b of box.querySelectorAll('[data-v14-zoom]'))b.onclick=()=>{const t=b.dataset.v14Zoom;if(t==='fit')width=0;else if(t==='focus')width=Math.max(view.clientWidth,580,Math.min(900,svg.viewBox.baseVal.width||620));else width=Math.max(0,(width||view.clientWidth)+(t==='plus'?220:-220));mount.style.width=width?Math.max(width,view.clientWidth)+'px':'100%';if(t==='focus')requestAnimationFrame(()=>{if(part&&live){const b=part.getBoundingClientRect(),v=view.getBoundingClientRect();view.scrollLeft=Math.max(0,view.scrollLeft+b.left-v.left+b.width/2-v.width/2)}});if(t==='fit')view.scrollLeft=0;};
   // Light SVG styles are scoped in Shadow DOM, not leaked into the host application.
   mount.firstChild?.remove(); // remove initial text node; shadow contents remain
  }catch(e){if(live)mount.textContent='无法加载图解：'+e.message}
 }
 for(const box of host.querySelectorAll('.v14-diagram'))obs.observe(box);
 return ()=>{live=false;obs.disconnect();host.removeEventListener('click',zoomClick);zoomDialog?.remove();for(const f of pending)f()};
}