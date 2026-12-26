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
 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Log.enable');await size(1366,900,false);await call('Page.navigate',{url:url+'/#RE04'});await wait('document.querySelector("#rCalc")','resistor');
 assert(await eva('document.querySelectorAll("[data-math]").length>0'));await click('#rCalc [data-math]');await wait('!!document.querySelector("#rsInputs input")','resistor calc');
 await go('CC03',named('CC03'));assert(await eva('document.querySelectorAll("[data-math]").length>0'));await click('#rCalc [data-math]');await wait('!!document.querySelector("#rsInputs input")','cap calc');console.log('legacy resistor / capacitor interactive calculators OK');
 const start=Date.now();for(const r of items){await go(r.id,r.name);rows.push(r.id)}
 console.log('all',rows.length,'existing IDs reachable in',Date.now()-start,'ms');
 for(const id of ['M01','M02','M03','M04','M05','M06','M07']){
  await go(id,named(id));await wait('!!document.querySelector("[data-state=cutoff]")','structure '+id);
  assert.equal(await eva('document.querySelectorAll(".mosfet-page>section").length'),14);
  for(const state of ['cutoff','turnon','on','turnoff','reverse']){assert(await click('[data-state='+state+']'));assert.equal(await eva('document.querySelector("[data-state='+state+']").getAttribute("aria-pressed")'),'true');}
  assert(await click('[data-region-button=gate]'));await wait('!!document.querySelector("[data-region-info]")?.textContent','region');
  if(id==='M05')assert(await eva('document.querySelector("[data-state-note]").textContent.includes("D→S")'));
  if(id==='M06')assert(await eva('document.querySelector("[data-state-note]").textContent.includes("负")'));
  await eva('document.getElementById("mos-equivalent").scrollIntoView()');await wait('!!document.querySelector("[data-eq-mode=dynamic]")','equivalent');for(const mode of ['ideal','static','dynamic','package','driver','thermal'])assert(await click('[data-eq-mode='+mode+']'));
  await eva('document.getElementById("mos-structure").scrollIntoView()');if(id==='M01'||id==='M04'||id==='M07')await snap('structure-'+id);
 }
 // Source data, selector and module lazy linkage at multiple viewports.
 await go('M02',named('M02'));await wait('!!document.querySelector("#mos-model")','model selector');await eva('document.getElementById("mos-params").scrollIntoView();const s=document.querySelector("#mos-model");s.value="IPT015N10N5";s.dispatchEvent(new Event("change"));true');await wait('document.querySelector("[data-mos-module=data]").innerText.includes("IPT015N10N5")','real model');
 for(const [w,h] of [[360,800],[390,844],[430,900],[768,1024],[1366,900],[1920,1080]]){
  await size(w,h,w<=430);for(const id of ['mos-name','mos-structure','mos-equivalent','mos-params','mos-curves','mos-switching','mos-calc','mos-compare','mos-refs']){
   await eva('document.getElementById('+JSON.stringify(id)+').scrollIntoView()');await sleep(90);
   const dims=await zoom();assert(dims.body<=1&&dims.main<=4,JSON.stringify({w,id,...dims}));if((w===390||w===1366)&&['mos-name','mos-equivalent','mos-curves','mos-switching','mos-calc'].includes(id))await snap(id+'-'+w);
  }
  await eva('document.getElementById("mos-structure").scrollIntoView()');await snap('responsive-'+w);
  await click('#theme');await sleep(30);assert(await eva('document.documentElement.dataset.theme==="dark"||document.documentElement.dataset.theme==="light"'));
 }
 await size(1366,900,false);await eva('document.getElementById("mos-name").scrollIntoView()');await click('#favorite');await click('#compareAdd');assert(await eva('localStorage.getItem("power-part-library/settings-v1").includes("M02")'));
 await click('#history');assert(await eva('!!document.querySelector("#tree [data-id=M02]")'));await click('#all');await eva('const q=document.querySelector("#query");q.value="IPT015N10N5";q.dispatchEvent(new Event("input"));true');await wait('document.querySelector("#count").innerText.startsWith("1 /")','model search');
 await click('#all');await click('#compareNav');await wait('!!document.querySelector("#openMosCompare")','compare');await click('#openMosCompare');await wait('document.querySelector("#mosCompareHost").textContent.length>80','special comparison');
 await click('#qualityNav');await wait('document.querySelector("#quality").textContent.includes("MOSFET 结构交互")','quality');
 await click('#workbench');await wait('!!document.querySelector("#openMosSwitching")','lab preserved');await click('#openMosSwitching');await wait('document.querySelector("#mosSwitchHost").textContent.length>70','isolated DPT lab');
 assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(network.length,0,JSON.stringify(network));assert.equal(bad.length,0,JSON.stringify(bad));
 const result={allExisting:rows.length,ids:rows,mosfetPages:7,widths:[360,390,430,768,1366,1920],errors,network,bad,evidence:out};await writeFile(join(out,'results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{ws?.close();cp.kill();server.close()}
