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

 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Log.enable');await size(1366,900,false);
 await call('Page.navigate',{url:url+'/#D05'});
 await wait('!!document.querySelector("#k13-intro")','D05 sample');
 const chosen=process.env.V13_ALL==='1'?(JSON.parse(await readFile(join(root,'knowledge-v13/manifest.json'),'utf8')).items):Object.fromEntries(['I03','D05','P02','EX09','V03'].map(id=>[id,{coverage:{v13Knowledge:true}}]));
 for(const [id,x] of Object.entries(chosen)){
   if(!x.coverage.v13Knowledge)continue;
   await go(id,'knowledge'); await wait('!!document.querySelector("#k13-intro") && document.querySelector("#k13-intro .k13-eyebrow")?.textContent.includes('+JSON.stringify(id)+')','v13 '+id);
   await wait('Array.from(document.querySelectorAll("#k13-intro img")).some(i=>i.complete&&i.naturalWidth>0)','primary image '+id);await eva('(()=>{for(const i of document.querySelectorAll(".k13-figure img"))i.loading="eager";return true})()');await wait('Array.from(document.querySelectorAll(".k13-figure img")).every(i=>i.complete&&i.naturalWidth>0)','all local figures '+id,20000);
   const details=await eva('(()=>({title:document.querySelector("#k13-intro h1").textContent,params:document.querySelectorAll(".k13-param").length,figs:document.querySelectorAll(".k13-figure").length,mainOverflow:document.querySelector("#main").scrollWidth-document.querySelector("#main").clientWidth,favorites:document.querySelectorAll("#favorite").length,compare:document.querySelectorAll("#compareAdd").length,refs:document.querySelectorAll("#k13-references a").length}))()');
   const mobileAll=process.env.V13_ALL==='1';let mobileOverflow=0;if(mobileAll){await size(390,844,true);await sleep(25);const o=await zoom();mobileOverflow=Math.max(o.main,o.body);await size(1366,900,false);if(mobileOverflow>1)throw Error('mobile page overflow '+id+' '+mobileOverflow)}
   rows.push({id,...details,mobileOverflow});if(details.mainOverflow>1||details.favorites!==1||details.compare!==1||details.params<1||details.refs<1)throw Error('invalid '+id+' '+JSON.stringify(details));
   if(['I03','D05','P02','EX09','V03'].includes(id)){
     await snap(id+'-desktop');
     await click('.k13-enlarge');if(!await eva('document.querySelector(".k13-dialog")?.open'))throw Error('image dialog '+id);await click('.k13-dialog button');
     await size(390,844,true);await eva('document.getElementById("k13-intro").scrollIntoView()');await sleep(100);await snap(id+'-mobile');
     const o=await zoom();if(o.main>1||o.body>1)throw Error('mobile overflow '+id+' '+JSON.stringify(o));await size(1366,900,false);
   }
 }
 await eva('location.hash="#P02"');await wait('!!document.querySelector("#k13-intro")','P02');await click('#compareAdd');await eva('location.hash="#D05"');await wait('!!document.querySelector("#k13-intro")&&document.querySelector("#k13-intro .k13-eyebrow").innerText.includes("D05")','D05');await click('#compareAdd');await click('#compareNav');await wait('!!document.querySelector(".k13-compare")','effective comparison');await snap('compare');await click('#qualityNav');await wait('!!document.querySelector(".k13-coverage-grid")','quality');await snap('quality');await eva('location.hash="#package-TO220"');await wait('!!document.querySelector("#pkg-TO220")','package route');await snap('package-TO220');await eva('location.hash="#package-TOLT"');await wait('!!document.querySelector("#pkg-TOLT") && document.querySelector("#pkg-TOLT").innerText.includes("IGLT65R110B2")','TOLT isolation boundary');await snap('package-TOLT');
 await click('#all');await eva('(()=>{const q=document.querySelector("#query");q.value="IGLD65R080D2";q.dispatchEvent(new Event("input"));return true})()');await wait('!!document.querySelector("#tree [data-id=N01]")','new manufacturer model search');await click('#all');await click('#qualityNav');await wait('!!document.querySelector("#exportDb")','database export');
 await eva('(()=>{window.__captureExport=null;const old=URL.createObjectURL;URL.createObjectURL=b=>{if(b instanceof Blob&&b.type.includes("json"))b.text().then(t=>window.__captureExport=t);return old(b)};const a=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download)return;return a.apply(this,arguments)};return true})()');await click('#exportDb');await wait('!!window.__captureExport','database export payload',60000);
 const exported=await eva('(()=>{const d=JSON.parse(window.__captureExport);return {devices:d.devices.length,distinct:new Set(d.devices.map(x=>x.id)).size,effective:d.devices.filter(x=>x.effective).length,knowledge:d.devices.filter(x=>x.knowledgeV13).length,packages:d.knowledgeV13.packageData.packages.length,supplement:d.knowledgeV13.packageData.supplement?.packages?.length,refI03:d.devices.find(x=>x.id==="I03").effective.references.length}})()');
 if(exported.devices!==180||exported.distinct!==180||exported.effective!==180||exported.packages!==11||exported.supplement!==11)throw Error('export mismatch '+JSON.stringify(exported));if(process.env.V13_ALL==='1'&&rows.length===180&&exported.knowledge!==180)throw Error('export missing knowledge');
 for(const id of ['M01','RE04','CC03']){await go(id,'legacy specialist');if(id==='M01')await wait('!!document.querySelector(".mosfet-page")&&!!document.getElementById("mos-structure")&&!!document.getElementById("mos-calc")','MOS specialist preserved');else await wait('!!document.getElementById("rsArt")&&!!document.getElementById("rsInputs")','passive specialist preserved '+id);}
 const result={rows,exported,errors,network,bad,evidence:out};await writeFile(join(out,'results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({pages:rows.length,exported,errors,network,bad,evidence:out}));if(errors.length||network.length||bad.length)throw Error('browser errors; see results.json');
}finally{ws?.close();cp.kill();server.close()}
