import {getModel,getParameter,engineeringReferences} from './data.mjs';
// Inputs below use the displayed engineering units; every conversion is explicit.
// No "select model" fallback to another vendor part; unknown inputs remain blank.
const f=(key,label,unit,defaultValue,min,max,opts={})=>({key,label,unit,default:defaultValue,min,max,...opts});
const choose=(key,label,defaultValue,choices)=>({key,label,unit:'',default:defaultValue,choices});
const temp=(key='tj',label='结温')=>f(key,label,'°C',25,-100,300);
const dep=(symbol,pick='max',tempSensitive=false)=>({symbol,pick,tempSensitive});
const pos=(k,l,u,d,max=1e9,extra={})=>f(k,l,u,d,0,max,extra);
const R=(k='r',l='单管工作温度导通电阻',d=8)=>f(k,l,'mΩ',d,1e-9,1e9,dep('RDS(on)','max',true));
const curr=()=>pos('i','单管电流 RMS','A',20,1e6);
const timing=()=>[choose('basis','输入电流定义',0,[{v:0,t:'全开关周期 RMS（含占空比）'},{v:1,t:'仅导通窗口 RMS（需乘占空比）'}]),f('duty','通道导通占空比','%',50,0,100,{when:p=>p.basis===1})];
const switching=()=>[f('fs','实际开关频率','kHz',50,.000001,1e5),f('onCount','每周期有效开通次数','次',1,0,100,{integer:true}),f('offCount','每周期有效关断次数','次',1,0,100,{integer:true})];
export const calculatorDefinitions=[
 {id:'voltage',title:'耐压裕量及降额',source:engineeringReferences.voltage,scope:'针对单只器件的峰值阻断电压筛选；需填最低温适用耐压与实测/保守过冲，不能作为雪崩或动态 SOA 验证。',fields:[pos('bus','该器件最大阻断基准电压','V',48,1e7),pos('spike','额外过冲 / 不含于基准','V',10,1e7),f('rating','最低适用耐压 VDS','V',100,.001,1e7,dep('VDS','min',true)),f('util','允许利用率','%',80,.001,100)],run:p=>{
  const v=p.bus+p.spike,limit=p.rating*p.util/100;
  return ans([row('预估峰值电压',v,'V','Vpk=Vbus+Vspike',p.bus+'+'+p.spike),row('降额后允许电压',limit,'V','Vallow=VDS·u',p.rating+'×'+p.util+'/100'),row('降额裕量',limit-v,'V','Vallow−Vpk',limit+'−'+v),row('额定利用率',100*v/p.rating,'%','100·Vpk/VDS','100×'+v+'/'+p.rating)],v>limit?['超过所填降额边界；更换耐压或降低基准/尖峰。']:['仅通过所填电压筛选值，不代表硬件额定/可靠性合格。']);
 }},
 {id:'conduction',title:'导通损耗',source:engineeringReferences.loss,scope:'单只器件的充分增强沟道，采用工作温度下 RDS(on)。用全周期 RMS 时严禁重复乘 D，二极管与开关损耗另计。',fields:[...timing(),curr(),R()],run:p=>{
  const i2=p.i*p.i*(p.basis===1?p.duty/100:1),w=i2*p.r/1000;
  return ans([row('全周期单管 RMS',Math.sqrt(i2),'A','Irms,cycle=Irms,on·√D（若仅导通窗口）','√('+i2+')'),row('单管导通损耗',w,'W','Pcond=Irms,cycle²·RDS(on)',''+i2+'×'+p.r+'/1000')],['工作温度与驱动条件的最大阻值须由数据或测量确认。']);
 }},
 {id:'switching',title:'开关损耗',source:engineeringReferences.loss,scope:'选择已知事件能量法或不含寄生项的线性重叠分段近似，互斥。只有在第二种且明确未被计算包含时，才能附加独立已估出的 Eoss耗散 / 恢复分配能量。',fields:[
  choose('mode','能量计算口径',0,[{v:0,t:'Eon/Eoff 已测或原厂给定（不再叠加寄生）'},{v:1,t:'理想电压/电流线性过渡（分离寄生项）'}]),...switching(),
  pos('eon','单次开通积分能量','µJ',6,1e9,{...dep('Eon','typ',true),when:p=>p.mode===0}),pos('eoff','单次关断积分能量','µJ',4,1e9,{...dep('Eoff','typ',true),when:p=>p.mode===0}),
  pos('v','切换时阻断电压','V',48,1e7,{when:p=>p.mode===1}),pos('icom','切换瞬时负载电流（非 RMS）','A',20,1e6,{when:p=>p.mode===1}),
  ...[['tri','开通电流建立时间'],['tfv','开通电压下降时间'],['trv','关断电压上升时间'],['tfi','关断电流下降时间']].map(([k,l])=>pos(k,l,'ns',30,1e8,{when:p=>p.mode===1})),
  {...choose('extra','是否已有独立寄生耗散估算',0,[{v:0,t:'不另加：未知/已包含/软换流'}, {v:1,t:'单独计入、确认未包含'}]),when:p=>p.mode===1},
  pos('capLoss','单次开通额外输出电容耗散（非储能自动代入）','µJ',0,1e9,{when:p=>p.mode===1&&p.extra===1}),
  pos('rrLoss','单次开通额外恢复能量分配至本管','µJ',0,1e9,{when:p=>p.mode===1&&p.extra===1})
 ],run:p=>{
  let a,b,ea=0,er=0;
  if(p.mode===0){a=p.eon;b=p.eoff;}
  else {a=.5*p.v*p.icom*(p.tri+p.tfv)/1000;b=.5*p.v*p.icom*(p.trv+p.tfi)/1000;if(p.extra===1){ea=p.capLoss;er=p.rrLoss;}}
  const on=(a+ea+er)*p.fs*p.onCount/1000,off=b*p.fs*p.offCount/1000;
  return ans([row('单次开通能量（输入或理想重叠）',a,'µJ',p.mode===0?'Eon(输入)':'½VI·(ti,on+tv,on)',p.mode===0?String(p.eon):'.5×'+p.v+'×'+p.icom+'×('+p.tri+'+'+p.tfv+')/1000'),row('单次关断能量',b,'µJ',p.mode===0?'Eoff(输入)':'½VI·(tv,off+ti,off)',p.mode===0?String(p.eoff):'.5×'+p.v+'×'+p.icom+'×('+p.trv+'+'+p.tfi+')/1000'),row('独立额外开通能量',ea+er,'µJ','Eextra=Ecap,loss+Err,allocated（仅显式分离时）',ea+'+'+er),row('开通功耗',on,'W','Pon=(Eon+Eextra)·fs·Non','('+a+'+'+(ea+er)+')×'+p.fs+'×'+p.onCount+'/1000'),row('关断功耗',off,'W','Poff=Eoff·fs·Noff',b+'×'+p.fs+'×'+p.offCount+'/1000'),row('芯片开关损耗估算',on+off,'W','Psw=Pon+Poff',on+'+'+off)],[p.mode===0?'事件能量的原厂/实测条件必须相符；寄生项一律不重复叠加。':'重叠法采用连续电流感性硬开关顺序，斜率、恢复尖峰和振铃不在核心模型内；若未纳入独立寄生项，不代表总开关损耗。','非导通损耗和外部栅驱动损耗不在本值内。']);
 }},
 {id:'drive',title:'栅极驱动功耗',source:engineeringReferences.driver,scope:'完整栅压跨幅、完整充放电循环数与器件数；外部驱动电源负担区别于功率芯片开关损耗，计算不重复乘2，也不声称分配给驱动IC、外电阻与内栅的比例。',fields:[
  f('vgon','开通栅源电压（有符号）','V',10,-50,50),f('vgoff','关断栅源电压（有符号）','V',0,-50,50),pos('qg','与完整栅压跨幅对应的总栅电荷','nC',80,1e7,dep('Qg','max',true)),f('fs','每管开关频率','kHz',50,.000001,1e5),f('cycles','每周期完整门极充放电次数','次',1,0,100,{integer:true}),f('n','功率管总数','颗',4,1,10000,{integer:true})],run:p=>{
  const swing=Math.abs(p.vgon-p.vgoff);if(swing<=0)throw Error('导通栅压和关断栅压必须不同。');
  const one=p.qg*swing*p.fs*p.cycles*1e-6;
  return ans([row('栅压完整跨幅',swing,'V','|Vg,on−Vg,off|',p.vgon+'−('+p.vgoff+') 的绝对值'),row('单管驱动功耗',one,'W','Qg·ΔVg·fs·Ncycle',p.qg+'×'+swing+'×'+p.fs+'×'+p.cycles+'×10⁻⁶'),row('全部驱动电源动态负担',one*p.n,'W','Ndevice·Pg,1',p.n+'×'+one)],['负压驱动时需完整跨幅实测/模型 Qg；0→10V 表格数据不能自动用于 −5→15V。器件芯片内栅发热分配未知，勿把总驱动功耗全部作为芯片热源。']);
 }},
 {id:'gate',title:'开通/关断门极电阻估算',source:engineeringReferences.driver,scope:'用米勒段平均电流估算外部栅阻，不是完整开关时间或振铃优化；适用于明确驱动极性的门极路径。',fields:[
  f('vgon','驱动开通电压（有符号）','V',10,-50,50),f('vgoff','驱动关断电压（有符号）','V',0,-50,50),f('vp','米勒平台电压（有符号）','V',4.5,-50,50,dep('Vplateau','typ',true)),f('qgd','对应漏压变化区间 Qgd','nC',25,.000001,1e7,dep('Qgd','typ',true)),
  f('ton','目标开通米勒时间','ns',50,.000001,1e8),f('toff','目标关断米勒时间','ns',50,.000001,1e8),
  pos('ron','驱动器开通通路电阻（实际拉/灌由极性决定）','Ω',1,1e6),pos('roff','驱动器关断通路电阻（实际拉/灌由极性决定）','Ω',1,1e6),pos('rgint','内部栅阻','Ω',1,1e6,dep('Rg','max',true))
 ],run:p=>{
  const lo=Math.min(p.vgon,p.vgoff),hi=Math.max(p.vgon,p.vgoff);if(p.vp<=lo||p.vp>=hi)throw Error('米勒平台必须严格位于开通、关断电压之间。');
  const dvon=Math.abs(p.vgon-p.vp),dvoff=Math.abs(p.vp-p.vgoff),ion=p.qgd/p.ton,ioff=p.qgd/p.toff;
  const eon=dvon/ion-p.ron-p.rgint,eoff=dvoff/ioff-p.roff-p.rgint;
  return ans([row('所需开通平台电流幅值',ion,'A','Qgd/tM,on',p.qgd+'/'+p.ton),row('所需关断平台电流幅值',ioff,'A','Qgd/tM,off',p.qgd+'/'+p.toff),
   row('开通外部电阻估算',eon>=0?eon:'目标不可达','Ω','|Vg,on−Vp|/Ig,on−Rdriver,on−Rg,int',dvon+'/'+ion+'−'+p.ron+'−'+p.rgint),
   row('关断外部电阻估算',eoff>=0?eoff:'目标不可达','Ω','|Vp−Vg,off|/Ig,off−Rdriver,off−Rg,int',dvoff+'/'+ioff+'−'+p.roff+'−'+p.rgint),
   row('外部零电阻时开通平台时间下限（理想）',p.qgd*(p.ron+p.rgint)/dvon,'ns','Qgd·(Rdriver+Rg,int)/ΔV',p.qgd+'×('+p.ron+'+'+p.rgint+')/'+dvon),
   row('外部零电阻时关断平台时间下限（理想）',p.qgd*(p.roff+p.rgint)/dvoff,'ns','Qgd·(Rdriver+Rg,int)/ΔV',p.qgd+'×('+p.roff+'+'+p.rgint+')/'+dvoff)],[(eon<0||eoff<0?'目标时间短于理想通路物理下限，不应使用负电阻。':'按实测时序、驱动峰值电流、振铃和EMI回调外阻。'),'栅压与 Qgd 工况不匹配会使估计失效。米勒段时间不是完整上/下降时间。']);
 }},
 {id:'deadtime',title:'第三象限死区损耗',source:engineeringReferences.loss,scope:'每次事件的体二极管导通时间和充分增强反向沟道时间必须不重叠；此处使用事件近似恒定电流，不含反向恢复及开关过渡能量。',fields:[
  pos('i','该单管反向事件电流幅值','A',20,1e6),f('fs','开关频率','kHz',50,.000001,1e5),f('count','每周期此单管事件次数','次',2,0,100,{integer:true}),
  pos('diodeTime','关断栅极时体二极管导通','ns',100,1e9),pos('channelTime','打开栅极后反向沟道另计时长','ns',0,1e9),
  pos('vf','体二极管事件压降','V',.9,1e5,{...dep('VSD','max',true),when:p=>p.diodeTime>0}),{...R('r','反向沟道工作阻值',8),when:p=>p.channelTime>0}
 ],run:p=>{
  const a=p.diodeTime*p.fs*p.count*1e-6,b=p.channelTime*p.fs*p.count*1e-6;if(a+b>1+1e-12)throw Error('每周期导通事件总时间超过整个周期。');
  const wd=a>0?p.i*p.vf*a:0,wc=b>0?p.i*p.i*p.r/1000*b:0;
  return ans([row('体二极管时间占比',a*100,'%','N·fs·tdiode',p.count+'×'+p.fs+'×'+p.diodeTime+'×10⁻⁶×100'),row('体二极管平均损耗',wd,'W','|I|·VSD·时间占比',a>0?p.i+'×'+p.vf+'×'+a:'时间为0'),row('反向沟道平均损耗',wc,'W','I²·RDS(on)·时间占比',b>0?p.i+'²×'+p.r+'/1000×'+b:'时间为0'),row('两段总导通损耗',wd+wc,'W','Pdiode+Pchannel',wd+'+'+wc)],['已包含的反向沟道时间不要在其他导通损耗重复计算；Qrr、Coss和开关损耗另按无重复口径核验。']);
 }},
 {id:'parallel',title:'并联导通损耗与失配',source:engineeringReferences.loss,scope:'静态纯阻分流；Rmin/Rmax 是单管同工况阻值范围，未含动态失配和温度交叉耦合。以下单管最坏电流与功率可能位于不同阻值。',fields:[
  ...timing(),pos('i','整个并联组的 RMS 电流','A',80,1e6),f('n','并联颗数','颗',4,1,1000,{integer:true}),R('r','同温单颗标称/采用阻值',8),
  f('rmin','同温单颗可能最小阻值','mΩ',7,1e-9,1e9,{...dep('RDS(on)','min',true)}),f('rmax','同温单颗可能最大阻值','mΩ',9,1e-9,1e9,{...dep('RDS(on)','max',true)})
 ],run:p=>{
  if(p.rmin>p.r||p.r>p.rmax)throw Error('须满足 Rmin≤标称/采用值≤Rmax。');
  const total=p.i*Math.sqrt(p.basis===1?p.duty/100:1),lo=p.rmin/1000,hi=p.rmax/1000,n=p.n,rest=(n-1)/hi,opt=rest?Math.max(lo,Math.min(hi,1/rest)):hi;
  const worstI=total/(1+lo*rest),worstP=total*total*opt/(1+opt*rest)**2;
  return ans([row('均分时单管全周期 RMS',total/n,'A','Itotal,rms/N',total+'/'+n),row('均分时组损耗',total**2*(p.r/1000)/n,'W','Igroup²·Rnom/N',total+'²×'+p.r+'/1000/'+n),row('单管最坏全周期 RMS',worstI,'A','Imax=Igroup/[1+Rmin·(N−1)/Rmax]',total+'/(1+'+lo+'×'+rest+')'),row('单管最坏导通功耗',worstP,'W','Igroup²·Ri/[1+Ri·Grest]²；Ri=clip(1/Grest)',total+'²×'+opt+'/(1+'+opt+'×'+rest+')²'),row('全组阻值全高损耗上界',total**2*hi/n,'W','Igroup²·Rmax/N',total+'²×'+hi+'/'+n)],['电阻范围独立假设；不是动态均流或热失控证明。母线铜排、共源电感、驱动及互热另评估。']);
 }},
 {id:'zvs',title:'ZVS 换流电荷估算',source:engineeringReferences.loss,scope:'同一半桥换流节点上下管均需搬移输出电荷。单独的 Qoss 必须对应实际完整漏压区间；电流采用死区恒流有符号近似，不是能量或开通电压闭环证明。',fields:[
  pos('qh','高侧单颗需要搬移的 Qoss','nC',150,1e8,dep('Qoss','max',true)),pos('ql','低侧单颗需要搬移的 Qoss','nC',150,1e8,dep('Qoss','max',true)),
  f('nh','高侧并联数','颗',1,1,1000,{integer:true}),f('nl','低侧并联数','颗',1,1,1000,{integer:true}),
  choose('direction','定义期望换流电流方向',1,[{v:1,t:'正向电流为所需方向'},{v:-1,t:'负向电流为所需方向'}]),f('ic','实际死区有符号换流电流','A',5,-1e6,1e6),
  f('dt','可用死区','ns',100,.000001,1e9),pos('qextra','额外并联寄生所需电荷（不重复计Qoss）','nC',0,1e8)
 ],run:p=>{
  const q=p.nh*p.qh+p.nl*p.ql+p.qextra,used=p.ic*p.direction,d=p.dt,iReq=q/d,move=Math.max(0,used)*d;
  return ans([row('换流总电荷需求',q,'nC','Nh·Qh+Nl·Ql+Qextra',p.nh+'×'+p.qh+'+'+p.nl+'×'+p.ql+'+'+p.qextra),row('最低恒定换流电流幅值',iReq,'A','Qneed/td',q+'/'+d),row('可用有向电荷',move,'nC','max(I×方向,0)·td',Math.max(0,used)+'×'+d),row('电荷余量',move-q,'nC','Qavailable−Qneed',move+'−'+q),row('所需最短恒流时间',used>0?q/used:'方向不满足或零电流','ns','Qneed/Isigned,correct',used>0?q+'/'+used:'无法按此方向换流')],[(used<=0?'实际换流电流方向不满足。':move<q?'电荷不足：增死区/正确方向电流或减少换流电荷。':'仅满足所填恒流电荷预算，仍需逐个验证目标 VDS 在门极开通前已降至要求。'),'勿用 Coss 单点或 Eoss 直接替代 Qoss；非恒流用 ∫i(t)dt，并核对负载能量、器件导通与二次换流。']);
 }},
 {id:'thermal',title:'稳态结温',source:engineeringReferences.loss,scope:'一个功率芯片热源；结到壳和结到环境是互斥参考方法，板卡/散热路径参数必须是实际条件。',fields:[
  choose('basis','热参考路径',0,[{v:0,t:'已知实测/最坏壳温，使用结壳热阻'}, {v:1,t:'已知环境温度，使用完整结环境热阻'}, {v:2,t:'环境温度+结壳/接触/散热器串联，单芯片独热源'}]),
  temp('tref','参考壳温 / 环温'),pos('p','功率芯片自身总损耗','W',5,1e8),
  f('jc','RθJC','K/W',1,.000001,1e6,{...dep('RθJC','max'),when:p=>p.basis!==1}),f('ja','RθJA 实际板条件','K/W',20,.000001,1e6,{...dep('RθJA','max'),when:p=>p.basis===1}),
  pos('cs','壳到散热器接触热阻','K/W',.5,1e6,{when:p=>p.basis===2}),pos('sa','单芯片等效散热器至环境热阻','K/W',3,1e6,{when:p=>p.basis===2}),f('limit','设计允许结温（工程设定，不自动取绝对极限）','°C',125,-55,250)
 ],run:p=>{
  const theta=p.basis===1?p.ja:p.jc+(p.basis===2?p.cs+p.sa:0),T=p.tref+p.p*theta;
  return ans([row('采用热路径总热阻',theta,'K/W',p.basis===2?'RθJC+RθCS+RθSA':'选定单路径热阻',p.basis===2?p.jc+'+'+p.cs+'+'+p.sa:String(theta)),row('估算稳态结温',T,'°C','Tj=Tref+Pchip·Rθ',p.tref+'+'+p.p+'×'+theta),row('所填温度上限余量',p.limit-T,'K','Tlimit−Tj',p.limit+'−'+T)],[(T>p.limit?'超出所填上限。':'低于所填上限，仅为热阻计算结果。'),'不含多个芯片互热、瞬态热阻、温度依赖损耗。']);
 }},
 {id:'iteration',title:'温度与导通电阻迭代',source:engineeringReferences.loss,scope:'以线性 R(T)=R25[1+α(T−25)] 的自定义模型估算固定点；斜率不稳定或温度超出有效区间时拒绝输出可工作结论。',fields:[
  temp('tref','参考壳温/环境温度'),pos('pfixed','其它芯片损耗（不含本导通项）','W',2,1e7),curr(),f('r25','RDS(on) 25°C基准','mΩ',8,1e-9,1e9,dep('RDS(on)','max')),f('alpha','线性阻值温度系数（工程拟合）','%/K',.6,-10,10),f('theta','完整选定参考路径热阻','K/W',8,1e-9,1e6),f('minT','线性模型温度下限','°C',-40,-100,200),f('maxT','线性模型温度上限','°C',150,-50,300),f('limit','设计允许结温（工程设定，不自动取绝对极限）','°C',125,-55,250)
 ],run:p=>{
  if(p.minT>=p.maxT)throw Error('线性模型有效温区上下限无效。');
  const alpha=p.alpha/100,k=p.i*p.i*p.r25/1000,a=p.theta*k*alpha,b=p.tref+p.theta*(p.pfixed+k*(1-25*alpha));
  const R=t=>p.r25*(1+alpha*(t-25));
  if(R(p.minT)<=0||R(p.maxT)<=0)throw Error('拟合在有效温区内产生非正阻值，模型无效。');
  if(Math.abs(a)>=1)return ans([row('固定点映射斜率',a,'','a=θ·Irms²·R25·α',p.theta+'×'+k+'×'+alpha),row('温度判定','未确定稳定解','','|a|<1 才使用当前线性迭代','|a|='+Math.abs(a))],['线性迭代不收敛；不能将外推温度作为实际结温。降低损耗、改善散热或采用真实非线性热模型。']);
  const exact=b/(1-a);if(exact<p.minT||exact>p.maxT)return ans([row('固定点映射斜率',a,'','a=θI²R25α',String(a)),row('模型判定','超出线性模型温区','','禁止外推','T不在['+p.minT+','+p.maxT+']')],['当前线性模型无有效温区内固定点，请核实温度曲线和热设计。']);
  let t=p.tref,iter=0;for(;iter<10000;iter++){const next=b+a*t;if(Math.abs(next-t)<1e-7){t=next;break;}t=next;}
  if(Math.abs(t-exact)>1e-4)return ans([row('固定点求解','迭代不收敛','','在当前容差下停止','—')],['没有报告可使用结温；检查高热正反馈及模型有效性。']);
  const cond=k*(R(t)/p.r25),total=cond+p.pfixed;
  return ans([row('迭代稳态结温',t,'°C','T=Tref+θ[Pfixed+I²R25(1+α(T−25))]',p.tref+'+'+p.theta+'×('+p.pfixed+'+'+cond+')'),row('温度下 RDS(on)',R(t),'mΩ','R25·[1+α(T−25)]',p.r25+'×[1+'+alpha+'×('+t+'−25)]'),row('导通损耗',cond,'W','Irms²·R(T)',p.i+'²×'+R(t)+'/1000'),row('芯片损耗估算',total,'W','Pcond+Pfixed',cond+'+'+p.pfixed),row('固定点映射斜率',a,'','θ·Irms²·R25·α',String(a)),row('迭代次数',iter+1,'次','|ΔT|<10⁻⁷ K','解析式交叉检查'),row('所填结温裕量',p.limit-t,'K','Tlimit−Tj',p.limit+'−'+t)],[t>p.limit?'超出所填结温上限。':'仅为线性模型有限温区内的固定点，不证明硬件热稳定。','α应根据所选温区真实曲线拟合；不可把规格书典型归一化当最坏保证。']);
 }}
];
const row=(label,value,unit,formula,substitution)=>({label,value,unit,formula,substitution});
const ans=(rows,warnings=[])=>({ok:true,rows,warnings});
const names=Object.fromEntries(calculatorDefinitions.map(d=>[d.id,d]));
export function calculateEngineering(id,input){
 const spec=names[id];if(!spec)return {ok:false,error:'未知计算模块',rows:[],warnings:[]};
 try{
  const p={...input};
  for(const f of spec.fields){if(f.when&&!f.when(p))continue;const v=p[f.key];if(typeof v!=='number'||!Number.isFinite(v))throw Error(f.label+'：请填写有效数值（缺数据不自动补其他型号）。');
   if(f.choices&&!f.choices.some(c=>c.v===v)||f.min!==undefined&&v<f.min||f.max!==undefined&&v>f.max||f.integer&&!Number.isInteger(v))throw Error(f.label+'：超出模型输入范围。');}
  const r=spec.run(p);if(r.rows.some(x=>typeof x.value==='number'&&!Number.isFinite(x.value)))throw Error('结果超出数值范围。');
  return r;
 }catch(e){return {ok:false,error:e.message,rows:[],warnings:[]};}
}
export function getTeachingInputs(id,pageId='M02'){
 const s=names[id];if(!s)throw Error('未知计算模块');const v=Object.fromEntries(s.fields.map(f=>[f.key,f.default]));
 if(pageId==='M05'){if('vgon'in v)v.vgon=-10;if('vp'in v)v.vp=-4.5;}
 if(pageId==='M06'){if('vgon'in v)v.vgon=4;if('vgoff'in v)v.vgoff=-6;if('vp'in v)v.vp=0;}
 return v;
}
export function modelFieldValue(model,field,tj){
 if(!field.symbol)return null;const records=getParameter(model,field.symbol);
 // Temperature-sensitive values require a matching named factory condition.
 const record=records.find(r=>(!field.tempSensitive||r.temperature==='Tj='+tj+'°C')&&Number.isFinite(r[field.pick??'typ']));
 if(!record)return null;return {value:record[field.pick??'typ'],record};
}
const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const fmt=x=>typeof x==='number'?String(Number(x.toPrecision(7))):String(x??'—');
export function mountCalculators(host,{id:pageId,model}={}){
 host.replaceChildren();const root=el('div',undefined,'mos-calc'),bar=el('div',undefined,'mos-eng-controls'),tool=el('select'),source=el('select');tool.setAttribute('aria-label','MOSFET工程计算项目');source.setAttribute('aria-label','计算参数来源');
 for(const d of calculatorDefinitions){const o=el('option',d.title);o.value=d.id;tool.append(o);}
 for(const [v,t] of [['teaching','教学初值'],['device','所选真实型号参数'],['custom','全部自定义输入']]){const o=el('option',t);o.value=v;if(v==='device'&&!getModel(model))o.disabled=true;source.append(o)}source.value=getModel(model)?'device':'teaching';
 const reset=el('button','恢复计算初值'),desc=el('p',undefined,'mos-eng-note'),grid=el('div',undefined,'mos-calc-grid');bar.append(tool,source,reset);root.append(bar,desc,grid);host.append(root);
 let state=[],spec,originMap=[];
 const temperature=[-40,25,125];
 function initialise(){
  spec=names[tool.value];state=[];originMap=[];
  for(const tj of temperature){
   const p=getTeachingInputs(spec.id,pageId),src={};
   for(const f of spec.fields){
    if(f.key==='tref')p[f.key]=tj;
    if(source.value==='device'&&f.symbol){
     const r=modelFieldValue(model,f,tj);p[f.key]=r?r.value:NaN;src[f.key]=r?.record??null;
    }else if(source.value==='custom'&&f.symbol){p[f.key]=NaN;}
   }
   state.push({tj,params:p});originMap.push(src);
  }
  render();
 }
 function render(){
  desc.textContent=spec.scope+'。三温是独立工况：除热计算参考温度、及匹配原厂温度字段外，不自动外推各温度参数；请填写该温度对应的实际值。'+(source.value==='device'?'已选择 '+model+'。有条件数据按表填入；未核验/温度不匹配的字段为空，请核对测试条件后手填。其他非器件参数为可调教学初值。':source.value==='custom'?'器件相关输入需自行填写；其他工况提供可调默认值。':'所有初值均为工程示意，非原厂料号值。');
  const link=el('a',' 原厂计算原理参考');link.href=spec.source;link.target='_blank';link.rel='noopener noreferrer';desc.append(link);
  grid.replaceChildren();state.forEach((entry,index)=>{
   const card=el('section',undefined,'mos-calc-case');const ht=el('h4',['低温','常温','高温'][index]+'工况'),tl=el('label','参考工况温度 / °C（工况输入须对应此温度）', 'mos-eng-field'),ti=el('input');ti.type='number';ti.step='any';ti.min=-100;ti.max=300;ti.value=entry.tj;tl.append(ti);card.append(ht,tl);const fields=el('div',undefined,'mos-calc-fields'),result=el('div',undefined,'mos-calc-result');card.append(fields,result);grid.append(card);
   ti.addEventListener('change',()=>{const n=ti.value===''?NaN:Number(ti.value);if(!Number.isFinite(n))return;entry.tj=n;if('tref'in entry.params)entry.params.tref=n;for(const f of spec.fields){if(source.value==='device'&&f.symbol&&f.tempSensitive&&Object.hasOwn(originMap[index],f.key)){const r=modelFieldValue(model,f,n);entry.params[f.key]=r?.value??NaN;originMap[index][f.key]=r?.record??null;}}render();});
   const run=()=>{
    const r=calculateEngineering(spec.id,entry.params);result.replaceChildren();if(!r.ok){result.append(el('p',r.error,'mos-eng-error'));return;}
    for(const x of r.rows){const block=el('div',undefined,'mos-calc-row');block.append(el('strong',x.label+'：'+fmt(x.value)+(x.unit?' '+x.unit:'')),el('small',x.formula),el('small','代入：'+x.substitution));result.append(block)}for(const w of r.warnings)result.append(el('p',w,'mos-eng-note'));
   };
   const rebuildFields=()=>{fields.replaceChildren();for(const f of spec.fields){if(f.when&&!f.when(entry.params))continue;if(f.key==='tref')continue;const label=el('label',f.label+(f.unit?' / '+f.unit:''),'mos-eng-field');let control;
    if(f.choices){control=el('select');for(const c of f.choices){const o=el('option',c.t);o.value=String(c.v);control.append(o)}control.value=String(entry.params[f.key]);}
    else{control=el('input');control.type='number';control.step=f.integer?'1':'any';if(f.min!==undefined)control.min=f.min;if(f.max!==undefined)control.max=f.max;control.value=Number.isFinite(entry.params[f.key])?String(entry.params[f.key]):'';}
    control.dataset.field=f.key;control.setAttribute('aria-label',f.label);const prov=el('small');const sourceLabel=()=>{const evidence=originMap[index][f.key];prov.replaceChildren();if(evidence){prov.textContent='原厂 '+(f.pick??'typ')+' · '+evidence.temperature+'；'+evidence.testConditions+'； ';const a=el('a','第'+evidence.page+'页');a.href=evidence.sourceURL+'#page='+evidence.page;a.target='_blank';a.rel='noopener noreferrer';a.addEventListener('click',ev=>ev.stopPropagation());prov.append(a)}
      else prov.textContent=source.value==='device'&&f.symbol&&originMap[index][f.key]===null?'本型号此字段/温度待补；若仅有典型值，不作为最大保证自动填入':Object.hasOwn(originMap[index],f.key)?'用户已覆盖':'工程初值/用户输入';};
    sourceLabel();label.append(control,prov);control.addEventListener(f.choices?'change':'input',()=>{entry.params[f.key]=control.value.trim()===''?NaN:Number(control.value);originMap[index][f.key]=undefined;sourceLabel();if(f.choices||['diodeTime','channelTime'].includes(f.key))rebuildFields();run()});fields.append(label);
   }};
   rebuildFields();run();
  });
 }
 tool.addEventListener('change',initialise);source.addEventListener('change',initialise);reset.addEventListener('click',initialise);initialise();return ()=>{};
}
