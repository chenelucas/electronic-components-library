// A local, self-contained knowledge-only review file. The full candidate retains
// existing 3D, calculators and labs; the offline review deliberately does not duplicate them.
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {indexResistors,withPart} from '../res-ui.mjs';
import {indexCaps,withCap} from '../cap-parts.mjs';
import {enrichPowerCatalog,isMosfet} from '../mosfet/index.mjs';
import {parameterDefinitions,deviceModels,engineeringReferences} from '../mosfet/data.mjs';
import {effectiveData,withCurveOverlay} from '../knowledge-v13/effective.mjs';
import {devicePage} from '../knowledge-v13/page.mjs';
import {packagePage} from '../power-knowledge/page.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),dest=process.argv[2];
if(!dest)throw Error('Provide absolute preview HTML path');
const from=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');
const read=p=>JSON.parse(from(p)),manifest=read('knowledge-v13/manifest.json');
const catalog=read('catalog.json'),refs=read('reference.json'),packDb=read('power-knowledge/packages.json');
indexResistors(catalog,refs);indexCaps(catalog,refs);enrichPowerCatalog(catalog);
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const foreign=x=>typeof x==='string'&&x.startsWith('https://')?E(x):'';
const payload={},assets={},curveOverlay=read('knowledge-v13/curve-overlay.json'),photoOverlay=read('knowledge-v13/photo-overlay.json');
const addAsset=p=>{if(!p||assets[p]||!/^assets\/[A-Za-z0-9_./%-]+$/.test(p)||p.includes('..'))return;
 const f=path.join(root,p);if(!fs.existsSync(f))return;
 const mime={'.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif'}[path.extname(f).toLowerCase()];if(!mime)return;
 assets[p]='data:'+mime+';base64,'+fs.readFileSync(f).toString('base64');
};
for(const row of catalog.items){
 const info=manifest.items[row.id];if(!info?.coverage.v13Knowledge)continue;
 const v=withCurveOverlay(withCurveOverlay(read('knowledge-v13/data/'+row.id+'.json'),curveOverlay[row.id]),photoOverlay[row.id]),d0=withCap(withPart(read('data/'+row.id+'.json')));
 const mos=isMosfet(row.id)?{definitions:parameterDefinitions,models:Object.values(deviceModels).filter(m=>m.pageId===row.id),references:Object.entries(engineeringReferences).map(([title,url])=>({title,url,scope:'原有MOSFET专项资料'}))}:null;
 const packageLinks=(packDb.byDevice?.[row.id]||[]).map(id=>packDb.packages.find(p=>p.id===id)).filter(Boolean).map(p=>({id:p.id,name:p.name}));
 const d={...d0,knowledgeV13:v,packageLinks};
 d.effective=effectiveData(d,refs,mos);
 for(const f of v.figures||[])addAsset(f.path);
 const photos=(d.assets?.photos||[]).filter(a=>a.path);for(const f of photos)addAsset(f.path);
 const photoHTML=photos.filter(a=>assets[a.path]).map(a=>'<figure class="k13-figure"><div class="k13-image"><img src="./'+E(a.path)+'" alt="'+E(a.title)+'"></div><figcaption>'+E(a.title)+' · '+E(a.license)+' · '+(foreign(a.source)?'<a href="'+foreign(a.source)+'" target="_blank" rel="noopener noreferrer">出处与许可</a>':'')+'</figcaption></figure>').join('');
 let html=devicePage(d,{photoHTML,related:''}).replace(/<button\b[^>]*\bid="(?:favorite|compareAdd)"[^>]*>[\s\S]*?<\/button>/g,'').replace(/<button data-jump="k13-existing">[^<]*<\/button>/g,'');
 html=html.replace(/<section class="panel k13-section" id="k13-existing">[\s\S]*?<\/section>/,'');
 payload[row.id]={name:row.name,category:row.category,terms:[...row.terms||[],...info.terms||[],...info.modelNames||[]].join(' '),html};
}
let supplemental=null;try{supplemental=read('knowledge-v13/packages-supplement.json')}catch{}
for(const p of packDb.packages){
 const f=(supplemental?.packages||supplemental||[]).find?.(q=>q.id===p.id);for(const a of f?.figures||[])addAsset(a.path);
 const h={E,foreign,section:(id,title,body)=>'<section class="panel k13-section" id="'+E(id)+'"><h2>'+E(title)+'</h2>'+body+'</section>',entry:id=>payload[id]?'<button data-id="'+E(id)+'">'+E(payload[id].name)+'</button>':''};
 payload['package-'+p.id]={name:p.name,category:'功率封装（跨类索引）',terms:[p.formal,p.id].join(' '),html:packagePage(p.id,packDb,h,supplemental)}
}
const css=from('app.css')+'\n'+from('knowledge-v13/page.css')+'\n'+'.preview-note{font-size:12px;background:var(--surface);color:var(--muted);padding:6px 12px;border-bottom:1px solid var(--line)}.preview-banner{font-size:13px;font-weight:700}.k13-page #k13-intro{scroll-margin-top:8px}.preview-tree button{width:100%;text-align:left}.preview-tree summary{font-size:14px}.preview-tree{margin-top:8px}#main .k13-page{min-width:0}#p-count{font-size:13px;color:var(--muted)}#navPane button[aria-current=true]{background:var(--bluebg);color:var(--blue)}';
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const compressed=gzipSync(Buffer.from(json({DATA:payload,ASSETS:assets})),{level:9}).toString('base64');const inline='(async()=>{if(typeof DecompressionStream!=="function")throw Error("浏览器不支持离线压缩预览，请使用完整候选的本地 Web 入口。");const bytes=Uint8Array.from(atob("'+compressed+'"),x=>x.charCodeAt(0));const {DATA,ASSETS}=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text());';
const js='const $=s=>document.getElementById(s), main=$("main"),nav=$("navPane");let active="",dialog;const enc=s=>String(s??"").replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\\"":"&quot;","\\\'":"&#39;"}[c]));function draw(){const q=$("query").value.normalize("NFKC").toLowerCase().trim().split(/\\s+/).filter(Boolean),hits=Object.entries(DATA).filter(([id,d])=>q.every(t=>(id+" "+d.name+" "+d.category+" "+d.terms).normalize("NFKC").toLowerCase().includes(t)));$("p-count").textContent=hits.filter(([id])=>!id.startsWith("package-")).length+" / "+'+manifest.total+'+" 项";const groups={};for(const [id,d] of hits)(groups[d.category]??=[]).push([id,d]);$("tree").innerHTML=Object.entries(groups).map(([g,rows])=>"<details class=cat "+(q.length||rows.some(([id])=>id===active)?"open":"")+"><summary>"+enc(g)+" · "+rows.length+"</summary>"+rows.map(([id,d])=>"<button data-id=\\\""+enc(id)+"\\\" class=treeEntry aria-current=\\\""+(id===active)+"\\\">"+enc(d.name)+"</button>").join("")+"</details>").join("");}function open(id){const d=DATA[id];if(!d)return;active=id;location.hash=id;main.innerHTML=d.html;for(const img of main.querySelectorAll("img")){const p=img.getAttribute("src")?.replace(/^\\.\\//,"");if(ASSETS[p])img.src=ASSETS[p];else img.replaceWith(document.createTextNode("图缺失，请查阅来源"));}main.scrollTop=0;document.body.classList.remove("drawer");$("shade").hidden=true;draw()}document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.id)open(b.dataset.id);if(b.dataset.jump)document.getElementById(b.dataset.jump)?.scrollIntoView({block:"start"});if(b.dataset.k13Image&&ASSETS[b.dataset.k13Image]){dialog?.remove();dialog=document.createElement("dialog");dialog.className="k13-dialog";dialog.innerHTML="<div class=k13-dialog-bar><strong>"+enc(b.dataset.k13Title)+"</strong><button>关闭</button></div><div class=k13-zoom><img alt=器件图解></div>";dialog.querySelector("img").src=ASSETS[b.dataset.k13Image];dialog.querySelector("button").onclick=()=>dialog.close();const img=dialog.querySelector("img"),z=dialog.querySelector(".k13-zoom"),bar=dialog.querySelector(".k13-dialog-bar");let width=800;for(const [name,delta] of [["全图",0],["缩小",-250],["放大",250]]){const control=document.createElement("button");control.textContent=name;control.onclick=()=>{width=delta===0?0:Math.max(0,(width||z.clientWidth)+delta);img.style.width=width?Math.max(width,z.clientWidth)+"px":"100%"};bar.append(control)}dialog.addEventListener("close",()=>{dialog.remove();dialog=null});document.body.append(dialog);dialog.showModal();}});$ ("query").oninput=draw;$("menu").onclick=()=>{document.body.classList.toggle("drawer");$("shade").hidden=!document.body.classList.contains("drawer")};$("closeMenu").onclick=$("shade").onclick=()=>{document.body.classList.remove("drawer");$("shade").hidden=true};$("theme").onclick=()=>document.documentElement.dataset.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";window.onhashchange=()=>{let id=location.hash.slice(1);if(id!==active&&DATA[id])open(id)};open(DATA[location.hash.slice(1)]?location.hash.slice(1):DATA.I03?"I03":Object.keys(DATA)[0]);';
const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>电子器件知识库 V1.3 审核预览</title><style>'+css+'</style></head><body><header id="top"><button id="menu" type="button">☰ 目录</button><span class="brand">电子器件知识库 V1.3 · 审核</span><input id="query" type="search" placeholder="搜索器件、型号或参数"><div class="tools"><button id="theme">深浅色</button></div></header><div class="preview-note">本地审核版：展示本轮知识与图解，无需服务器；正式候选保留原有计算、实验和3D。未公开发布。</div><div id="workspace"><div id="shade" hidden></div><aside id="navPane"><div class="navtop"><strong>器件目录</strong><button id="closeMenu">关闭</button></div><p id="p-count"></p><nav id="tree" class="preview-tree"></nav></aside><main id="main"></main></div><script>'+inline+js+'})().catch(e=>{document.getElementById("main").textContent="离线预览加载失败："+e.message;});</script></body></html>';
fs.writeFileSync(dest,html);console.log(JSON.stringify({devices:Object.keys(payload).filter(x=>!x.startsWith('package-')).length,packages:packDb.packages.length,assets:Object.keys(assets).length,bytes:Buffer.byteLength(html)}));

