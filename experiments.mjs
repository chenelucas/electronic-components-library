// Engineering experiments. SI units internally except where explicitly labelled.
const field=(key,title,unit,value,min,max,step=1)=>({key,title,unit,value,min,max,step})
const supply=field('v','电源','V',12,1,48),res=field('r','串联电阻','Ω',100,10,1000,10)
const frequency=field('f','开关频率','kHz',100,20,300,5)
const exp=Math.exp,pi=Math.PI, sin=Math.sin
const rc=(t,tau,v)=>t<5*tau?v*(1-exp(-t/tau)):v*(1-exp(-5))*exp(5-t/tau)
const firstOrder=coil=>({
 name:coil?'RL 励磁与释能':'RC 充电与放电',
 fields:[supply,res,coil?field('x','电感','mH',20,1,200):field('x','电容','μF',100,1,470)],
 theory:coil?'τ = L/R，i = (V/R)(1−e⁻ᵗ⁄τ)，W = Li²/2':'τ = RC，v = V(1−e⁻ᵗ⁄τ)，W = Cv²/2',
 caution:coil?'理想串联 RL。第 5τ 时电源切换为零伏，保留电阻回路。线圈端电压反向，电流连续。未模拟铁芯饱和、衔铁动作和实际续流钳位。':'理想串联 RC。第 5τ 时电源切换至零伏，电容经原电阻放电。传统电流的正方向从电源经电阻流向上极板，金属导体内电子漂移方向相反。介质中没有电子贯穿。',
 layout:coil?'线圈旁避免磁敏走线。用电流上升曲线拟合时间常数，同时检查释放回路电压。':'把回流与充电支路靠近布置。先测输入阶跃，再用到达终值 63.2% 的时间核对 τ，偏差大时检查源阻和有效容量。',
 compute({v,r,x}){
  const a=x*(coil?1e-3:1e-6),tau=coil?a/r:a*r
  return {duration:10*tau,edges:[.5],names:coil?['线圈电压 V','线圈电流 A']:['电容电压 V','支路电流 A'],sample(t){
   const u=rc(t,tau,v),src=t<5*tau?v:0
   return coil?[src-u,u/r]:[u,(src-u)/r]
  },state:t=>t<5*tau?(coil?'建立磁场':'电场增强'):(coil?'电感释能':'电容放电'),metrics:[['τ',tau*1000,'ms'],['5τ 储能',.5*a*(rc(5*tau,tau,v)/(coil?r:1))**2*1e3,'mJ'],['初始或渐近电流',v/r,'A']]}
 }
})
const dc=up=>({
 name:up?'Boost 升压换流':'Buck 降压换流',
 fields:[field('v','输入','V',24,5,60),field('d','占空比','%',50,10,85),field('l','电感','μH',100,5,400,5),frequency,field('io','负载电流','A',3,.1,12,.1)],
 theory:up?'Vo = Vin/(1−D)，IL = Io/(1−D)，ΔI = Vin·D/(Lfs)':'Vo = D·Vin，IL = Io，ΔI = (Vin−Vo)·D/(Lfs)',
 caution:'稳态、理想开关和二极管，输出电压近似恒定。电感谷值必须大于零。模型忽略损耗与死区，峰值和阻断电压不含寄生过冲。',
 layout:up?'缩小开关、整流器和输出电容组成的换流环。先核实最低输入下电感峰值及开关关断电压，再检查输出二极管温升。':'输入陶瓷电容贴近开关和续流器件。核实高输入下电感纹波、低输入下最小关断时间，观察反馈线是否拾取开关节点噪声。',
 compute({v,d,l,f,io}){
  d/=100;const T=.001/f,vo=up?v/(1-d):v*d,avg=up?io/(1-d):io,hi=up?v:v-vo,lo=up?v-vo:-vo
  const di=hi*T*d*1e6/l,min=avg-di/2
  if(min<=0)return {error:'电感谷值 ≤ 0，已超出连续导通模式。增加负载、电感或频率后重新计算。'}
  return {duration:T,edges:[d],names:['电感电压 V','电感电流 A'],sample:t=>{const p=t/T;return [p<d?hi:lo,min+di*(p<d?p/d:(1-p)/(1-d))]},state:t=>t<T*d?'开关导通 · 电感吸能':'开关关断 · 二极管导通',metrics:[['输出',vo,'V'],['纹波峰峰值',di,'A'],['电感峰值',avg+di/2,'A'],['开关阻断',up?vo:v,'V']]}
 }
})
export const labs={
 rc:firstOrder(false),rl:firstOrder(true),buck:dc(false),boost:dc(true),
 rect:{name:'单二极管半波整流',fields:[supply,res,field('vf','导通压降','V',.7,0,1.5,.05),field('f','频率','Hz',50,10,400,10)],
 theory:'vs = Vpk·sin(2πft)，i = max(0, (vs−VF)/R)',
 caution:'电源幅度是峰值。恒压降模型与纯电阻负载，无滤波电容，忽略漏电、结电容和反向恢复。正向常规电流从阳极流向阴极。',
 layout:'在电阻两端测输出，输入和输出压差对应二极管端压。若加储能电容需重新评估浪涌及导通角。',
 compute({v,r,vf,f}){const u=t=>v*sin(2*pi*f*t);return {duration:1/f,edges:[.5],names:['输入电压 V','负载电流 A'],sample:t=>[u(t),Math.max(0,(u(t)-vf)/r)],state:t=>u(t)>vf?'导通 · 电阻耗能':'截止',metrics:[['峰值电流',Math.max(0,v-vf)/r,'A'],['反向峰值',v,'V']]}}},
 gate:{name:'栅极充放电与驱动电流',fields:[field('v','驱动摆幅','V',10,1,18),field('q','给定栅电荷','nC',60,1,200),field('r','总栅阻','Ω',10,1,50),frequency],
 theory:'C等效 = Qg/ΔV，τ = R·C等效，P驱动 ≈ Qg·ΔV·fs',
 caution:'仅以等电荷线性电容观察驱动回路。局部时间轴在 5τ 切换，不代表实际 PWM 占空比。未刻画米勒平台、沟道和漏极电流，输出功率按每周期完整充放电估算。示例栅压不能用于设定具体器件。',
 layout:'驱动去耦靠近输出级，栅极回流接辅助源或辅助发射极。用实际门极相对本地参考端的电压检查负压和误开通。频率只影响平均驱动功耗。',
 compute({v,r,q,f}){const tau=q*1e-9*r/v;return {duration:10*tau,edges:[.5],names:['控制端电压 V','栅极电流 A'],sample:t=>{const g=rc(t,tau,v);return [g,((t<5*tau?v:0)-g)/r]},state:t=>t<5*tau?'驱动拉电流':'驱动灌电流',metrics:[['时间常数',tau*1e9,'ns'],['峰值',v/r,'A'],['驱动功耗',q*v*f/1000,'mW']]}}},
 dab:{name:'DAB 双有源桥 · 单移相',fields:[field('v','一次母线','V',400,50,850,10),field('w','折算后二次','V',380,50,850,10),field('d','相移','°',30,-90,90),field('l','串联电感','μH',40,5,150,5),frequency],
 theory:'V₂′ = (Np/Ns)·V₂，φ = π·角度/180，P = V₁V₂′φ(1−|φ|/π)/(2πfsL)',
 caution:'两桥输出双极性方波，50% 占空比。按电感电流半周期反对称求解，无直流偏置。正相移表示二次滞后，功率从一次到二次。忽略励磁、死区与寄生，不能据此判定 ZVS。',
 layout:'两桥各自就近去耦。先对齐桥端方波和电流探头延时，再核实电流斜率与串联总电感。零移相仍可能因电压失配产生环流。',
 compute({v,w,d,l,f}){
  const T=.001/f,L=l*1e-6,s=d/360,phi=2*pi*s
  const edges=[0,.5,1,...(s>0?[s,s+.5]:s<0?[.5+s,1+s]:[])].sort((a,b)=>a-b)
  const voltage=p=>(p<.5?v:-v)-(((p-s+1)%1)<.5?w:-w)
  const seg=edges.slice(1).map((end,j)=>({start:edges[j],end,u:voltage((edges[j]+end)/2)}))
  const area=p=>seg.reduce((a,b)=>a+b.u*Math.max(0,Math.min(p,b.end)-b.start)*T/L,0)
  const offset=-area(.5)/2,I=p=>offset+area(p)
  const peak=Math.max(...edges.map(p=>Math.abs(I(p))))
  return {duration:T,edges:edges.slice(1,-1),names:['串联电感电压 V','一次侧电流 A'],sample:t=>[voltage(t/T),I(t/T)],state:t=>((t/T<.5?v:-v)*I(t/T)>=0?'一次桥送出或零功率':'能量返回一次桥'),metrics:[['传输功率',v*w*phi*(1-Math.abs(phi)/pi)/(2*pi*f*1e3*L)/1000,'kW'],['电流峰值',peak,'A'],['相移时间',s*T*1e6,'μs']]}
 }},
 ntc:{name:'NTC 测温与 ADC 分压',fields:[field('r','上臂电阻','kΩ',10,1,100),field('r0','R25','kΩ',10,1,100),field('b','温区 B 值','K',3950,2000,5000,10),field('v','激励兼参考','V',3.3,1,5,.1)],
 theory:'R(T) = R25·exp[B·(1/T−1/298.15)]，Vout = Vref·R(T)/(R上+R(T))',
 caution:'温度扫描采用 B 值近似，公式中温度为 K。未计热滞后、自热、容差及采样充电。ADC 为理想 12 位截断模型。示例温区不代表实际器件允许范围。',
 layout:'NTC 置于目标热点，分压走线远离开关节点。至少在两个已知温度点核对分压值和原厂阻温表。',
 compute({v,r,r0,b}){const R=t=>r0*exp(b*(1/(t+253.15)-1/298.15)),out=t=>v*R(t)/(r+R(t));return {duration:120,axis:'°C',offset:-20,edges:[45/120],names:['测温电压 V','NTC 阻值 kΩ'],sample:t=>[out(t),R(t)],state:t=>'理想码值 '+Math.floor(4096*out(t)/v),metrics:[['25 °C 分压',out(45),'V'],['25 °C 自热功率',out(45)**2/r0,'mW']]}}},
 amp:{name:'运放同相负反馈',fields:[field('v','输入峰值','V',.2,.05,1,.05),field('r','反馈 Rf','kΩ',10,1,50),field('g','下臂 Rg','kΩ',2,1,20),field('f','频率','Hz',500,50,2000,50)],
 theory:'A = 1+Rf/Rg，V− = Vo·Rg/(Rf+Rg)，Vo = A·Vin',
 caution:'理想双电源运放，假定始终处于负反馈线性区。未模拟共模限制、饱和、带宽与压摆率，实际器件要核对供电和负载。',
 layout:'反馈电阻紧靠反相输入，检查正负端是否接反。实际输出削顶时先核对摆幅，再降低频率排查压摆率。',
 compute({v,r,g,f}){const A=1+r/g;return {duration:1/f,edges:[.25,.5,.75],names:['输入 V','输出 V'],sample:t=>[v*sin(2*pi*f*t),A*v*sin(2*pi*f*t)],state:t=>'反馈电压 '+(v*sin(2*pi*f*t)).toFixed(3)+' V',metrics:[['闭环增益',A,'V/V'],['输出峰值',v*A,'V'],['最低正弦压摆率',2*pi*f*v*A/1e6,'V/μs']]}}},
 tank:{name:'SRC 串联谐振支路扫频',fields:[field('l','谐振电感','μH',40,5,150,5),field('c','谐振电容','nF',100,10,400,5),field('r','折算电阻','Ω',10,1,100),field('v','基波输入','V RMS',100,10,400,10)],
 theory:'f₀ = 1/(2π√LC)，X = ωL−1/(ωC)，I = V/√(R²+X²)',
 caution:'正弦稳态串联 RLC。仅描述 SRC 支路以及 LLC、CLLC 中的单个谐振对。没有励磁支路、整流器或第二谐振对，不是变换器增益曲线。',
 layout:'缩短谐振电流回路，记录电容有效电流及端压，关注谐振点附近的元件过压。将变压器折算漏感计入 L。',
 compute({l,c,r,v}){l*=1e-6;c*=1e-9;const f0=1/(2*pi*Math.sqrt(l*c)),x=t=>{const w=2*pi*(t+f0*.25/1000)*1000;return w*l-1/(w*c)}
 return {duration:1.5*f0/1000,axis:'kHz',offset:f0*.25/1000,edges:[.5],names:['支路电流 A','电抗 Ω'],sample:t=>[v/Math.hypot(x(t),r),x(t)],state:t=>Math.abs(x(t))<1e-6?'谐振':x(t)<0?'容性区':'感性区',metrics:[['谐振点',f0/1000,'kHz'],['谐振电流',v/r,'A'],['品质因数',Math.sqrt(l/c)/r,'']]}}
 }
}

