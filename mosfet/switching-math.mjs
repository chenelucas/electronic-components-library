// Educational hard-switching double-pulse model. Units in SI internally.
// No part number or datasheet values are implied by the default assumptions.
export const defaults=Object.freeze({
 bus:400,load:20,fs:65,Lload:200,gap:3,pulse2:.5,vDiode:.8,
 vgOn:12,vgOff:-2,rgOn:5,rgOff:5,rDriverOn:1,rDriverOff:1,rInternal:1,
 qg:80,qgd:30,qRefVds:400,qRefVgs:12,plateau:6,plateauRefI:20,vth25:3,
 tj:25,rdson25:25,rTemp:0.45,vthTemp:-2,gmTemp:-.15,lPar:15
});
export const specs=[
 ['bus','直流母线 Vbus','V',1,2000,.1],['load','第二次开通目标负载电流','A',.01,400,1],
 ['fs','估算工作频率 fs','kHz',.1,1000,1],['Lload','负载电感','µH',.1,10000,10],
 ['gap','两脉冲间完整续流时间','µs',.01,10000,.1],['pulse2','第二次完全导通保持时间','µs',.01,10000,.1],
 ['vDiode','高侧续流等效正向压降','V',0,5,.1],
 ['vgOn','驱动高电平','V',.1,40,.1],['vgOff','驱动低电平','V',-20,20,.1],
 ['rgOn','开通外置栅阻','Ω',0,1000,.1],['rgOff','关断外置栅阻','Ω',0,1000,.1],
 ['rDriverOn','驱动源电阻','Ω',0,100,.1],['rDriverOff','驱动灌电阻','Ω',0,100,.1],
 ['rInternal','器件内部栅阻','Ω',0,100,.1],['qg','参考总栅电荷 Qg','nC',.1,10000,1],
 ['qgd','参考米勒电荷 Qgd','nC',.01,10000,1],['qRefVds','电荷曲线参考 VDS','V',1,2000,1],
 ['qRefVgs','Qg 的参考正栅压（从 0 V 起）','V',.1,40,.1],
 ['plateau','25°C、参考电流的米勒平台','V',.1,20,.1],['plateauRefI','米勒平台参考漏极电流','A',.01,400,1],
 ['vth25','25°C 等效导通起点 Vth','V',.01,15,.1],
 ['tj','结温（外部给定，非热仿真）','°C',-55,175,1],
 ['rdson25','25°C 完全导通 RDS(on)','mΩ',.01,2000,.1],
 ['rTemp','RDS(on) 线性温度系数（假设）','%/°C',-.2,2,.01],
 ['vthTemp','Vth 温度系数（假设）','mV/°C',-20,20,.1],
 ['gmTemp','gm 线性温度系数（假设）','%/°C',-1,1,.01],
 ['lPar','功率换流回路寄生电感 Lpar','nH',0,500,1]
];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const safe=x=>Number.isFinite(x);
const fail=reason=>{throw new RangeError(reason)};
const F1=1e-9, F2=1e-6;
function integral(f,t){if(!(t>0))return 0;const n=96;let x=f(0)+f(t);for(let j=1;j<n;j++)x+=(j%2?4:2)*f(t*j/n);return x*t/(3*n)}
export function solveSwitching(input={}){
 const v={...defaults,...input};
 for(const [key,label,,min,max] of specs)if(!safe(v[key])||v[key]<min||v[key]>max)fail(label+'超出模型输入范围');
 if(!(v.qg>v.qgd))fail('Qg 必须大于 Qgd（剩余电荷用于等效栅电容）。');
 if(!(v.plateau>v.vth25&&v.qRefVgs>v.plateau))fail('参考栅压须高于米勒平台，且平台须高于导通起点。');
 const rOn=v.rgOn+v.rDriverOn+v.rInternal,rOff=v.rgOff+v.rDriverOff+v.rInternal;
 if(!(rOn>0&&rOff>0))fail('开通和关断总栅阻必须为正。');
 const deltaT=v.tj-25,rd=v.rdson25*1e-3*(1+v.rTemp/100*deltaT);
 const th=v.vth25+v.vthTemp*1e-3*deltaT;
 const gm=v.plateauRefI/(v.plateau-v.vth25)*(1+v.gmTemp/100*deltaT);
 const cg=(v.qg-v.qgd)*F1/v.qRefVgs, cgd=v.qgd*F1/v.qRefVds;
 const Vh=v.vgOn,Vl=v.vgOff,span=Vh-Vl,vc=v.bus+v.vDiode,L=v.Lload*F2;
 if(!(rd>0&&th>0&&gm>0&&Vh>th&&Vl<th&&span>0))fail('温度修正后的 RDS(on)、Vth、gm 或驱动电平不满足 N 沟道增强型模型。');
 const goal1=v.load+v.vDiode*(v.gap*F2)/L;
 if(goal1*rd>=v.bus*(1-1e-10))fail('第一脉冲目标电流超过 Vbus/RDS(on) 的稳态上限。');
 const iAfter=(start,t)=>start+(v.bus/rd-start)*(-Math.expm1(-rd*t/L));
 const hold1=-L/rd*Math.log1p(-goal1*rd/v.bus);
 const hold2=v.pulse2*F2, iEnd2=iAfter(v.load,hold2);
 // 99%/1% gate-voltage settling thresholds. Actual holds continue the RC tail.
 const onPlateau=i=>th+i/gm, highEnd=Vh-.01*span, lowEnd=Vl+.01*span;
 if(!(highEnd>onPlateau(Math.max(goal1,iEnd2))&&lowEnd<th&&Math.max(goal1,iEnd2)*rd<v.bus))fail('完全导通所需平台过高或关断栅压过高；请调整驱动、电流或跨导假设。');
 if(!(safe(hold1)&&hold1>0&&hold1<.1))fail('第一脉冲时长超出 0.1 s 教学模型范围。');
 const stages=[];let now=0,gate=Vl,q=0;
 const metrics={};
 const model={rd,th,gm,cg,cgd,rOn,rOff,goal1,iEnd2,hold1,hold2,vc,span};
 function push(name,phase,pulse,duration,fn,explain,tag){
  if(duration<0||!safe(duration))fail(name+'时长无效');
  if(duration===0)return;
  const t0=now,previousQ=q;
  const sample=dt=>{const x=fn(clamp(dt,0,duration));return {...x,time:t0+clamp(dt,0,duration),q:previousQ+x.dq,p:x.vds*x.id,pCore:x.core*x.id,stage:name,phase,pulse}};
  const x0=sample(0),x1=sample(duration);
  const energy=integral(t=>sample(t).pCore,duration);
  stages.push({name,phase,pulse,start:now,end:now+duration,duration,explain,tag,energy,qDelta:x1.q-x0.q,sample});
  now+=duration;q=x1.q;gate=x1.vgs;
  if(tag)metrics[tag]=(metrics[tag]??0)+energy;
 }
 function frame(g,ig,dq,core,id,il,vds=core){return {vgs:g,ig,dq,core,vds,id,il,diode:Math.max(0,il-id)}}
 function gateRC(end,direction,pulse,label,phase,load,currentFn,coreFn,extraFn,explain,tag){
  const g0=gate,V=direction==='on'?Vh:Vl,R=direction==='on'?rOn:rOff;
  // At a boundary the gate voltage may already equal the endpoint, e.g. zero load.
  if(Math.abs(g0-end)<1e-13){gate=end;return}
  if(direction==='on'?!(g0<end&&end<V):!(g0>end&&end>V))fail(label+'的门极电压边界无效');
  const duration=R*cg*Math.log(Math.abs((V-g0)/(V-end)));
  push(label,phase,pulse,duration,t=>{
   const g=V+(g0-V)*Math.exp(-t/(R*cg)),ig=(V-g)/R,id=currentFn(g),core=coreFn(id);
   const vds=extraFn?extraFn(core,ig):core;
   return frame(g,ig,cg*(g-g0),core,id,load,vds);
  },explain,tag);
 }
 function miller(i,pulse,direction){
  const vp=onPlateau(i),on=direction==='on',Ig=(on?Vh-vp:Vl-vp)/(on?rOn:rOff),low=i*rd,blockV=i>0?vc:v.bus,delta=blockV-low,Q=cgd*delta,t=Math.abs(Q/Ig);
  push(on?'米勒平台 · 漏压下降':'米勒平台 · 漏压上升',on?'onMiller':'offMiller',pulse,t,dt=>{
   const f=dt/t,core=on?blockV-delta*f:low+delta*f;
   return frame(vp,Ig,Ig*dt,core,i,i);
  },'在 I_D≈I_L 下使用线性等效 Cgd，Qgd,实际=Cgd·ΔVDS；|Ig|=|V驱动−V平台|/R总；tM=Qgd,实际/|Ig|。',pulse===2?(on?'eon':'eoff'):null);
 }
 function turnOn(i,pulse){
  const vp=onPlateau(i),rise=g=>clamp(gm*(g-th),0,i),blockV=i>0?vc:v.bus;
  gateRC(th,'on',pulse,'开通延迟 · 栅压至阈值','onDelay',i,()=>0,()=>blockV,null,'VGS 指数充电直至等效阈值；仅有栅充电，低侧 DUT 尚未建立沟道电流。');
  gateRC(vp,'on',pulse,'电流建立 · 换流到 DUT','onRise',i,rise,()=>blockV,null,'ID≈gm·(VGS−Vth)，上侧二极管电流由 IL 降到零；简化硬换流不计反恢复。',pulse===2?'eon':null);
  miller(i,pulse,'on');
  gateRC(highEnd,'on',pulse,'增强沟道 · 栅压接近高电平','onSettle',i,()=>i,()=>i*rd,null,'米勒后 VGS 再升；模型使用完全增强后的 RDS(on)，不能当作瞬时栅压相关导通电阻。');
 }
 function holdOn(i,pulse,duration){
  const g0=gate,startI=i;
  push(pulse===1?'第一脉冲 · 电感储能':'第二脉冲 · 完全导通','holdOn',pulse,duration,t=>{
   const g=Vh+(g0-Vh)*Math.exp(-t/(rOn*cg)),ig=(Vh-g)/rOn,il=iAfter(startI,t);
   return frame(g,ig,cg*(g-g0),il*rd,il,il);
  },'Lload·dIL/dt=Vbus−IL·RDS(on)；低侧沟道承载完整电感电流，VDS≈IL·RDS(on)。',null);
 }
 function turnOff(i,pulse){
  const vp=onPlateau(i);
  gateRC(vp,'off',pulse,'关断延迟 · 栅压下降到平台','offDelay',i,()=>i,()=>i*rd,null,'放掉平台以上电荷，电流仍经低侧沟道。');
  miller(i,pulse,'off');
  gateRC(th,'off',pulse,'电流下降 · 转移到续流二极管','offFall',i,g=>clamp(gm*(g-th),0,i),()=>vc,(core,ig)=>core+v.lPar*F1*(-gm*ig/cg),
   'ID≈gm·(VGS−Vth)；VDS,端≈Vbus+VF+Lpar·|dID/dt|。该一阶尖峰估算不含振铃、箝位/雪崩和公共源电感反馈。',pulse===2?'eoff':null);
  gateRC(lowEnd,'off',pulse,'关断完成 · 栅压接近低电平','offSettle',i,()=>0,()=>vc,null,'沟道电流已归零，上侧二极管承担 IL；体二极管与等效回路仍可能有真实寄生动态。');
 }
 function freewheel(i,pulse,duration,name){
  const g0=gate;
  push(name,'freewheel',pulse,duration,t=>{
   const g=Vl+(g0-Vl)*Math.exp(-t/(rOff*cg)),ig=(Vl-g)/rOff,il=Math.max(0,i-v.vDiode*t/L);
   return frame(g,ig,cg*(g-g0),il>0?vc:v.bus,0,il);
  },'理想上侧自由续流：IL 以 −VF/Lload 下降至零；低侧 DUT 关闭。脉冲间完整续流时间由独立参数给定。');
 }
 turnOn(0,1);holdOn(0,1,hold1);turnOff(goal1,1);freewheel(goal1,1,v.gap*F2,'脉冲间续流 · 建立第二次开通初值');
 turnOn(v.load,2);holdOn(v.load,2,hold2);turnOff(iEnd2,2);freewheel(iEnd2,2,Math.min(v.gap*F2,2*F2),'第二脉冲后续流');
 function sample(time){
  const t=clamp(time,0,now);
  let s=stages.find(x=>t<x.end)??stages.at(-1);
  return s.sample(t-s.start);
 }
 const stage2=stages.filter(s=>s.pulse===2),on=stage2.filter(s=>s.phase.startsWith('on')),off=stage2.filter(s=>s.phase.startsWith('off'));
 const secondRise=on.find(s=>s.phase==='onRise'),secondFall=off.find(s=>s.phase==='offFall');
 const peakV=Math.max(vc,...stages.flatMap(s=>[s.sample(0).vds,s.sample(s.duration).vds]));
 const eon=metrics.eon??0,eoff=metrics.eoff??0;
 const gateCharge=stage2.filter(s=>s.phase.startsWith('on')||s.phase==='holdOn').reduce((sum,s)=>sum+s.qDelta,0);
 const gateLoss=(gateCharge*span)*v.fs*1e3;
 const peakIgOn=(Vh-Vl)/rOn,peakIgOff=span/rOff;
 const ranges={all:[0,now],on:[on[0].start,on.at(-1).end],off:[off[0].start,off.at(-1).end]};
 const warning=[];
 if(iEnd2/v.load>1.1)warning.push('第二脉冲关断电流较开通电流增加 '+((iEnd2/v.load-1)*100).toFixed(1)+'%；Eon/Eoff 对应不同电流，不能直接视作同一工况的器件规格。');
 const maxTransition=Math.max(ranges.on[1]-ranges.on[0],ranges.off[1]-ranges.off[0]);
 const ratio=v.bus*maxTransition/(L*v.load);
 if(ratio>.05)warning.push('切换期间冻结 IL 的假设偏差可能较大：Vbus·t切换/(L·I测试)≈'+(100*ratio).toFixed(1)+'%。应增大 L 或用实际瞬态仿真。');
 if(peakV>vc*1.25)warning.push('估算关断过冲较大，模型没有雪崩、非线性 Coss 或振铃，不应用于耐压合格判定。');
 if(Math.max(ranges.on[1]-ranges.on[0],ranges.off[1]-ranges.off[0])*v.fs*1e3>.1)warning.push('切换时间相对估算工作周期较长；fs 外推损耗可能不适用于该工作模式。');
 if(v.bus!==v.qRefVds)warning.push('Vbus 与电荷曲线参考漏压不同：Qgd 按等效常 Cgd 线性换算，仅教学趋势，不代表非线性栅电荷曲线。');
 if(v.vgOn!==v.qRefVgs)warning.push('驱动高电平与参考 Qg 的栅压不同；以等效栅电容外推，不代表原厂 Qg 曲线。');
 if(![now,peakV,eon,eoff,gateCharge,gateLoss,peakIgOn,peakIgOff].every(safe))fail('数值模型结果无效。');
 return {v,model,stages,duration:now,sample,ranges,summary:{eon,eoff,pSwitch:(eon+eoff)*v.fs*1e3,gateCharge,gateLoss,peakV,peakIgOn,peakIgOff,tr:secondRise?.duration??0,tf:secondFall?.duration??0,iEnd2},warning};
}
