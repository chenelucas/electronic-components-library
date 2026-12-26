import {getModel,getParameter,engineeringReferences} from './data.mjs';
// Independent educational profiles. Numbers deliberately are not taken from named products.
const profiles={
 M01:{pol:1,vth:3.5,mob:.9,imax:35,vmax:100,r:.077,alpha:.006,beta:1.4,qg:70,qgd:25,cg:1450,c0:2200,ck:4,exp:.7,cr:420,jc:1.1},
 M02:{pol:1,vth:2.9,mob:2.1,imax:110,vmax:80,r:.008,alpha:.005,beta:1.5,qg:85,qgd:25,cg:2500,c0:5100,ck:3,exp:.65,cr:300,jc:.65},
 M03:{pol:1,vth:3.0,mob:2.5,imax:110,vmax:100,r:.006,alpha:.005,beta:1.4,qg:70,qgd:12,cg:3600,c0:6000,ck:4,exp:.6,cr:95,jc:.55},
 M04:{pol:1,vth:4.0,mob:1.1,imax:65,vmax:650,r:.1,alpha:.009,beta:1.45,qg:60,qgd:21,cg:2050,c0:7200,ck:12,exp:1.4,cr:250,jc:.9},
 M05:{pol:-1,vth:2.7,mob:.6,imax:25,vmax:60,r:.12,alpha:.007,beta:1.5,qg:36,qgd:12,cg:950,c0:1300,ck:2.5,exp:.5,cr:200,jc:2},
 M06:{pol:1,vth:-2.5,mob:.12,imax:4,vmax:200,r:2,alpha:.006,beta:1.4,qg:12,qgd:3,cg:220,c0:350,ck:5,exp:.55,cr:75,jc:3},
 M07:{pol:1,vth:2.2,mob:.8,imax:20,vmax:100,r:.15,alpha:.007,beta:1.3,qg:25,qgd:8,cg:650,c0:880,ck:8,exp:.65,cr:150,jc:2}
};
export const curveModes=[
 ['output','输出特性 ID–VDS'],['transfer','转移特性 ID–VGS'],['rTemp','RDS(on)–Tj'],['rGate','RDS(on)–VGS'],['thTemp','VGS(th)–Tj'],['cap','Ciss / Coss / Crss–VDS'],['gateQ','VGS–Qg'],['qoss','Qoss–VDS'],['eoss','Eoss–VDS'],['third','第三象限特性'],['soa','SOA 安全工作区'],['thermal','瞬态热阻抗']
].map(([id,label])=>({id,label}));
export const provenance={A:'A · 原厂表格数据（指定工况）',B:'B · 原厂曲线人工取点（近似）',C:'C · 实测数据（本轮未提供）',D:'D · 假设参数的工程近似',E:'E · 定性教学示意（不可用于器件评级）'};
const pts=(a,b,n,f)=>Array.from({length:n},(_,i)=>{const x=a+(b-a)*i/(n-1);return {x,y:f(x)}});
const logs=(a,b,n,f)=>Array.from({length:n},(_,i)=>{const x=Math.exp(Math.log(a)+Math.log(b/a)*i/(n-1));return {x,y:f(x)}});
const points=arr=>arr.map(([x,y])=>({x,y}));
const coss=(p,v)=>p.c0/(1+Math.max(0,v)/p.ck)**p.exp + p.c0*.012;
const crss=(p,v)=>p.cr/(1+Math.max(0,v)/(p.ck*.6))**1.25+p.cr*.015;
const threshold=(p,t)=>p.vth-.004*(t-25);
const tv=(p,t)=>Math.max(.15,1+p.alpha*(t-25)+.000004*(t-25)**2);
const channel=(p,vgs,vds,t=25)=>{
 const v=Math.max(0,vgs-threshold(p,t)),k=p.mob/Math.max(.3,((t+273.15)/298.15)**1.45);
 // toy gradual-channel formula plus drift-region resistance; not calibrated.
 if(v<=0)return 0;
 const vd=Math.min(vds,v);return Math.max(0,Math.min(p.imax*2,k*(v*vd-vd*vd/2)*20/(1+p.r*10)));
};
const tech=(p,kind)=>{
 const temp=[-40,25,125], labels=temp.map(t=>'Tj '+t+' °C');const series=[];
 const add=(label,points,condition='',dataType='D',connect=true)=>series.push({label,points,condition,dataType,connect,sourceURL:engineeringReferences.physics});
 const xg=p.vth<0?[-6,6]:[0,12],gAxis=p.pol<0?'|VGS|（负栅压幅值） / V':'VGS / V',vdAxis=p.pol<0?'|VDS|（负漏压幅值） / V':'VDS / V';
 const iAxis=p.pol<0?'|ID|（负漏电流幅值） / A':'ID / A';
 const result=(xLabel,yLabel,notes,xScale='linear',yScale='linear')=>({xLabel,yLabel,notes,xScale,yScale,series,source:'teaching'});
 switch(kind){
 case 'output':{
  const gates=p.vth<0?[-4,-2,0,3]:[p.vth+.8,p.vth+2,10];
  for(const g of gates)for(const [i,t] of temp.entries())add('VGS'+(p.pol<0?'幅值':'')+'='+g.toFixed(1)+' V / '+labels[i],pts(0,Math.max(1,Math.min(12,p.imax*p.r*3)),110,v=>channel(p,g,v,t)),labels[i]+'，准静态演示');
  return result(vdAxis,iAxis,'教学沟道模型，未校准绝对电流；不适用于击穿、热失稳及线性额定判定。');
 }
 case 'transfer':
  for(const [i,t] of temp.entries())add(labels[i],pts(xg[0],xg[1],91,g=>channel(p,g,14,t)),'VDS示意 14 V；非指定器件');
  return result(gAxis,iAxis,'仅演示阈值与温度引起曲线变化；低电流阈值定义不同于完全导通。');
 case 'rTemp':
  add('热态倍率',pts(-40,175,110,t=>tv(p,t)),'固定充分增强栅压；以25°C=1归一化');
  return result('Tj / °C','RDS(on) / R25','假设线性+微小二次温度系数；不作为实际料号倍率。');
 case 'rGate':
  for(const [i,t] of temp.entries())add(labels[i],pts(Math.max(xg[0],threshold(p,t)+.4),xg[1],100,g=>p.r*1000*tv(p,t)*(1+2/(g-threshold(p,t))**2)),'固定参考电流；仅完全增强附近参数假设');
  return result(gAxis,'RDS(on) / mΩ','近阈值不使用理想导通阻抗。不同温度、VGS、ID下必须查原厂数据。');
 case 'thTemp':
  add('阈值示意',pts(-40,175,108,t=>p.pol*threshold(p,t)),'测量电流仅按教学模型，不对标数据表');
  return result('Tj / °C','VGS(th) / V',p.pol<0?'P沟道阈值为负；绝对值随温度变化。':'负阈值表示 N 沟道耗尽型默认导通（若适用）。');
 case 'cap':
  add('Ciss',pts(0,p.vmax,120,v=>p.cg+crss(p,v)),'VGS=0；固定示意 Cgs 加非线性 Cgd');
  add('Coss',pts(0,p.vmax,120,v=>coss(p,v)),'VGS=0；教学非线性输出电容');
  add('Crss',pts(0,p.vmax,120,v=>crss(p,v)),'VGS=0；教学米勒耦合');
  return result(vdAxis,'电容 / pF','低压时电容增大；超结示意更陡，非具体器件实测；单点 Coss 不能计算整个电压跨度。','linear','log');
 case 'gateQ':{
  const v0=p.vth<0?-6:0,vend=10,plat=Math.max(p.vth+1.6,3),qs=p.qg*.32,qend=qs+p.qgd;
  add('栅电荷教学曲线',pts(0,p.qg,150,Q=>p.pol*(Q<qs?v0+(plat-v0)*Q/qs:Q<qend?plat:plat+(vend-plat)*(Q-qend)/(p.qg-qend))), '假设漏压和负载固定：Qgs='+qs.toFixed(1)+' nC、Qgd='+p.qgd+' nC');
  return result('Qg / nC','VGS / V','分段示意米勒平台；总 Qg 取决于驱动终点和漏压/负载条件。');
 }
 case 'qoss':
 case 'eoss':{
  // Composite trapezoid integral of the same Coss(V) model; Q and E are mutually consistent.
  let sum=0,prev=0;const a=[{x:0,y:0}];for(let i=1;i<=200;i++){const x=p.vmax*i/200,f=v=>coss(p,v)*(kind==='eoss'?v:1);sum+=(f(prev)+f(x))*(x-prev)/2;a.push({x,y:kind==='qoss'?sum*.001:sum*1e-6});prev=x;}
  add(kind==='qoss'?'积分 Qoss':'积分 Eoss',a,'由本教学 Coss 积分；没有厂商参数混入。');
  return result(vdAxis,kind==='qoss'?'Qoss / nC':'Eoss / µJ','教学电容非线性积分：Q=∫C(V)dV；E=∫V·C(V)dV。实际损耗取决于换流能量去向。');
 }
 case 'third':
  for(const [i,t] of temp.entries()){const rs=p.r*.22*tv(p,t),vf=.65-.0014*(t-25),I=v=>Math.max(0,(v-vf)/Math.max(.003,rs));add('体二极管 '+labels[i],pts(0,Math.min(5,.85+p.imax*rs),90,v=>Math.min(p.imax*2,I(v))), '关断栅极；PN结压降+串联R简化');}
  add('沟道反向（充分增强）',pts(0,Math.min(5,p.imax*p.r*2),90,v=>Math.min(p.imax*2,v/p.r)),'VGS充分增强，25°C；仅沟道支路');
  return result(p.pol<0?'反向漏源电压幅值 / V（实际 VDS>0）':'VSD = −VDS / V','反向漏电流幅值 / A','二极管及沟道会分流；单支路示意，不代表二者实际并流程度。');
 case 'soa':
  for(const [dur,w] of [['10 µs',1800],['100 µs',600],['1 ms',210],['DC',45]])add(dur+' 假设边界',logs(.1,p.vmax,100,v=>Math.min(v/p.r,p.imax*2,w/v)), '任意教学热功率上界及R限制，不是原厂或实测 SOA','E');
  return result(vdAxis,iAxis,'严禁将此反比例边界作为可工作区：缺少局部热失稳、动态热阻、真实额定与封装限制。','log','log');
 case 'thermal':
  {const tr=[1e-5,.001,.12],wt=[.15,.3,.55];
   for(const duty of [0,.1,.5])add(duty?'重复矩形 D='+duty:'单脉冲',logs(1e-7,1,140,t=>p.jc*tr.reduce((s,tau,i)=>s+wt[i]*(1-Math.exp(-t/tau))/(duty?1-Math.exp(-t/(duty*tau)):1),0)), '假设三阶 Foster 网络，RθJC='+p.jc+' K/W');
   return result('脉宽 / s','ZθJC / K/W','Foster 工程近似；真实散热取决于器件脉冲/板卡/热耦合，非原厂热参数。','log','log');
  }
 default:throw Error('不支持曲线');
 }
};
const digitized={
 IRF540:{rTemp:{pages:3,fig:'图4',axis:['Tj / °C','RDS(on) / R25'],cond:'VGS=10 V，ID=17 A；图中归一化',approx:'稀疏人工图读，约 ±0.04 倍；不代表保证值',series:[['典型归一化',[-55,.61,-40,.67,-20,.75,0,.87,25,1,50,1.17,75,1.36,100,1.56,125,1.79,150,2.03,175,2.27]]]}},
 IPT015N10N5:{
 rTemp:{pages:8,fig:'图9',axis:['Tj / °C','RDS(on) / mΩ'],cond:'VGS=10 V，ID=150 A',approx:'图读约 ±0.06 mΩ',series:[['典型',[-55,.92,0,1.12,25,1.3,50,1.43,75,1.64,100,1.87,125,2.10,150,2.34,175,2.58]],['图中 max 曲线',[-55,1.0,0,1.28,25,1.50,50,1.72,75,1.97,100,2.23,125,2.51,150,2.82,175,3.16]]]},
 thTemp:{pages:8,fig:'图10',axis:['Tj / °C','VGS(th) / V'],cond:'VGS=VDS，ID标于图例',approx:'原厂典型曲线人工读图约 ±0.06 V',series:[['280 µA',[-50,3.43,0,3.18,25,3.0,50,2.82,100,2.34,150,1.82,175,1.45]],['2800 µA',[-50,3.59,0,3.34,25,3.22,50,3.05,100,2.64,150,2.17,175,1.92]]]},
 cap:{pages:8,fig:'图11',axis:['VDS / V','电容 / pF'],yScale:'log',cond:'VGS=0，1 MHz',approx:'对数原图人工读图约 ±12%；以同表50 V典型值独立检查',series:[['Ciss',[0,14600,10,12800,25,12200,50,12000,75,12000,100,11900]],['Coss',[0,10600,10,5000,25,3650,50,1800,75,1430,100,1270]],['Crss',[0,2650,10,800,25,350,50,80,75,56,100,52]]]}
 },
 FDP2D3N10C:{
 rTemp:{pages:4,fig:'图3',axis:['Tj / °C','RDS(on) / R25'],cond:'VGS=10 V，ID=100 A',approx:'归一化图读约 ±0.03 倍',series:[['典型归一化',[-55,.70,-25,.81,0,.90,25,1,50,1.12,75,1.25,100,1.40,125,1.56,150,1.72,175,1.90]]]},
 rGate:{pages:4,fig:'图4',axis:['VGS / V','RDS(on) / mΩ'],cond:'ID=100 A；脉宽 80 µs，占空比≤0.5%',approx:'人工读图约 ±0.18 mΩ',series:[['25 °C',[6,2.75,7,2.35,8,2.22,9,2.16,10,2.10]],['150 °C',[6,4.4,7,4.05,8,3.90,9,3.75,10,3.62]]]}
 },
 IPW65R041CFD7:{rTemp:{pages:8,fig:'图8',axis:['Tj / °C','RDS(on) / R25'],cond:'VGS=10 V，ID=24.8 A',approx:'归一化图读约 ±0.04 倍',series:[['原图归一化',[-50,.62,-25,.72,0,.85,25,1,50,1.18,75,1.39,100,1.62,125,1.9,150,2.23]]]}}
};
// Sparse visual readings (not official downloadable numbers). Curves below only reflect each named source graph.
digitized.IRF540.output={pages:3,fig:'图1',axis:['VDS / V','ID / A'],xScale:'log',yScale:'log',cond:'Tc=25°C，脉宽20 µs，VGS按图例',approx:'对数图人工读点，约±20%；不作额定使用',series:[['VGS=4.5 V',[.1,1.15,.2,1.8,.5,3.6,1,5.6,2,6.4,5,6.5,10,6.6,20,6.6]],['VGS=5 V',[.1,1.45,.2,2.8,.5,5.8,1,9.5,2,10.5,5,12.5,10,13,20,13]]]};
digitized.IRF540N={rTemp:{pages:3,fig:'图4',axis:['Tj / °C','RDS(on) / R25'],cond:'VGS=10 V，ID=33 A',approx:'归一化图读，约±0.04 倍',series:[['典型归一化',[-55,.53,-25,.66,0,.82,25,1,50,1.24,75,1.5,100,1.82,125,2.17,150,2.53,175,2.89]]]},output:{pages:3,fig:'图1/2',axis:['VDS / V','ID / A'],xScale:'log',yScale:'log',cond:'VGS=4.5 V，脉宽20 µs，Tj按图例',approx:'原厂对数图人工读点，约±20%',series:[['Tj=25°C',[.1,1.7,.2,3.3,.5,7,1,9.8,2,10.0,5,10.1,10,10.2,50,11]],['Tj=175°C',[.1,1.1,.2,2.1,.5,5,1,9.8,2,16,5,19,10,19,50,20]]]}};
digitized.IPT015N10N5.output={pages:7,fig:'图5',axis:['VDS / V','ID / A'],cond:'Tj=25°C，VGS按图例',approx:'人工稀疏读点约±15 A；非安全工作区',series:[['VGS=5 V',[0,0,.25,105,.5,205,.75,233,1,245,2,265,3,276]],['VGS=5.5 V',[0,0,.25,145,.5,288,.75,386,1,458,1.2,485,2,510,3,525]],['VGS=6 V',[0,0,.25,154,.5,308,.75,460,1,605,1.25,705,1.5,765]]]};
digitized.FDP2D3N10C.output={pages:4,fig:'图1',axis:['VDS / V','ID / A'],cond:'Tj=25°C，80 µs脉冲，占空比≤0.5%，VGS按图例',approx:'人工稀疏读点约±10 A；非安全工作区',series:[['VGS=5 V',[0,0,.25,44,.5,71,1,97,2,126,3,146]],['VGS=5.5 V',[0,0,.25,62,.5,125,1,200,2,253,3,286]],['VGS=6 V',[0,0,.25,84,.5,175,1,296,1.4,350]]]};
digitized.IPW65R041CFD7.output={pages:8,fig:'图5/6',axis:['VDS / V','ID / A'],cond:'VGS=7 V，Tj按图例',approx:'双温人工读图约±8 A；非安全工作区',series:[['Tj=25°C',[0,0,2,52,4,95,6,122,8,139,10,140,15,140,20,140]],['Tj=125°C',[0,0,2,36,4,70,6,101,8,125,10,142,15,156,20,156]]]};
digitized.IPW65R041CFD7.eoss={pages:10,fig:'图15',axis:['VDS / V','Eoss / µJ'],cond:'典型输出电容储能；以原厂首页 400 V 表值交叉检查',approx:'低电压段斜率较陡，图读约±0.2 µJ；不作损耗保证',series:[['典型 Eoss',[0,0,10,1.5,20,4,30,7,50,7.2,100,7.7,200,9.5,300,11.3,400,14,500,17.4]]]};
digitized.IPW65R041CFD7.cap={pages:10,fig:'图14',axis:['VDS / V','电容 / pF'],yScale:'log',cond:'VGS=0 V，250 kHz',approx:'急变段和对数坐标读图误差较大（约±25%），本曲线仅浏览',series:[['Coss',[0,66000,10,24500,20,14900,25,13000,30,630,50,232,100,122,200,92,300,81,400,75,500,74]],['Ciss',[0,8000,10,5050,25,5000,50,4975,100,4975,200,4975,300,4975,400,4975,500,4975]],['Crss',[0,3500,10,150,20,63,25,9,30,2.8,50,2.9,100,2.8,200,7.2,300,11,400,15,500,18]]]};