// Sinusoidal transfer of the primary-referred linear tank. The two-port
// relations give Vin/Iload = Z2*(1+X1/Xm) + jX1 without phasor libraries.
function coupled(secondary){
 return {
  name:secondary?'CLLC / CLLLC 基波扫频':'LLC 基波扫频',
  fields:[field('l','Lr','μH',40,5,150,5),field('c','Cr','nF',100,10,400,5),field('lm','励磁 Lm','μH',200,50,1500,10),field('r','折算交流负载','Ω',20,2,100),...(secondary?[field('l2','折算 L₂′','μH',0,0,150,5),field('c2','折算 C₂′','nF',100,10,400,5)]:[])],
  theory:'X₁ = ωLr − 1/(ωCr)，Xm = ωLm，Z₂ = R + jX₂。H = R / [ Z₂(1 + X₁/Xm) + jX₁ ]',
  caution:'扫频为一次侧折算线性网络的正弦稳态响应，纵轴为交流负载端与输入基波的幅值比和相位差。忽略开关、整流、死区、非线性和损耗。不能把它当成直流增益或软开关判据。'+(secondary?'X₂ = ωL₂′ − 1/(ωC₂′)。L₂′ = 0 表示本图的四元件 CLLC，加入独立二次串联电感后为 CLLLC。':'本图 X₂ = 0，励磁支路与交流等效负载并联。'),
  layout:'先从阻抗测试提取串联漏感和励磁电感，防止漏感重复计入。对照轻载与重载的响应峰值，再核对磁件伏秒和谐振电容电流。',
  compute({l,c,lm,r,l2=0,c2=0}){
   const f0=1/(2*pi*Math.sqrt(l*1e-6*c*1e-9))/1000
   const sample=t=>{
    const w=2*pi*(t+.25*f0)*1e3
    const x=w*l*1e-6-1/(w*c*1e-9),xm=w*lm*1e-6,x2=c2?w*l2*1e-6-1/(w*c2*1e-9):0
    const k=1+x/xm,a=k*r,b=k*x2+x
    return [r/Math.hypot(a,b),-Math.atan2(b,a)*180/pi]
   }
   return {duration:1.5*f0,axis:'kHz',offset:.25*f0,edges:[.5],names:['基波增益 V/V','输出相位 °'],sample,state:t=>t<.75*f0?'低于一次串联谐振点':'达到或高于一次串联谐振点',metrics:[['一次串联谐振',f0,'kHz'],['该频点增益',sample(.75*f0)[0],'V/V'],['励磁与谐振电感比',lm/l,'']]}
  }
 }
}
labs.llc=coupled(false)
labs.cllc=coupled(true)
