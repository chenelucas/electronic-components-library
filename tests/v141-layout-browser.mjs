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

 await call('Runtime.enable');await call('Page.enable');await call('Network.enable');await call('Log.enable');
 const ids=Object.keys(JSON.parse(await readFile(join(root,"knowledge-v14/manifest.json"),"utf8")).items);assert.equal(ids.length,180);
 for(const width of [1366,390]){
   await size(width,width===390?844:900,width===390);
   for(const id of ids){
     await call('Page.navigate',{url:url+'/#'+id});
     await wait('!!document.querySelector("#v14-1 .v14-hero-grid")&&document.querySelector("#v14-1 .v14-eyebrow")?.textContent.includes('+JSON.stringify(id)+')','ready '+id);
     await wait('!document.querySelector("#v14-1 .v14-hero-grid img")||document.querySelector("#v14-1 .v14-hero-grid img")?.complete&&document.querySelector("#v14-1 .v14-hero-grid img")?.naturalWidth>0','image '+id);
     await eva('document.querySelector("#v14-1").scrollIntoView({block:"start"})');await sleep(15);
     const q=await eva('(()=>{const section=document.querySelector("#v14-1"),h=section.querySelector("h1").getBoundingClientRect(),lead=section.querySelector(".v14-why").getBoundingClientRect(),fig=section.querySelector(".v14-hero-grid .v14-figure")?.getBoundingClientRect(),tools=section.querySelector(".v14-hero-tools").getBoundingClientRect(),s=section.getBoundingClientRect();return {heading:h.bottom,leadBottom:lead.bottom,hasFigure:!!fig,figureTop:fig?.top,figureLeft:fig?.left,toolsLeft:tools.left,toolsTop:tools.top,figureBottom:fig?.bottom,sectionHeight:s.height,buttons:section.querySelectorAll(".v14-quick button").length,fav:section.querySelectorAll("#favorite").length,compare:section.querySelectorAll("#compareAdd").length,overflow:document.documentElement.scrollWidth-innerWidth,mainOverflow:document.querySelector("#main").scrollWidth-document.querySelector("#main").clientWidth}})()');
     if(q.hasFigure)assert(q.figureTop>=q.leadBottom-1,JSON.stringify(q));assert.equal(q.buttons,11);assert.equal(q.fav,1);assert.equal(q.compare,1);assert(q.overflow<=1&&q.mainOverflow<=1,JSON.stringify(q));if(q.hasFigure)assert(q.toolsTop>=q.figureBottom&&Math.abs(q.figureLeft-q.toolsLeft)<2,JSON.stringify(q));else assert(q.toolsTop>=q.leadBottom,JSON.stringify(q));rows.push({id,width,...q});if(rows.length%30===0)console.log("checked "+rows.length+"/360");
     if(id==='CC03'&&(width===1366||width===390)){await snap('CC03-'+width);await click('#v14-1 .v14-imgbtn');await sleep(90);assert(await eva('!!document.querySelector("dialog[open]")'),"image click");await eva('document.querySelector("dialog[open]").close()');}
   }
 }
 await click('#favorite');await click('#compareAdd');await writeFile(join(out,"results.json"),JSON.stringify({rows,errors,network,bad},null,2));console.log(JSON.stringify({views:rows.length,devices:new Set(rows.map(r=>r.id)).size,missingHero:rows.filter(r=>!r.hasFigure).map(r=>r.id),errors,network,bad,evidence:out}));assert.equal(rows.length,360);assert.equal(errors.length,0);assert.equal(network.length,0);assert.equal(bad.length,0);
}finally{ws?.close();cp.kill();server.close()}
