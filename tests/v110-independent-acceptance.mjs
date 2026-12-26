// Real local Chromium regression; isolated synthetic browser profile. No server-side or private user data.
import {spawn} from 'node:child_process';
import {resolve,extname,join} from 'node:path';
import {mkdir,mkdtemp,readFile,writeFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]||'.'),out=resolve(process.env.QA_EVIDENCE||join(tmpdir(),'el-v110-independent-'+Date.now()));await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'el-mos-profile-'));const mime={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.gif':'image/gif','.woff2':'font/woff2'};
const bad=[],errors=[],network=[],rows=[];
const server=createServer(async(req,res)=>{const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname),f=resolve(root,path.slice(1)||'index.html');try{if(f!==root&&!f.startsWith(root+'\\')&&!f.startsWith(root+'/'))throw Error('outside root');if(path==='/favicon.ico'){res.writeHead(204).end();return}const data=await readFile(f);res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(data)}catch(e){bad.push(path);res.writeHead(404).end('not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const cp=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--disable-component-update','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','--no-first-run','--remote-debugging-port=0','--no-proxy-server','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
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

 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Log.enable');await size(1366,900,false);await call('Page.navigate',{url:url+'/#M01'});await wait('!!document.querySelector(".mosfet-page")','initial mosfet');
 const dpts={},stats={teaching:0,verifiedA:0,verifiedB:0,verifiedMissing:0};
 const {curveModes}=await import('../mosfet/curves.mjs');const {modelOptions}=await import('../mosfet/data.mjs');
 const cur=()=>eva('(()=>{const h=document.querySelector("[data-mos-module=curves]");return {source:h.querySelector("[aria-label=曲线来源]")?.value,mode:h.querySelector("[aria-label=MOSFET特性曲线]")?.value,legend:[...h.querySelectorAll(".mos-curve-legend-item")].map(e=>e.innerText),text:h.innerText}})()');
 async function curveHost(){await eva('document.getElementById("mos-curves").scrollIntoView({block:"start"})');await wait('!!document.querySelector("[data-mos-module=curves] [aria-label=MOSFET特性曲线]")','curve controls')}
 async function setMode(id){await eva('(()=>{const s=document.querySelector("[aria-label=MOSFET特性曲线]");s.value='+JSON.stringify(id)+';s.dispatchEvent(new Event("change"));return true})()')}
 for(const id of ['M01','M02','M03','M04','M05','M06','M07']){
  await go(id,named(id));const sections=await eva('[...document.querySelectorAll(".mosfet-page>section")].map(e=>[e.id,e.querySelector("h2")?.innerText??""])');
  assert.equal(sections.length,14,id+' section count');assert.equal(new Set(sections.map(s=>s[0])).size,14);dpts[id]=sections.map(s=>s[0]);
  await curveHost();assert.equal((await cur()).source,'teaching');
  const options=await eva('[...document.querySelector("#mos-model").options].map(x=>x.value)');assert.deepEqual(options,['',...modelOptions(id).map(x=>x.id)]);
  for(const k of curveModes){await setMode(k.id);const r=await cur();assert.equal(r.mode,k.id);assert(r.legend.length>0,id+' '+k.id);assert(r.legend.every(x=>/D ·|E ·/.test(x)),id+' '+k.id+' provenance');stats.teaching++}
  for(const mod of modelOptions(id)){
   await eva('(()=>{const s=document.querySelector("#mos-model");s.value='+JSON.stringify(mod.id)+';s.dispatchEvent(new Event("change"));return true})()');await curveHost();await wait('document.querySelector("[aria-label=曲线来源]").value==="verified"','model binding');
   for(const k of curveModes){await setMode(k.id);const r=await cur();
    assert.equal(r.source,'verified');assert(r.legend.every(x=>/A ·|B ·/.test(x)),mod.id+' '+k.id+' verified provenance');
    if(!r.legend.length){assert.match(r.text,/待补|未完成|未核对/);stats.verifiedMissing++}else if(r.legend.some(x=>x.includes('B ·')))stats.verifiedB++;else stats.verifiedA++;
   }
  }
 }
 assert.deepEqual(stats,{teaching:84,verifiedA:23,verifiedB:15,verifiedMissing:22});
 await go('M02',named('M02'));await curveHost();await setMode('output');
 // A/B/teaching sources and actual controls, not only the curve generator.
 await eva('(()=>{let s=document.querySelector("#mos-model");s.value="IPT015N10N5";s.dispatchEvent(new Event("change"));return true})()');await curveHost();await wait('document.querySelector("[aria-label=曲线来源]").value==="verified"','M02 verified');
 await setMode('output');assert((await cur()).legend.some(x=>x.includes('B ·')));
 await eva('(()=>{for(const x of document.querySelectorAll(".mos-curve-legend input:checked"))x.click();return true})()');assert.match((await cur()).text,/请勾选曲线图例/);
 await eva('(()=>{let x=document.querySelector(".mos-curve-legend input");x.click();return true})()');assert.match((await cur()).text,/工作点游标/);
 const old=await eva('document.querySelector(".mos-eng-reading").innerText');
 await eva('(()=>{for(const [l,v] of [["横轴缩放","3"],["缩放视窗中心","75"],["游标位置","950"]]){const x=document.querySelector("[aria-label="+l+"]");x.value=v;x.dispatchEvent(new Event("input"))}return true})()');assert.notEqual(await eva('document.querySelector(".mos-eng-reading").innerText'),old);
 await eva('document.querySelector(".mos-curve button:nth-of-type(2)").click()');assert(await eva('!!document.querySelector(".mos-curve-full")'));
 await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});assert(!(await eva('!!document.querySelector(".mos-curve-full")')));
 await size(390,844,true);await eva('document.querySelector(".mos-curve-stage").scrollIntoView({block:"center"})');await sleep(160);
 const p=await eva('(()=>{const r=document.querySelector(".mos-curve-stage svg").getBoundingClientRect();return {x:r.left+r.width*.28,y:r.top+r.height*.45}})()');
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});const before=await eva('document.querySelector("[aria-label=游标位置]").value');await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.notEqual(await eva('document.querySelector("[aria-label=游标位置]").value'),before);await snap('mos-curves-touch-independent');
 await size(1366,900,false);async function query(q,id){await click('#all');await eva('(()=>{const s=document.querySelector("#query");s.value='+JSON.stringify(q)+';s.dispatchEvent(new Event("input"));return true})()');await wait('!!document.querySelector("#tree [data-id='+id+']")','query '+q);await sleep(100)}
 for(const [q,id]of [['IRF540N','M01'],['FDP2D3N10C','M03'],['LDMOS','M07'],['PMOS','M05'],['耗尽','M06'],['ZθJC','M01'],['Qgd','M04'],['Eoss','M02']])await query(q,id);
 await click('#all');await click('#qualityNav');await wait('!!document.querySelector("#quality")','quality');const quality=await eva('document.querySelector("#quality").innerText');assert.match(quality,/38\s*\/\s*60|38\s*个/);await click('#compareNav');await click('#openMosCompare');await wait('document.querySelector("#mosCompareHost")?.querySelectorAll("select").length===3','comparison controls');
 const selectAria=await eva('[...document.querySelectorAll("#mosCompareHost select")].map(x=>x.getAttribute("aria-label")||x.labels?.[0]?.textContent||"")');
 assert(selectAria.every(Boolean),JSON.stringify(selectAria));
 assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(network.length,0,JSON.stringify(network));assert.equal(bad.length,0,JSON.stringify(bad));
 console.log(JSON.stringify({sections:Object.keys(dpts).length*14,stats,selectAria,errors,network,bad,evidence:out}));
}finally{ws?.close();cp.kill();server.close()}
