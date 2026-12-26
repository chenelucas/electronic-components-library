import test from 'node:test';
import assert from 'node:assert/strict';
import {parameterDefinitions,deviceModels,modelOptions,getModel,getParameter} from './data.mjs';
import {buildCurve,curveModes,curveRead,curveCoverage} from './curves.mjs';
import {calculatorDefinitions,calculateEngineering,getTeachingInputs,modelFieldValue} from './calculators.mjs';
const near=(a,b,t=1e-8)=>assert(Math.abs(a-b)<t*Math.max(1,Math.abs(b)),a+' != '+b);
const run=(id,p={})=>{const r=calculateEngineering(id,{...getTeachingInputs(id),...p});assert(r.ok,r.error);return r;};
const r=(result,label)=>{const found=result.rows.find(x=>x.label===label);assert(found,label);return found.value};
test('device facts source fields, flags, model isolation and missing fields',()=>{
 assert(parameterDefinitions.length>=33);
 for(const m of Object.values(deviceModels)){
  for(const [s,rows] of Object.entries(m.parameters)){assert(parameterDefinitions.some(p=>p.symbol===s),s);
    for(const a of rows){for(const k of ['value','min','typ','max','unit','temperature','testConditions','sourceURL','page','revision','dataType','verificationStatus'])assert(Object.hasOwn(a,k),k);assert(Number.isFinite(a.value));assert(a.min===null||Number.isFinite(a.min));assert(a.typ===null||Number.isFinite(a.typ));assert(a.max===null||Number.isFinite(a.max));assert.equal(a.sourceURL,m.sourceURL);assert.equal(a.dataType,'A');assert(a.page>0);assert.match(a.sourceURL,/^https:\/\/(www\.vishay\.com|www\.onsemi\.com|www\.infineon\.com)\//)}
  }
 }
 assert.equal(getParameter('IRF540','RDS(on)')[0].max,77);
 assert.equal(getParameter('IRF540N','RDS(on)')[0].max,44);
 assert.equal(getParameter('IPT015N10N5','RDS(on)')[0].max,1.5);
 assert.equal(getParameter('FDP2D3N10C','RDS(on)')[0].max,2.3);
 for(const row of getParameter('FDP2D3N10C','ID'))assert.match(row.note,/封装电流上限 120 A/);
 for(const symbol of ['Rg','Ciss','Coss','Crss','Qg','Qgd','Qoss','trr','Qrr'])assert(getParameter('IPT015N10N5',symbol).every(row=>row.note.includes('非逐颗生产测试')),symbol);
 assert.equal(getParameter('IPW65R041CFD7','VDS')[0].min,650);
 assert.equal(getParameter('IPW65R041CFD7','Eoss')[0].typ,14);
 assert.equal(getParameter('IPW65R041CFD7','Co(tr)')[0].typ,1825);
 assert.equal(getParameter('IRF540','Eon').length,0);
 assert.deepEqual(modelOptions('M06'),[]);
 assert.equal(getModel('toString'),null);
 assert.equal(buildCurve('M05','output','IRF540','verified').series.length,0);
});
test('12 curves for 7 types, finite and ordered, positive capacitance/thermal, no model provenance crossover',()=>{
 let verified=0;
 for(const id of ['M01','M02','M03','M04','M05','M06','M07']){
  for(const cm of curveModes){const d=buildCurve(id,cm.id,null,'teaching');assert(d.series.length&&d.source==='teaching',cm.id);
   for(const s of d.series){assert(['D','E'].includes(s.dataType));assert(s.points.length>3);let prev=-Infinity;for(const p of s.points){assert(Number.isFinite(p.x)&&Number.isFinite(p.y),id+' '+cm.id);assert(p.x>=prev);prev=p.x;if(d.xScale==='log')assert(p.x>0);if(d.yScale==='log')assert(p.y>0)}}
  }
 }
 for(const m of Object.values(deviceModels))for(const mode of curveModes){const d=buildCurve(m.pageId,mode.id,m.id,'verified');for(const s of d.series){assert(['A','B'].includes(s.dataType));assert.equal(s.sourceURL,m.sourceURL);assert(s.page>0);if(s.dataType==='B')assert(s.points.length>=3);else assert.equal(s.connect,false);verified++;}}
 assert(verified>35);assert(curveCoverage.IRF540N.includes('rTemp'));
 for(const id of ['M01','M03','M04','M05','M06','M07']){
  const q=buildCurve(id,'qoss').series[0].points,e=buildCurve(id,'eoss').series[0].points;
  for(let i=1;i<q.length;i++){assert(q[i].y>=q[i-1].y);assert(e[i].y>=e[i-1].y);assert(e[i].y<=q[i].y*q[i].x/1000+1e-10)}
 }
 const n=buildCurve('M06','transfer').series[1];assert(curveRead(n,0).y>0);
 const p=buildCurve('M05','gateQ').series[0];assert(p.points.at(-1).y<0);
 near(curveRead({connect:true,points:[{x:1,y:10},{x:100,y:1000}]},10,'log','log').y,100);
});
test('voltage, conduction correct occupancy semantics and inactive values validation',()=>{
 const v=run('voltage',{bus:48,spike:15,rating:100,util:80});near(r(v,'降额裕量'),17);
 near(r(run('conduction',{basis:0,i:20,r:8,duty:NaN}),'单管导通损耗'),3.2);
 near(r(run('conduction',{basis:1,i:20,r:8,duty:25}),'单管导通损耗'),.8);
 assert(!calculateEngineering('conduction',{basis:0,i:NaN,r:8}).ok);
});
test('event energy vs decomposition, no double counting; gate drive and signed gate limits',()=>{
 const direct=run('switching',{mode:0,eon:6,eoff:4,fs:100,onCount:1,offCount:1,extra:1,capLoss:900,rrLoss:800});
 near(r(direct,'芯片开关损耗估算'),1);near(r(direct,'独立额外开通能量'),0);
 const cross=run('switching',{mode:1,v:40,icom:20,tri:20,tfv:30,trv:10,tfi:15,fs:100,onCount:1,offCount:1,extra:1,capLoss:2,rrLoss:1});
 near(r(cross,'单次开通能量（输入或理想重叠）'),20);near(r(cross,'单次关断能量'),10);near(r(cross,'芯片开关损耗估算'),3.3);
 near(r(run('drive',{qg:100,vgon:10,vgoff:0,fs:100,n:4,cycles:1}),'全部驱动电源动态负担'),.4);
 near(r(run('drive',{qg:100,vgon:-10,vgoff:0,fs:100,n:4,cycles:1}),'全部驱动电源动态负担'),.4);
 const gate=run('gate',{vgon:12,vgoff:-2,vp:5,qgd:25,ton:50,toff:50,ron:1,roff:1,rgint:1});
 near(r(gate,'开通外部电阻估算'),12);near(r(gate,'关断外部电阻估算'),12);
 assert.equal(r(run('gate',{vgon:12,vgoff:0,vp:5,qgd:25,ton:2,ron:1,rgint:1}),'开通外部电阻估算'),'目标不可达');
 assert(!calculateEngineering('gate',{...getTeachingInputs('gate'),vp:20}).ok);
});
test('deadtime, parallel independent worst current/power and charge direction',()=>{
 const a=run('deadtime',{i:40,fs:50,count:2,diodeTime:100,channelTime:0,vf:1,r:NaN});
 near(r(a,'两段总导通损耗'),.4);
 assert(!calculateEngineering('deadtime',{...getTeachingInputs('deadtime'),fs:100,count:2,diodeTime:6000}).ok);
 const p=run('parallel',{basis:0,i:100,n:4,r:8,rmin:4,rmax:12});
 near(r(p,'均分时组损耗'),20);near(r(p,'单管最坏全周期 RMS'),50);
 // Rrest=1/(3/0.012)=0.004Ω; peak at Ri=4mΩ, 50A.
 near(r(p,'单管最坏导通功耗'),10);
 const pi=run('parallel',{basis:0,i:10,n:2,r:10,rmin:5,rmax:15});near(r(pi,'单管最坏导通功耗'),.375);
 const z=run('zvs',{qh:130,ql:170,nh:2,nl:1,ic:-5,direction:-1,dt:100,qextra:20});
 near(r(z,'换流总电荷需求'),450);near(r(z,'电荷余量'),50);
 const neg=run('zvs',{qh:130,ql:170,nh:2,nl:1,ic:-5,direction:1,dt:100,qextra:20});near(r(neg,'可用有向电荷'),0);
});
test('thermal mutually exclusive paths, closed-loop fixed point and nonconvergence',()=>{
 const b=run('thermal',{basis:2,tref:40,p:8,jc:.5,cs:.25,sa:2,ja:NaN,limit:125});near(r(b,'估算稳态结温'),62);
 const d=run('iteration',{tref:25,pfixed:1,i:10,r25:10,alpha:1,theta:10,minT:0,maxT:150,limit:125});
 near(r(d,'迭代稳态结温'),47.2222222222);
 const unstable=run('iteration',{tref:25,pfixed:1,i:100,r25:10,alpha:1,theta:5,minT:0,maxT:150,limit:125});
 assert.equal(r(unstable,'温度判定'),'未确定稳定解');
 const field=calculatorDefinitions.find(d=>d.id==='conduction').fields.find(p=>p.key==='r');
 assert.equal(modelFieldValue('IPT015N10N5',field,25).value,1.5);assert.equal(modelFieldValue('IPT015N10N5',field,125),null);
 const voltage=calculatorDefinitions.find(d=>d.id==='voltage').fields.find(p=>p.key==='rating');
 assert.equal(modelFieldValue('IPW65R041CFD7',voltage,-40),null);
 for(const [tool,key] of [['drive','qg'],['gate','qgd'],['gate','rgint'],['zvs','qh'],['zvs','ql']]){const f=calculatorDefinitions.find(d=>d.id===tool).fields.find(p=>p.key===key);assert.equal(modelFieldValue('IPT015N10N5',f,-40),null);assert.equal(modelFieldValue('IPT015N10N5',f,125),null);assert(modelFieldValue('IPT015N10N5',f,25));}
});
test('all 10 teaching calculators baseline calculate, no non-finite output',()=>{
 assert.equal(calculatorDefinitions.length,10);
 for(const d of calculatorDefinitions){const v=getTeachingInputs(d.id),a=calculateEngineering(d.id,v);assert(a.ok,d.id+': '+a.error);assert(a.rows.length);assert(a.rows.every(x=>typeof x.value!=='number'||Number.isFinite(x.value)));}
});
