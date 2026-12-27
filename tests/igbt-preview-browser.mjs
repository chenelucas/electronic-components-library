// Real local Chromium regression; isolated synthetic browser profile. No server-side or private user data.
import {spawn} from 'node:child_process';
import {resolve,extname,join} from 'node:path';
import {mkdir,mkdtemp,readFile,writeFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]||'.'),out=resolve(process.env.QA_EVIDENCE||join(tmpdir(),'el-v110-'+Date.now()));await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'el-mos-profile-'));const mime={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.gif':'image/gif','.woff2':'font/woff2'};
const bad=[],errors=[],network=[],rows=[];
const server=createServer(async(req,res)=>{const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=resolve(root,path.slice(1)||'index.html');try{if(f!==root&&!f.startsWith(root+'\\')&&!f.startsWith(root+'/'))throw Error('outside root');if(path==='/favicon.ico'){res.writeHead(204).end();return}const data=await readFile(f);res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(data)}catch(e){bad.push(path);res.writeHead(404).end('not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const cp=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=0','--no-proxy-server','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));async function until(fn,tag,ms=12000){const t=Date.now();while(Date.now()-t<ms){const x=await fn();if(x)return x;await sleep(40)}throw Error('timeout '+tag)}
let ws,seq=0;const pending=new Map();
try{const port=await until(async()=>{try{return (await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0]}catch{return null}},'cdp');
 const list=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 ws.onmessage=({data})=>{const v=JSON.parse(data);if(v.id){const p=pending.get(v.id);if(p){pending.delete(v.id);v.error?p.reject(v.error):p.resolve(v.result)}}else if(v.method==='Runtime.exceptionThrown')errors.push(v.params.exceptionDetails.exception?.description||v.params.exceptionDetails.text);else if(v.method==='Network.responseReceived'&&v.params.response.status>=400)network.push(v.params.response.url+' '+v.params.response.status);else if(v.method==='Log.entryAdded'&&v.params.entry.level==='error')errors.push(v.params.entry.text)};
 function call(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
 const eva=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'eval failed');return r.result.value};
 const size=(width,height,mobile)=>call('Emulation.setDeviceMetricsOverride',{width,height,screenWidth:width,screenHeight:height,deviceScaleFactor:1,mobile});
 const click=selector=>eva('(()=>{const b=document.querySelector('+JSON.stringify(selector)+');if(!b)return false;b.click();return true})()');
 const wait=(expr,tag,ms)=>until(()=>eva(expr),tag,ms);
 const go=async(id,name)=>{await eva('location.hash='+JSON.stringify('#'+id));await wait('location.hash==='+JSON.stringify('#'+id)+' && !!document.querySelector("#main #favorite") && !!document.querySelector("#tree [data-id='+id+'][aria-current=true]")','open '+id+' '+name)};
 const snap=async(name)=>writeFile(join(out,name+'.png'),Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
 const zoom=async() => eva('(()=>{const el=document.querySelector("#main");return {main:el.scrollWidth-el.clientWidth,body:document.documentElement.scrollWidth-innerWidth}})()');
 const {items}=JSON.parse(await readFile(join(root,'catalog.json'),'utf8'));
 const named=id=>items.find(x=>x.id===id).name;

 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Log.enable');
 await size(1366,900,false);await call('Page.navigate',{url:url+'/#I03'});
 await wait('!!document.querySelector(".igbt-sample") && !!document.querySelector("#ig-visual-host svg")','sample page');
 await sleep(350);
 const scroll=async id=>{await eva('document.getElementById('+JSON.stringify(id)+').scrollIntoView({block:"start"});true');await sleep(170)};
 const dom=await eva('(()=>({title:document.querySelector("h1").innerText,visual:document.querySelector("#ig-visual-host").innerText.slice(0,500),curves:document.querySelectorAll(".ig-plot").length,params:document.querySelectorAll(".ig-param").length,models:document.querySelectorAll(".ig-model").length,buttons:[...document.querySelectorAll("#ig-visual-host button")].map(x=>({t:x.innerText,attrs:[...x.attributes].map(a=>[a.name,a.value])}))}))()');
 await snap('01-desktop-intro');
 const markup=await eva('(()=>{const copy=document.querySelector(".igbt-sample").cloneNode(true);for(const id of ["#ig-visual-host","#ig-equivalent-host","#ig-qual-host"])copy.querySelector(id)?.replaceChildren();copy.querySelector(".actions")?.remove();for(const n of copy.querySelectorAll("[data-model],[data-motion],#lab,.calcBlock"))n.remove();return copy.outerHTML})()');
 const cssFiles=['app.css','power-knowledge/igbt-sample.css','power-knowledge/igbt-visual.css'];const allCss=(await Promise.all(cssFiles.map(x=>readFile(join(root,x),'utf8')))).join('\n');
 const vis=await readFile(join(root,'power-knowledge/igbt-visual.mjs'),'utf8');
 if(!/^\s*import\b/m.test(vis)){
 const offline='<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>IGBT V1.3 样板预览</title><style>'+allCss+'\nhtml,body{height:auto;overflow:auto}body{display:block}#main{max-width:1200px;margin:0 auto;overflow:visible;padding:12px}.previewbar{display:flex;gap:12px;justify-content:space-between;align-items:center;padding:12px;background:var(--panel);position:sticky;top:0;z-index:5;border-bottom:1px solid var(--line)}.ig-chapter{scroll-margin-top:70px}</style><header class="previewbar"><strong>独立审核样板 · 不发布</strong><button id="offlineTheme">切换深浅色</button></header><main id="main">'+markup+'</main><script type="module">'+vis+'\nfor(const [id,section] of [["ig-visual-host","structure"],["ig-equivalent-host","equivalent"],["ig-qual-host","characteristics"]])mountIGBTVisual(document.getElementById(id),{section});document.getElementById("offlineTheme").onclick=()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==="dark"?"light":"dark"};for(const b of document.querySelectorAll("[data-jump]"))b.onclick=()=>document.getElementById(b.dataset.jump)?.scrollIntoView({block:"start"});<\/script></html>';
 await writeFile(join(out,'IGBT-sample-offline-preview.html'),offline);
 }

 for(const [id,name] of [['ig-structure','02-desktop-structure'],['ig-appearance','03-desktop-appearance'],['ig-parameters','04-desktop-parameters'],['ig-curves','05-desktop-curves'],['ig-compare','06-desktop-compare'],['ig-failures','07-desktop-failures'],['ig-references','08-desktop-sources']]){await scroll(id);await snap(name)}
 await scroll('ig-structure');for(const state of ['rise','on','fall','block']){if(!await click('[data-igvt-step='+state+']'))throw Error('missing '+state);if(!await eva('document.querySelector(\"[data-igvt-step='+state+']\").getAttribute(\"aria-pressed\")===\"true\"'))throw Error('state '+state);await sleep(140);if(state==='on'||state==='fall')await snap('state-'+state)};await click('[data-igvt-pick=channel]');await scroll('ig-equivalent');await snap('13-desktop-equivalent');
 const mobile=[];
 for(const width of [360,390,430,768,1920]){
   await size(width,width<500?844:900,width<500);await scroll('ig-structure');const overflow=await eva('(()=>({main:document.querySelector("#main").scrollWidth-document.querySelector("#main").clientWidth,body:document.documentElement.scrollWidth-innerWidth,svg:document.querySelector("#ig-visual-host svg").getBoundingClientRect().width}))()'); mobile.push({width,...overflow});if(width===390){await snap('09-mobile-structure');await scroll('ig-curves');await snap('10-mobile-curve');await scroll('intro');await snap('11-mobile-intro');}
 }
 await size(1366,900,false);await scroll('ig-structure');await click('#theme');await sleep(150);await snap('12-dark-structure');await click('#theme');
 await eva("location.hash='#M01'");await wait('!!document.querySelector(".mosfet-page")','mosfet old');await eva("location.hash='#D01'");await wait('!!document.querySelector("#pk-working")','old power diode');await eva("location.hash='#RE04'");await wait('!!document.querySelector("#main #favorite") && document.querySelector("#tree [data-id=RE04][aria-current=true]")','old resistor'); 
 const result={dom,mobile,errors,network,bad,evidence:out};await writeFile(join(out,'sample-result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{ws?.close();cp.kill();server.close()}
