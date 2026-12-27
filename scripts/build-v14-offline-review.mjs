import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {indexResistors,withPart} from '../res-ui.mjs';
import {indexCaps,withCap} from '../cap-parts.mjs';
import {enrichPowerCatalog,isMosfet} from '../mosfet/index.mjs';
import {parameterDefinitions,deviceModels,engineeringReferences} from '../mosfet/data.mjs';
import {effectiveData,withCurveOverlay} from '../knowledge-v13/effective.mjs';
import {sciencePage,setScienceIndex,enrichScienceCatalog} from '../knowledge-v14/page.mjs';
import {packagePage} from '../power-knowledge/page.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dest=process.argv[2],photoCache=process.argv[3];if(!dest)throw Error('Supply review HTML path');
const from=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');
const read=p=>JSON.parse(from(p));
const manifest=read('knowledge-v14/manifest.json'),catalog=read('catalog.json'),refs=read('reference.json'),packDb=read('power-knowledge/packages.json'),packSupplement=read('knowledge-v13/packages-supplement.json'),oldManifest=read('knowledge-v13/manifest.json'),curve=read('knowledge-v13/curve-overlay.json'),photo=read('knowledge-v13/photo-overlay.json');
if(manifest.coverage.complete!==180)throw Error('Incomplete V1.4; do not build final preview');
indexResistors(catalog,refs);indexCaps(catalog,refs);enrichPowerCatalog(catalog);setScienceIndex(manifest);enrichScienceCatalog(catalog);
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),foreign=x=>/^https:\/\//.test(x||'')?escape(x):'';
const payload={},assets={},rawSvgs={},gs={},compressedPhotos=photoCache?JSON.parse(fs.readFileSync(photoCache,'utf8')):{};
const addAsset=p=>{if(!p||assets[p]||p.includes('..')||!fs.existsSync(path.join(root,p)))return;const ext=path.extname(p).toLowerCase();const mime={'.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif'}[ext];if(!mime)return;if(compressedPhotos[p])assets[p]=compressedPhotos[p];else assets[p]='data:'+mime+';base64,'+fs.readFileSync(path.join(root,p)).toString('base64');};
const addDiagram=f=>{if(!f||rawSvgs[f]||!(/^[\w-]+\.svg$/i.test(f)))return;const p='knowledge-v14/diagrams/'+f;rawSvgs[f]=from(p);addAsset(p)};
for(const row of catalog.items){
 const info=manifest.items[row.id];if(!info.complete)throw Error('Unfinished '+row.id);
 const group=gs[info.group]??=read('knowledge-v14/groups/'+info.group+'.json'),v={...group[row.id],photos:info.photoAssets||[],figures:[...(group[row.id].figures||[]),...(info.supplementalFigures||[])]};
 const old=withCurveOverlay(withCurveOverlay(read('knowledge-v13/data/'+row.id+'.json'),curve[row.id]),photo[row.id]),d0=withCap(withPart(read('data/'+row.id+'.json')));
 const mos=isMosfet(row.id)?{definitions:parameterDefinitions,models:Object.values(deviceModels).filter(m=>m.pageId===row.id),references:Object.entries(engineeringReferences).map(([title,url])=>({title,url,scope:'原 MOSFET 专项资料'}))}:null;
 const d={...d0,knowledgeV13:old,knowledgeV14:v,packageLinks:(packDb.byDevice?.[row.id]||[]).map(id=>packDb.packages.find(p=>p.id===id)).filter(Boolean).map(p=>({id:p.id,name:p.name}))};d.effective=effectiveData(d,refs,mos);
 for(const f of [...(old.figures||[]),...(v.photos||[]),...(d.assets?.photos||[])])addAsset(f.path);
 for(const a of v.applications||[])addDiagram(a.diagram);for(const f of v.figures||[])addDiagram(f.file);
 for(const c of v.compare||[]){const p=manifest.items[c.id]?.primary?.path;if(p)addAsset(p)}
 let html=sciencePage(d,v,'',{favorite:false,compared:false}).replace(/<details id="v14-advanced"[\s\S]*$/,'').replace(/<button\b[^>]*\bid="(?:favorite|compareAdd)"[^>]*>[\s\S]*?<\/button>/g,'').replace(/<button data-jump="v14-advanced">[^<]*<\/button>/g,'').replace(/<button class="v14-link" data-set="[^"]*">[^<]*<\/button>/g,'');
 payload[row.id]={name:row.name,category:row.category,terms:[...row.terms||[],...oldManifest.items[row.id].terms||[],...info.search||[]].join(' '),html};
}
for(const p of packDb.packages){
 const s=(packSupplement?.packages||[]).find(q=>q.id===p.id);for(const f of s?.figures||[])addAsset(f.path);
 const h={E:escape,foreign,section:(id,title,body)=>'<section class="panel k13-section" id="'+escape(id)+'"><h2>'+escape(title)+'</h2>'+body+'</section>',entry:id=>payload[id]?'<button data-id="'+escape(id)+'">'+escape(payload[id].name)+'</button>':''};
 payload['package-'+p.id]={name:p.name,category:'功率封装（跨类索引）',terms:[p.formal,p.id].join(' '),html:packagePage(p.id,packDb,h,packSupplement)};
}
const css=from('app.css')+'\n'+from('knowledge-v13/page.css')+'\n'+from('knowledge-v14/page.css')+'\n'+'.review-note{font-size:12px;background:var(--surface);color:var(--muted);padding:5px 12px;border-bottom:1px solid var(--line)}#navPane .treeEntry[aria-current=true]{background:var(--bluebg);color:var(--blue)}';
const encoded=JSON.stringify({DATA:payload,ASSETS:assets,SVGS:rawSvgs,INDEX:manifest}).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const compressed=gzipSync(Buffer.from(encoded),{level:9}).toString('base64');
let runtime=from('knowledge-v14/page.mjs').split('\n').filter(l=>!l.startsWith('import ')).map(l=>l.startsWith('function svgText(file)')?'function svgText(file){return Promise.resolve(SVGS[file]||"")}':l.replace(/^export /,'')).join('\n');
runtime=runtime.replace("src=\"./knowledge-v14/diagrams/'+E(b.dataset.v14Static)+'\"", "src=\"'+ASSETS['knowledge-v14/diagrams/'+b.dataset.v14Static]+'\"");
const ui=String.raw`
const $=s=>document.getElementById(s),main=$('main');let active='',mode='device',unmount=()=>{},imageDialog;
setScienceIndex(INDEX);
function entryOffline(id){return '<button class="treeEntry" data-id="'+E(id)+'" aria-current="'+(id===active)+'">'+E(DATA[id]?.name||id)+'</button>'}
function draw(){
 const q=$('query').value.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
 const hit=Object.entries(DATA).filter(([id,x])=>q.every(t=>(id+' '+x.name+' '+x.terms+' '+x.category).normalize('NFKC').toLowerCase().includes(t))).map(([id,x])=>({id,...x}));
 $('count').textContent=hit.filter(x=>!x.id.startsWith('package-')).length+' / 180 项';
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 if(mode!=='device'){$('tree').innerHTML=scienceNav(mode,hit,entryOffline)||'<p>无匹配图解。</p>';const el=$('tree').querySelector('[aria-current=true]');if(el)el.closest('details').open=true;return;}
 const map={};for(const x of hit)(map[x.category]??=[]).push(x.id);
 $('tree').innerHTML=Object.entries(map).map(([g,rows])=>'<details class="cat" '+(q.length||rows.includes(active)?'open':'')+'><summary>'+E(g)+' · '+rows.length+'</summary>'+rows.map(entryOffline).join('')+'</details>').join('');
}
function openPage(id){
 if(!DATA[id])return;unmount();active=id;if(location.hash!=='#'+id)location.hash=id;
 main.innerHTML=DATA[id].html;
 for(const img of main.querySelectorAll('img')){const p=img.getAttribute('src')?.replace(/^\.\//,'');if(ASSETS[p])img.src=ASSETS[p];else img.replaceWith(document.createTextNode('资源未附入离线审核版，见原厂资料'))}
 unmount=bindScience(main);main.scrollTop=0;document.body.classList.remove('drawer');$('shade').hidden=true;draw()
}
function oldZoom(button){const path=button.dataset.k13Image,uri=ASSETS[path];if(!uri)return;imageDialog?.remove();const d=document.createElement('dialog');imageDialog=d;d.className='k13-dialog';d.innerHTML='<div class="k13-dialog-bar"><strong>'+E(button.dataset.k13Title||'原图')+'</strong><button data-z="close">关闭</button><button data-z="fit">全图</button><button data-z="plus">放大＋</button><button data-z="minus">缩小−</button></div><div class="k13-zoom"><img alt="器件图解"></div>';const im=d.querySelector('img'),z=d.querySelector('.k13-zoom');im.src=uri;document.body.append(d);let w=0;for(const b of d.querySelectorAll('[data-z]'))b.onclick=()=>{if(b.dataset.z==='close'){d.close();return}w=b.dataset.z==='fit'?0:Math.max(0,(w||z.clientWidth)+(b.dataset.z==='plus'?230:-230));im.style.width=w?Math.max(w,z.clientWidth)+'px':'100%'};d.onclose=()=>{d.remove();imageDialog=null};d.showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.id)openPage(b.dataset.id);if(b.dataset.mode){mode=b.dataset.mode;draw()}if(b.dataset.jump){const q=$(b.dataset.jump);if(q)main.scrollTop+=q.getBoundingClientRect().top-main.getBoundingClientRect().top}if(b.dataset.k13Image)oldZoom(b)});
$('query').oninput=draw;$('menu').onclick=()=>{document.body.classList.toggle('drawer');$('shade').hidden=!document.body.classList.contains('drawer')};$('closeMenu').onclick=$('shade').onclick=()=>{document.body.classList.remove('drawer');$('shade').hidden=true};$('theme').onclick=()=>document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
window.onhashchange=()=>{let id=location.hash.slice(1);if(id!==active&&DATA[id])openPage(id)};
openPage(DATA[location.hash.slice(1)]?location.hash.slice(1):'QB01');
const sec=new URLSearchParams(location.search).get('section');if(/^(?:[1-9]|10)$/.test(sec||''))requestAnimationFrame(()=>{const e=$('v14-'+sec);if(e)main.scrollTop+=e.getBoundingClientRect().top-main.getBoundingClientRect().top;});
`;
const shell='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>电子器件知识库 V1.4 科普审核版</title><style>'+css+'</style></head><body><header id="top"><button id="menu" type="button">☰ 目录</button><span class="brand">电子器件知识库 <small>V1.4 · 审核</small></span><input id="query" type="search" placeholder="搜索器件、功能、典型电路"><div class="tools"><button id="theme">主题</button></div></header><div class="review-note">离线审核版：真实 V1.4 十节科普页面、应用图解和关联跳转。图片采用适合手机的预览尺寸；完整源站保留既有实验、计算、3D 和收藏。未发布。</div><div id="workspace"><div id="shade" hidden></div><aside id="navPane"><div class="navtop"><strong>器件目录</strong><button id="closeMenu">关闭</button></div><p class="caption" id="count"></p><div class="v14-nav-mode"><button data-mode="device">按器件</button><button data-mode="function">按功能</button><button data-mode="circuit">按典型电路</button></div><nav id="tree"></nav></aside><main id="main"><p>解压本地图文资料中…</p></main></div>';
const script='(async()=>{if(typeof DecompressionStream!=="function")throw Error("请用现代浏览器打开审核HTML；完整源码可通过本地Web服务查看。");const bytes=Uint8Array.from(atob("'+compressed+'"),x=>x.charCodeAt(0));const {DATA,ASSETS,SVGS,INDEX}=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text());'+runtime+'\n'+ui+'})().catch(e=>{document.getElementById("main").textContent="离线预览失败："+e.message;});';
fs.writeFileSync(dest,shell+'<script>'+script.replace(/<\/script/gi,'<\\/script')+'</script></body></html>');
console.log(JSON.stringify({devices:180,packages:packDb.packages.length,assets:Object.keys(assets).length,diagrams:Object.keys(rawSvgs).length,bytes:fs.statSync(dest).size}));