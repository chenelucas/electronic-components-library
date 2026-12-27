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
 const ids=JSON.parse(await readFile(join(root,'power-knowledge/packages.json'),'utf8')).packages.map(p=>p.id);
 await call('Page.navigate',{url:url+'/#package-'+ids[0]});
 const packs=[];
 for(const id of ids){
  await eva('location.hash='+JSON.stringify('#package-'+id));await wait('!!document.getElementById('+JSON.stringify('pkg-'+id)+')','pack '+id);
  await eva('(()=>{for(const i of document.querySelectorAll("#main img"))i.loading="eager";return true})()');
  await wait('Array.from(document.querySelectorAll("#main img")).every(i=>i.complete&&i.naturalWidth>0)','package image '+id);
  const desktop=await zoom();await size(390,844,true);await sleep(30);const mobile=await zoom();await size(1366,900,false);
  packs.push({id,desktop,mobile});if(desktop.main>1||mobile.main>1||desktop.body>1||mobile.body>1)throw Error('overflow '+id);
  if(id==='TOLT'||id==='QDPAK')await snap('package-'+id);
 }
 const result={packages:packs,errors,network,bad,evidence:out};await writeFile(join(out,'packages-result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({packages:packs.length,errors,network,bad,evidence:out}));assert.equal(errors.length,0);assert.equal(network.length,0);assert.equal(bad.length,0);
}finally{ws?.close();cp.kill();server.close()}