function digitizedResult(m,kind){
 const d=digitized[m.id]?.[kind];if(!d)return null;
 return {source:'verified',xLabel:d.axis[0],yLabel:d.axis[1],xScale:d.xScale??'linear',yScale:d.yScale??'linear',notes:d.approx+'；离散取点间做连线仅供浏览，不做外推或设计保证。'+d.fig,series:d.series.map(([label,flat])=>({label,points:points(Array.from({length:flat.length/2},(_,i)=>flat.slice(i*2,i*2+2))),dataType:'B',connect:true,sourceURL:m.sourceURL,page:d.pages,condition:d.cond+'；'+m.revision+'；'+d.fig+'；'+d.approx}))};
}
function tablePointResult(m,kind){
 let spec=null;
 const known=(sym,data=()=>[])=>getParameter(m.id,sym).flatMap(r=>data(r));
 const valEach=(r)=>[['typ',r.typ],['min',r.min],['max',r.max]].filter(([,v])=>Number.isFinite(v));
 // Only explicit x conditions; each unrelated factory test remains an unconnected marker.
 const vds=cond=>Number(cond.match(/(?:VDS|VDD)=([0-9.]+) V/)?.[1]);
 const gate=cond=>Number(cond.match(/VGS=([0-9.]+) V/)?.[1]);
 const temp=s=>Number(s.match(/Tj=(-?[0-9.]+)°C/)?.[1]);
 const marker=(sym,r,x,y,suffix)=>({label:sym+' '+suffix,points:[{x,y}],dataType:'A',connect:false,sourceURL:r.sourceURL,page:r.page,condition:r.temperature+'；'+r.testConditions+'；'+r.revision});
 const markers=(syms,xMap)=>syms.flatMap(s=>known(s,r=>{const x=xMap(r);return Number.isFinite(x)?valEach(r).map(([t,y])=>marker(s,r,x,y,t)):[]}));
 if(kind==='cap')spec=['VDS / V','电容 / pF',markers(['Ciss','Coss','Crss'],r=>vds(r.testConditions)),'linear','log'];
 if(kind==='rTemp')spec=['Tj / °C','RDS(on) / mΩ',markers(['RDS(on)'],r=>temp(r.temperature)),'linear','linear'];
 if(kind==='rGate')spec=['VGS / V','RDS(on) / mΩ',markers(['RDS(on)'],r=>gate(r.testConditions)),'linear','linear'];
 if(kind==='thTemp')spec=['Tj / °C','VGS(th) / V',markers(['VGS(th)'],r=>temp(r.temperature)),'linear','linear'];
 if(kind==='qoss')spec=['VDS / V','Qoss / nC',markers(['Qoss'],r=>vds(r.testConditions)),'linear','linear'];
 if(kind==='eoss')spec=['VDS / V','Eoss / µJ',markers(['Eoss'],r=>vds(r.testConditions)),'linear','linear'];
 if(kind==='third')spec=['VSD / V','反向电流幅值 / A',known('VSD',r=>{const i=Number(r.testConditions.match(/I(?:F|S|SD)=([0-9.]+) A/)?.[1]);return Number.isFinite(i)?valEach(r).map(([t,v])=>marker('VSD',r,v,i,t)):[];}),'linear','linear'];
 if(kind==='gateQ')spec=['Qg / nC','VGS / V',known('Qg',r=>valEach(r).filter(()=>/0→10 V/.test(r.testConditions)).map(([t,v])=>marker('Qg',r,v,10,t))),'linear','linear'];
 return spec?{source:'verified',xLabel:spec[0],yLabel:spec[1],xScale:spec[3],yScale:spec[4],series:spec[2],notes:'原厂表格仅有离散验证点；不同条件的数据不插值连接、不外推。'}:null;
}
export function buildCurve(pageId,kind,modelId=null,source='teaching'){
 const p=profiles[pageId];if(!p||!curveModes.some(x=>x.id===kind))throw Error('无效曲线类型');
 if(source==='teaching')return tech(p,kind);
 const m=getModel(modelId);
 if(!m||m.pageId!==pageId)return {source:'verified',xLabel:'',yLabel:'',xScale:'linear',yScale:'linear',notes:'请先选择已核验型号。',series:[]};
 const d=digitizedResult(m,kind)??tablePointResult(m,kind);
 if(d?.series.length)return d;
 const ref=m.curveRefs[kind];
 return {source:'verified',xLabel:'',yLabel:'',xScale:'linear',yScale:'linear',series:[],notes:ref?'原厂有该类图形，但未完成可复核数字化。不用其他器件曲线代替。':'本型号未核对可用数据。可手动切换到明确标注的教学模型。',reference:ref?{url:m.sourceURL+'#page='+ref[0],label:'查原厂第'+ref[0]+'页 '+ref[1]}:null};
}
export const curveCoverage=Object.fromEntries(Object.entries(digitized).map(([id,v])=>[id,Object.keys(v)]));
const newEl=(t,txt,cls)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e;};
const svg=(tag,attrs={},txt)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!=null)e.textContent=txt;return e};
const val=x=>Number.isFinite(x)?String(Number(x.toPrecision(5))):'—';
const colors=['#0d72bd','#db7732','#11846e','#8e50cb','#b33a65','#558129','#8d6d28','#5276df','#bd4a22'];
const extent=(vals,log)=>{const good=vals.filter(x=>Number.isFinite(x)&&(!log||x>0));if(!good.length)return log?[1,10]:[0,1];let min=Math.min(...good),max=Math.max(...good);if(min===max){if(log){min/=2;max*=2;}else{const d=Math.abs(min)*.08||1;min-=d;max+=d;}}return [min,max]};
const to=(x,scale)=>scale==='log'?Math.log10(x):x,from=(x,scale)=>scale==='log'?10**x:x;
export function curveRead(series,x,xScale='linear',yScale='linear'){
 const p=series.points.filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.y));if(!p.length)return null;if(series.connect===false)return [...p].sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
 if(x<p[0].x||x>p[p.length-1].x)return null;
 for(let i=1;i<p.length;i++)if(x<=p[i].x){const [a,b]=[p[i-1],p[i]];let f=b.x===a.x?0:(to(x,xScale)-to(a.x,xScale))/(to(b.x,xScale)-to(a.x,xScale));return {x,y:from(to(a.y,yScale)+(to(b.y,yScale)-to(a.y,yScale))*f,yScale)}}
 return p[p.length-1];
}
export function mountCurves(host,{id,model}={}){
 host.replaceChildren();const wrap=newEl('div',undefined,'mos-curve');const controls=newEl('div',undefined,'mos-eng-controls');
 const mode=newEl('select');mode.setAttribute('aria-label','MOSFET特性曲线');for(const {id,label} of curveModes){const o=newEl('option',label);o.value=id;mode.append(o)}
 const source=newEl('select');source.setAttribute('aria-label','曲线来源');for(const [v,t] of [['verified','原厂核验数据（A/B）'],['teaching','教学/工程假设（D/E）']]){const o=newEl('option',t);o.value=v;if(v==='verified'&&!getModel(model))o.disabled=true;source.append(o)}source.value=getModel(model)?'verified':'teaching';
 const reset=newEl('button','恢复默认'),full=newEl('button','全屏查看');controls.append(mode,source,reset,full);
 const knobs=newEl('div',undefined,'mos-eng-controls'),zoom=newEl('input'),pan=newEl('input'),cursor=newEl('input');for(const n of [zoom,pan,cursor])n.type='range';zoom.min=1;zoom.max=10;zoom.step=.25;zoom.value=1;pan.min=0;pan.max=100;pan.value=50;cursor.min=0;cursor.max=1000;cursor.value=500;zoom.setAttribute('aria-label','横轴缩放');pan.setAttribute('aria-label','缩放视窗中心');cursor.setAttribute('aria-label','游标位置');
 const y=newEl('label','缩放 ');y.append(zoom);const a=newEl('label','平移 ');a.append(pan);const b=newEl('label','游标 ');b.append(cursor);knobs.append(y,a,b);
 const note=newEl('p',undefined,'mos-eng-note'),stage=newEl('div',undefined,'mos-curve-stage'),legend=newEl('div',undefined,'mos-curve-legend'),reading=newEl('div',undefined,'mos-eng-reading'),plot=svg('svg',{viewBox:'0 0 640 340',role:'img','aria-label':'特性曲线图'});stage.append(plot);wrap.append(controls,note,knobs,stage,legend,reading);host.append(wrap);
 let graph,enabled=[],domain=[],cursorX=0,zooming=false,dimensions={left:72,right:610,top:20,bottom:278};
 const rebuild=()=>{graph=buildCurve(id,mode.value,model,source.value);if(source.value==='teaching'&&model)note.textContent='教学曲线独立于所选型号 '+model+'，不借用型号标签。'+graph.notes;else note.textContent=graph.notes;
 if(graph.reference){const a=newEl('a',graph.reference.label);a.href=graph.reference.url;a.target='_blank';a.rel='noopener noreferrer';note.append(' ',a)}
 legend.replaceChildren();enabled=graph.series.map(()=>true);graph.series.forEach((s,i)=>{const row=newEl('div',undefined,'mos-curve-legend-item'),ch=newEl('input');ch.type='checkbox';ch.checked=true;const label=newEl('label');const sw=newEl('span',s.label);sw.style.color=colors[i%colors.length];label.append(ch,sw);row.append(label,newEl('small',provenance[s.dataType]+'；'+s.condition));if(s.sourceURL){const a=newEl('a',s.page?'第'+s.page+'页':'原理参考');a.href=s.sourceURL+(s.page?'#page='+s.page:'');a.target='_blank';a.rel='noopener noreferrer';row.append(a)}legend.append(row);ch.addEventListener('change',()=>{enabled[i]=ch.checked;draw()});});zoom.value=1;pan.value=50;cursor.value=500;draw()};
 function draw(){
  plot.replaceChildren();reading.replaceChildren();if(!graph?.series?.length){plot.append(svg('text',{x:320,y:165,'text-anchor':'middle',fill:'currentColor'},'待补数据（暂无可绘制原厂曲线）'));return;}
  const visible=graph.series.filter((_,i)=>enabled[i]),all=visible.flatMap(s=>s.points).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&(graph.xScale!=='log'||p.x>0)&&(graph.yScale!=='log'||p.y>0));
  if(!all.length){plot.append(svg('text',{x:320,y:155,'text-anchor':'middle',fill:'currentColor'},'请勾选曲线图例'));return}
  const {left:L,right:R,top:T,bottom:B}=dimensions;
  const xr=extent(all.map(p=>p.x),graph.xScale==='log').map(v=>to(v,graph.xScale)),yr=extent(all.map(p=>p.y),graph.yScale==='log').map(v=>to(v,graph.yScale));
  const zw=(xr[1]-xr[0])/Number(zoom.value),xmin=xr[0]+(xr[1]-xr[0]-zw)*Number(pan.value)/100,xmax=xmin+zw;
  domain=[xmin,xmax];const sy0=yr[0],sy1=yr[1];const xx=v=>L+(to(v,graph.xScale)-xmin)/(xmax-xmin)*(R-L),yy=v=>B-(to(v,graph.yScale)-sy0)/(sy1-sy0)*(B-T);
  for(let i=0;i<=5;i++){const a=L+(R-L)*i/5,b=B-(B-T)*i/5;
   plot.append(svg('path',{d:'M'+a+' '+T+'V'+B+'M'+L+' '+b+'H'+R,stroke:'currentColor',opacity:.15,fill:'none'}),svg('text',{x:a,y:B+18,'font-size':11,'text-anchor':'middle',fill:'currentColor'},val(from(xmin+(xmax-xmin)*i/5,graph.xScale))),svg('text',{x:L-8,y:b+4,'font-size':11,'text-anchor':'end',fill:'currentColor'},val(from(sy0+(sy1-sy0)*i/5,graph.yScale))));
  }
  plot.append(svg('text',{x:(L+R)/2,y:320,'text-anchor':'middle','font-size':14,fill:'currentColor'},graph.xLabel),svg('text',{x:17,y:(T+B)/2,transform:'rotate(-90 17 '+(T+B)/2+')','font-size':13,'text-anchor':'middle',fill:'currentColor'},graph.yLabel));
  const defs=svg('defs'),clip=svg('clipPath',{id:'mos-curve-clip-'+id});clip.append(svg('rect',{x:L,y:T,width:R-L,height:B-T}));defs.append(clip);plot.append(defs);
  const g=svg('g',{'clip-path':'url(#mos-curve-clip-'+id+')'});
  graph.series.forEach((s,i)=>{if(!enabled[i])return;const c=colors[i%colors.length],p=s.points.filter(q=>Number.isFinite(xx(q.x))&&Number.isFinite(yy(q.y)));if(s.connect&&p.length>1)g.append(svg('path',{d:p.map((q,j)=>(j?'L':'M')+xx(q.x)+' '+yy(q.y)).join(' '),stroke:c,'stroke-width':2,fill:'none'}));if(!s.connect||s.dataType==='B')for(const q of p)g.append(svg('circle',{cx:xx(q.x),cy:yy(q.y),r:3,fill:c}));});
  const position=xmin+Number(cursor.value)/1000*(xmax-xmin);cursorX=from(position,graph.xScale);const cx=xx(cursorX);g.append(svg('line',{x1:cx,x2:cx,y1:T,y2:B,stroke:'currentColor','stroke-width':1.2,'stroke-dasharray':'4 4'}));
  reading.append(newEl('strong','工作点游标：'+val(cursorX)+' · '+graph.xLabel));
  graph.series.forEach((s,i)=>{if(!enabled[i])return;const q=curveRead(s,cursorX,graph.xScale,graph.yScale);if(!q)return;if(s.connect&&Number.isFinite(yy(q.y)))g.append(svg('circle',{cx:xx(q.x),cy:yy(q.y),r:4,fill:colors[i%colors.length]}));reading.append(newEl('div',s.label+'：'+val(q.y)+' · '+graph.yLabel+(!s.connect?'（最近原厂离散点 x='+val(q.x)+'）':'')))});
  plot.append(g);
 }
 const track=e=>{if(!graph?.series?.length)return;if(e.type==='pointermove'&&e.pointerType!=='mouse'&&!zooming)return;const r=plot.getBoundingClientRect();if(!r.width)return;const vx=(e.clientX-r.left)/r.width*640;cursor.value=String(Math.round(1000*Math.max(0,Math.min(1,(vx-dimensions.left)/(dimensions.right-dimensions.left)))));draw()};
 plot.addEventListener('pointerdown',e=>{zooming=true;plot.setPointerCapture?.(e.pointerId);track(e)});plot.addEventListener('pointermove',track);plot.addEventListener('pointerup',()=>{zooming=false});plot.addEventListener('pointercancel',()=>{zooming=false});
 [zoom,pan,cursor].forEach(e=>e.addEventListener('input',draw));mode.addEventListener('change',rebuild);source.addEventListener('change',rebuild);reset.addEventListener('click',()=>{mode.value='output';source.value=getModel(model)?'verified':'teaching';rebuild()});
 full.addEventListener('click',()=>{wrap.classList.toggle('mos-curve-full');full.textContent=wrap.classList.contains('mos-curve-full')?'退出全屏':'全屏查看'});
 const onKey=e=>{if(e.key==='Escape'&&wrap.classList.contains('mos-curve-full')){wrap.classList.remove('mos-curve-full');full.textContent='全屏查看'}};window.addEventListener('keydown',onKey);
 const related={'RDS(on)':'rTemp','VGS(th)':'thTemp',VDS:'output',ID:'output',Qg:'gateQ',Qgd:'gateQ',Qgs:'gateQ',Ciss:'cap',Coss:'cap',Crss:'cap',Qoss:'qoss',Eoss:'eoss',VSD:'third',Qrr:'third',SOA:'soa','ZθJC':'thermal','RθJC':'thermal'};
 const high=e=>{const k=related[e.detail?.symbol];if(k){mode.value=k;rebuild()}};window.addEventListener('mosfet-highlight',high);
 rebuild();return ()=>{window.removeEventListener('mosfet-highlight',high);window.removeEventListener('keydown',onKey);wrap.classList.remove('mos-curve-full')};
}
