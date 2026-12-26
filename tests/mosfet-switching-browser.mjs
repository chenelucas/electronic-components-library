// Real local Chromium regression; isolated synthetic browser profile. No server-side or private user data.
import {spawn} from 'node:child_process';
import {resolve,extname,join} from 'node:path';
import {mkdir,mkdtemp,readFile,writeFile,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]||'.'),out=resolve(process.env.QA_EVIDENCE||join(tmpdir(),'el-dpt-evidence-'+Date.now()));await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(out,'chrome-'));const mime={'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.gif':'image/gif','.woff2':'font/woff2'};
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

 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Log.enable');await size(1366,900,false);await call('Page.navigate',{url:url+'/#M01'});await wait('!!document.getElementById("mos-switching")','MOSFET page');
 async function lab(){await eva('document.getElementById("mos-switching").scrollIntoView({block:"start"})');await wait('!!document.querySelector(".mos-dpt[data-state=ready] [data-waves] path")','DPT mount');}
 await lab();const field=(key,val)=>eva('(()=>{let x=document.querySelector(".mos-dpt [data-param='+key+']");x.value='+JSON.stringify(String(val))+';x.dispatchEvent(new Event("input",{bubbles:true}));return true})()');
 const summary=()=>eva('document.querySelector(".mos-dpt [data-summary]").textContent');
 assert.ok((await summary()).includes('Eon 重叠'));assert.equal(await eva('document.querySelectorAll(".mos-dpt [data-now]>div").length'),6);
 const base=await summary();await field('rgOn',12);const rg=await summary();assert.notEqual(base,rg);
 await field('qgd',45);assert.notEqual(await summary(),rg);await field('qgd',1000);assert.equal(await eva('document.querySelector(".mos-dpt").dataset.state'),'invalid');await field('qgd',30);await wait('document.querySelector(".mos-dpt").dataset.state==="ready"','valid again');
 await click('.mos-dpt [data-zoom=all]');await click('.mos-dpt [data-play]');await sleep(320);let slider=await eva('Number(document.querySelector(".mos-dpt [data-scrub]").value)');assert(slider>0);
 await click('.mos-dpt [data-play]');let stopped=await eva('document.querySelector(".mos-dpt [data-scrub]").value');await sleep(200);assert.equal(await eva('document.querySelector(".mos-dpt [data-scrub]").value'),stopped);
 await click('.mos-dpt [data-zoom=on]');const stage=await eva('document.querySelector(".mos-dpt [data-stage-title]").textContent');await click('.mos-dpt [data-next]');assert.notEqual(await eva('document.querySelector(".mos-dpt [data-stage-title]").textContent'),stage);
 await eva('document.dispatchEvent(new CustomEvent("mosfet-highlight",{detail:{symbol:"Qgd"}}));true');assert.match(await eva('document.querySelector(".mos-dpt [data-stage-title]").textContent'),/米勒平台/);
 await eva('document.querySelector("#mos-model").value="IRF540";document.querySelector("#mos-model").dispatchEvent(new Event("change"));true');await lab();await wait('document.querySelector(".mos-dpt [data-param=qg]").value==="72"','verified model reference imported');
 assert.equal(await eva('document.querySelector(".mos-dpt [data-param=qgd]").value'),'32');assert.match(await eva('document.querySelector(".mos-dpt [data-origin=plateau]").textContent'),/教学假设/);
 await size(390,844,true);await eva('document.querySelector(".mos-dpt [data-waves]").scrollIntoView({block:"center"})');await sleep(250);console.log(await eva('(()=>{const x=document.querySelector(".mos-dpt"),r=x.getBoundingClientRect();return {width:x.clientWidth,sw:x.scrollWidth,off:[...x.querySelectorAll("*")].map(a=>({tag:a.tagName,cl:a.getAttribute("class"),t:a.textContent?.slice(0,30),w:a.getBoundingClientRect().width,right:a.getBoundingClientRect().right})).filter(a=>a.right>r.right+3).slice(0,20)}})()'));assert.deepEqual(await eva('(()=>{const x=document.querySelector(".mos-dpt"),m=document.querySelector("#main");return [x.scrollWidth<=x.clientWidth+2,m.scrollWidth<=m.clientWidth+3]})()'),[true,true]);
 const pos=await eva('(()=>{const r=document.querySelector(".mos-dpt [data-waves]").getBoundingClientRect();return {x:r.left+r.width*.68,y:r.top+Math.min(180,r.height*.5)}})()');
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(70);assert(Number(await eva('document.querySelector(".mos-dpt [data-scrub]").value'))>0);
 await snap('DPT-mobile-wave');
 for(const id of ['M05','M06']){await go(id,named(id));await lab();assert.match(await eva('document.querySelector(".mos-dpt").innerText'),/不代表本条器件的定量结果/)}
 await go('RE04',named('RE04'));await wait('!!document.querySelector("#rCalc")','legacy resistor');await go('CC03',named('CC03'));await wait('!!document.querySelector("#rCalc")','legacy capacitor');
 assert.equal(errors.length,0,JSON.stringify(errors.filter(x=>x)));assert.equal(network.length,0,JSON.stringify(network));assert.equal(bad.length,0,JSON.stringify(bad));
 console.log(JSON.stringify({passed:'DPT model reference, parameter response, invalid recovery, play/pause/step, cross-highlight, mobile touch, PMOS/depletion scope and legacy entry',errors,network,bad,evidence:out}));
}finally{ws?.close();cp.kill();server.close()}
