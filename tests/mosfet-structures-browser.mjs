import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdtemp,mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {join,resolve,extname,sep} from 'node:path';
import {tmpdir} from 'node:os';
import {structureMarkup} from '../mosfet/structure.mjs';
import {equivalentMarkup} from '../mosfet/equivalent.mjs';
const root=resolve(process.argv[2]||'.'),capture=resolve(process.argv[3]||'.qa-mosfet-structure');await mkdir(capture,{recursive:true});
const ids=['M01','M02','M03','M04','M05','M06','M07'];
assert.equal(new Set(ids.map(id=>structureMarkup(id).s)).size,7);
const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',profile=await mkdtemp(join(tmpdir(),'qa-mosfet-'));
const mime={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.glb':'model/gltf-binary'};
const server=createServer(async(req,res)=>{try{const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/+/,'')||'index.html';const path=resolve(root,name);if(!path.startsWith(root+sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch(e){res.writeHead(404).end('not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const proc=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));async function until(fn,timeout=15000){const start=Date.now();for(;;){const v=await fn();if(v)return v;if(Date.now()-start>timeout)throw Error('timeout');await sleep(100)}}
let ws,seq=0;const pending=new Map(),errors=[];
try{
 const port=await until(async()=>{try{return (await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0]}catch{return null}});
 const page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 ws.onmessage=({data})=>{const v=JSON.parse(data);if(v.id){const p=pending.get(v.id);if(p){pending.delete(v.id);v.error?p.reject(v.error):p.resolve(v.result)}}else if(v.method==='Runtime.exceptionThrown')errors.push(v.params.exceptionDetails.exception?.description||v.params.exceptionDetails.text)};
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))});
 const eva=async expression=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'eval failed');return r.result.value};
 const click=async selector=>assert(await eva('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e)return false;if(typeof e.click==="function")e.click();else e.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true}));return true})()'),selector);
 const wait=selector=>until(()=>eva('!!document.querySelector('+JSON.stringify(selector)+')'));
 const size=async(width,height,mobile)=>{await call('Emulation.setDeviceMetricsOverride',{width,height,screenWidth:width,screenHeight:height,deviceScaleFactor:1,mobile});await sleep(300)};
 const scroll=async selector=>{await wait(selector);await eva('document.querySelector('+JSON.stringify(selector)+').scrollIntoView({block:"center"})');await sleep(300)};
 const captureAt=async(name,selector)=>{await scroll(selector);const snap=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(join(capture,name+'.png'),Buffer.from(snap.data,'base64'))};
 const ends=(x)=>eva('(()=>{const e=document.querySelector('+JSON.stringify(x)+');if(!e)return null;let q=e.getPointAtLength(0),p=e.getPointAtLength(e.getTotalLength());return [q.x,q.y,p.x,p.y]})()');
 const eqEnds=(part,xy)=>ends('.eq-svg [data-eq-part="'+part+'"] .eq-component').then(x=>{assert(x,part);x.forEach((v,i)=>assert.ok(Math.abs(v-xy[i])<.01,part+' endpoints '+x+' vs '+xy))});
 const within=async selector=>{const q=await eva('(()=>{const e=document.querySelector('+JSON.stringify(selector)+'),r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,w:innerWidth,doc:document.documentElement.scrollWidth}})()');assert.ok(q.doc<=q.w+1&&q.left>=-1&&q.right<=q.w+1&&q.width>200,JSON.stringify(q));};
 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Network.setBlockedURLs',{urls:['https://*']});
 for(const id of ids){
  await size(1440,900,false);await call('Page.navigate',{url:url+'/?qa='+id+'#'+id});await wait('.mosfet-page[data-mos-id="'+id+'"] .mos-cross');
  const type=await eva('document.querySelector(".mos-structure [aria-pressed=true]").dataset.state');assert.equal(type,id==='M06'?'on':'cutoff');
  await click('[data-state=on]');const e=await ends('[data-carrier]'),i=await ends('[data-current]');
  assert(e&&i);if(id==='M05'){assert.deepEqual(e,i);assert.match(await eva('document.querySelector("[data-carrier-legend]").textContent'),/空穴/);}else{assert.deepEqual(e,[i[2],i[3],i[0],i[1]]);assert.match(await eva('document.querySelector("[data-carrier-legend]").textContent'),/电子运动/);}
  await click('[data-state=reverse]');assert.equal(await eva('document.querySelector("[data-carrier]").getAttribute("d")'),'');
  const r=await ends('[data-current]');if(id==='M07'){assert.ok(r[0]<100&&r[2]>330);}else if(id==='M05')assert.ok(r[1]>260&&r[3]<100);else assert.ok(r[1]<100&&r[3]>260);
  await click('[data-state=cutoff]');assert.equal(await eva('document.querySelector("[data-current]").getAttribute("d")'),'');if(id==='M06')assert.match(await eva('document.querySelector("[data-state-note]").textContent'),/负 VGS/);
  await eva('window.qaEvents=[];window.addEventListener("mosfet-highlight",e=>window.qaEvents.push(e.detail))');
  await click('[data-region-button=bodycontact]');assert.match(await eva('document.querySelector("[data-region-info]").textContent'),id==='M05'?/N\+ 重掺杂体接触/:/P\+ 体接触/);assert.ok(await eva('window.qaEvents.some(x=>x.region==="bodycontact")'));
  await click('[data-region-button=diode]');assert(await eva('!!document.querySelector(".mos-cross [data-region=diode].mos-region-selected")'));
  if(id==='M03')assert(await eva('document.querySelector(".mos-cross").textContent.includes("接 S（剖面外互连）")'));
  if(id==='M04')assert.equal(await eva('document.querySelector("[data-region=pillars]").querySelectorAll("rect").length'),2);
  if(id==='M07')assert(await eva('document.querySelector(".mos-cross").textContent.includes("G 场板")'));
  await click('[data-state=on]');await captureAt(id+'-structure-desktop','.mos-cross');
  await scroll('#mos-equivalent');await wait('.eq-svg');
  await click('[data-eq-mode=dynamic]');assert(await eva('!!document.querySelector(".eq-svg [data-eq-part=sw]")'));
  await click('[data-eq-part=cgd]');assert(await eva('window.qaEvents.some(x=>x.source==="equivalent"&&x.symbol==="Crss")'));
  assert(await eva('!!document.querySelector(".mos-cross [data-region=gate].mos-region-selected")'));
  await eqEnds('cgd',[222,66,222,118]);await eqEnds('cgs',[222,144,222,196]);await eqEnds('cds',[363,106,363,158]);await eqEnds('diode',[414,101,414,163]);await eqEnds('rg',[120,132,188,132]);
  for(const mode of ['ideal','static','package','driver','thermal']){
   await click('[data-eq-mode='+mode+']');
   if(mode==='package'||mode==='driver'){await eqEnds('lg',[74,132,130,132]);await eqEnds('rg',[138,132,206,132]);await eqEnds('ld',[282,18,282,47]);await eqEnds(mode==='package'?'ls':'cs',[282,216,282,259]);}
   if(mode==='thermal'){await eqEnds('rjc',[168,54,168,114]);await eqEnds('rca',[168,144,168,204]);await eqEnds('cj',[256,65,256,117]);assert(await eva('Array.from(document.querySelectorAll(".eq-wire")).some(p=>p.getAttribute("d").includes("H256V117M256 65V43H168"))'));}
   if(id==='M01'||id==='M05'&&mode==='driver'||id==='M06'&&mode==='ideal')await captureAt(id+'-'+mode+'-desktop','.eq-svg');
  }
  await click('[data-eq-mode=dynamic]');await size(390,844,true);await scroll('.mos-cross');await within('.mos-cross');await click('#theme');await sleep(200);await captureAt(id+'-structure-mobile-dark','.mos-cross');
  await scroll('.eq-svg');await within('.eq-svg');assert(await eva('document.documentElement.dataset.theme==="dark"'));await captureAt(id+'-dynamic-mobile-dark','.eq-svg');
  await click('#theme');assert(await eva('document.documentElement.dataset.theme==="light"'));
  console.log(id,'structure, three directions, region/parameter event, all 6 equivalent modes, mobile dark PASS');
 }
 assert.equal(errors.length,0,errors.join('\n'));console.log('All 7 unique MOSFET structures pass actual Chrome and node endpoint verification');
}finally{ws?.close();proc.kill();server.close()}
