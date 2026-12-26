import {test} from 'node:test';
import assert from 'node:assert/strict';
import {solveSwitching} from '../mosfet/switching-math.mjs';
import {referenceInputs} from '../mosfet/switching.mjs';
import {getModel,modelOptions} from '../mosfet/data.mjs';
const close=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1e-12,Math.abs(a),Math.abs(b)),a+' != '+b);
const phase=(m,k,p=2)=>m.stages.find(s=>s.phase===k&&s.pulse===p);
test('DPT first RL pulse reaches current after diode gap; second RL hold actual current rises',()=>{
 const m=solveSwitching(),{v,model:a}=m,L=v.Lload*1e-6,R=a.rd;
 close(a.goal1,v.load+v.vDiode*v.gap*1e-6/L);
 const firstOn=phase(m,'holdOn',1),gap=phase(m,'freewheel',1);
 close(firstOn.sample(firstOn.duration).il,a.goal1);close(gap.sample(gap.duration).il,v.load);
 close(phase(m,'onDelay').sample(0).il,v.load);
 const i=v.bus/R+(v.load-v.bus/R)*Math.exp(-R*v.pulse2*1e-6/L);
 close(m.summary.iEnd2,i);close(phase(m,'offMiller').sample(0).id,i);
 assert.ok(m.ranges.on[1]<m.ranges.off[0]);assert.ok(m.duration>m.ranges.off[1]);
});
test('RC delay and linear Miller Q=I*t; physically synchronized VGS, IG, VDS, ID and power',()=>{
 const m=solveSwitching(),{v,model:a}=m;
 const on=phase(m,'onMiller'),off=phase(m,'offMiller'),delay=phase(m,'onDelay');
 const g0=delay.sample(0).vgs,th=a.th;
 close(delay.duration,a.rOn*a.cg*Math.log((v.vgOn-g0)/(v.vgOn-th)));
 for(const [s,R,drv] of [[on,a.rOn,v.vgOn],[off,a.rOff,v.vgOff]]){
  const p=s.sample(0),mid=s.sample(s.duration/2),z=s.sample(s.duration);
  close(p.vgs,mid.vgs);close(p.ig,(drv-p.vgs)/R);close(s.qDelta,p.ig*s.duration);
  close(Math.abs(s.qDelta),a.cgd*Math.abs(p.core-z.core));close(mid.core,(p.core+z.core)/2);assert.equal(mid.id,mid.il);
 }
 for(const s of m.stages)for(let j=0;j<=8;j++){const x=s.sample(s.duration*j/8);assert.ok([x.vgs,x.ig,x.vds,x.id,x.il,x.p,x.q].every(Number.isFinite));close(x.p,x.vds*x.id);close(x.id+x.diode,x.il);assert.ok(x.id>=0)}
 assert.ok(m.summary.eon>0&&m.summary.eoff>0);
 const integrated=m.stages.filter(s=>s.pulse===2&&(s.phase==='onRise'||s.phase==='onMiller')).reduce((a,s)=>a+s.energy,0);close(integrated,m.summary.eon);
});
test('controls act on correct physical mechanisms, not waveform stretch',()=>{
 const m=solveSwitching(),moreRg=solveSwitching({rgOn:12}),moreOff=solveSwitching({rgOff:12}),moreQ=solveSwitching({qgd:45}),higherV=solveSwitching({bus:500}),hot=solveSwitching({tj:125}),f=solveSwitching({fs:130}),noL=solveSwitching({lPar:0}),i=solveSwitching({load:30});
 close(phase(moreRg,'onMiller').duration,phase(m,'onMiller').duration*2);
 close(phase(moreRg,'offMiller').duration,phase(m,'offMiller').duration);close(phase(moreOff,'offMiller').duration,phase(m,'offMiller').duration*2);
 assert.ok(phase(moreQ,'onMiller').duration>phase(m,'onMiller').duration);
 assert.ok(phase(higherV,'onMiller').duration>phase(m,'onMiller').duration);
 assert.ok(phase(i,'onMiller').sample(0).vgs>phase(m,'onMiller').sample(0).vgs);
 assert.ok(hot.model.rd>m.model.rd);assert.ok(hot.model.th<m.model.th);
 close(f.duration,m.duration);close(f.summary.pSwitch,2*m.summary.pSwitch);close(f.summary.gateLoss,2*m.summary.gateLoss);
 assert.ok(m.summary.peakV>noL.summary.peakV);close(m.summary.eoff,noL.summary.eoff);close(noL.summary.peakV,m.model.vc);
 for(const x of [{qg:10,qgd:20},{vgOn:3},{vgOff:4},{rgOn:0,rInternal:0,rDriverOn:0},{plateau:2},{Lload:0}])assert.throws(()=>solveSwitching(x));
});
test('reference charge conditions matched; unverified plateau remains marked as teaching assumption',()=>{
 const base=referenceInputs(getModel('IRF540'));assert.equal(base.value.bus,80);assert.equal(base.value.load,17);assert.equal(base.value.vgOn,10);assert.equal(base.value.qg,72);assert.equal(base.value.qgd,32);assert.equal(base.mode,'max');assert.ok(!base.basis.plateau);
 for(const id of ['M01','M02','M03','M04'])for(const opt of modelOptions(id)){const p=referenceInputs(getModel(opt.id));assert.ok(p.matched);assert.doesNotThrow(()=>solveSwitching(p.value),opt.id)}
 assert.ok(!referenceInputs(null).matched);assert.equal(referenceInputs(null).value.bus,400);
});
