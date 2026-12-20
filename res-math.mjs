// Field order: name, unit, default, lower bound, upper bound. The first field is swept.
const R=['阻值','Ω',1000,1e-6,1e10],V=['端电压','V',5,0,1e5],P=['允许功率','W',0.25,1e-6,1e5]
const temp=['温度','°C',25,-55,155],power=['耗散功率','W',1,0,1e5]
const pot=(multi)=>({
 label:multi?'多圈调节':'滑臂分压',
 fields:[['行程','%',50,0,100],['输入','V',5,0,500],['总阻值','kΩ',10,0.001,1e6],['负载 W–B','kΩ',100,0.001,1e7],...(multi?[['有效圈数','圈',20,1,100]]:[])],
 range:()=>[0,100],formula:'x = 行程 / 100，Rb = xR ∥ RL，Vout = Vin·Rb / [(1−x)R + Rb]',
 note:'线性轨道，B 端为零电位。忽略接触电阻、端点残阻和回差，滑臂限流与局部功率需另查。',
 calc(p,v,r,l,n){let x=p/100,b=x*r*l/(x*r+l),y=v*b/((1-x)*r+b)
 return [['带载输出',y,'V'],['空载输出',x*v,'V'],['滑臂电流',y/l,'mA'],multi?['已调圈数',n*x,'圈']:['负载偏差',y-x*v,'V']]}
})
export const models={
 dc:{label:'持续负载',fields:[R,V,P,['工作电压上限','V',200,0.001,1e6]],formula:'U限 = min(√(P允许·R), Umax)，P = U² / R',
 note:'按工作温度和安装条件输入已降额功率。输入实际阻值，容差两端另算。未校验绝缘、过载和脉冲。',
 calc:(r,v,p,u)=>[['限值电压',Math.min(Math.sqrt(p*r),u),'V'],['实际耗散',v*v/r,'W'],['功率利用',100*v*v/r/p,'%'],['端压利用',100*v/u,'%']],
 warn:out=>out[2][1]>100||out[3][1]>100?'超出输入的连续功率或电压限值':''},
 derate:{label:'温度降额',fields:[['环境温度','°C',70,-55,155],['实际耗散','W',0.1,0,100]],range:()=>[-55,155],knots:[70],
 formula:'P允许 = 0.25 W × k，70 °C 及以下 k = 1，以上 k = (155−Ta)/85',
 note:'仅对应 Vishay D/CRCW1206 e3，20035 第 1、6 页降额线分段读图。需满足原厂规定的安装与膜温条件，并单独核对端压、脉冲和稳定性。',
 calc:(t,p)=>{let k=Math.min(1,(155-t)/85);return [['允许耗散',k*250,'mW'],['剩余功率',k*250-p*1000,'mW'],['额定比例',100*k,'%']]},
 warn:a=>a[1][1]<-1e-9?'超出曲线允许耗散':''},
 pulse:{label:'矩形脉冲',fields:[['脉宽','μs',100,.001,1e9],['峰值电压','V',20,0,1e6],R,['重复频率','Hz',0,0,1e9]],
 formula:'Ppk = U² / R，E = Ppk·tp，Pavg = E·f，D = tp·f',
 note:'频率填 0 表示单次，关断时电流为零。按实际脉宽、波形、重启间隔分别查单次或重复脉冲曲线和峰值电压。等能量不能证明等效耐受。',
 range:([t,v,r,f])=>[0,Math.min(t*2,1e9,f?1e6/f:Infinity)],
 error:([t,v,r,f])=>t*f>1e6+1e-9?'脉宽超过一个周期，请降低频率或缩短脉宽。':'',
 calc:(t,v,r,f)=>[['单次能量',v*v/r*t/1000,'mJ'],['峰值功率',v*v/r,'W'],...(f?[['平均功率',v*v/r*t*f/1e6,'W'],['占空比',t*f/1e4,'%']]:[['脉冲次数',1,'次']])]},
 heat:{label:'热路径',fields:[power,['参考温度','°C',25,-70,400],['芯至参考点热阻','K/W',15,0.001,1e4]],
 formula:'ΔT = P·θ，T芯 ≈ T参考 + ΔT',note:'稳态单热路近似。参考温度与热阻终点须一致。壳温不能直接当芯温，脉冲需使用瞬态热数据。',
 calc:(p,t,k)=>[['估计芯温',t+p*k,'°C'],['温升',p*k,'K']]},
 drift:{label:'温漂与容差',fields:[temp,R,['有符号 TCR','ppm/K',50,-5000,5000],['初始容差','%',1,0,50]],
 range:()=>[-55,155],formula:'RT = R25·[1 + α·(T−25)·10⁻⁶]，上下界 = RT·(1 ± 容差)',
 note:'仅作线性温漂演示。若手册只列 ±TCR 界限，应分别检查正负方向和有效温区。结果不含老化及自热。',
 calc:(t,r,a,d)=>{let y=r*(1+a*(t-25)*1e-6);return [['中心阻值',y,'Ω'],['容差下界',y*(1-d/100),'Ω'],['容差上界',y*(1+d/100),'Ω'],['相对变化',a*(t-25),'ppm']]}},
 noise:{label:'热噪声',fields:[['噪声带宽','kHz',10,.001,1e6],R,temp],
 formula:'en = √(4kBTR)，Vrms = en·√B',
 note:'开路热噪声，温度用 K。带宽用等效噪声带宽，未含直流偏置过剩噪声、放大器噪声及寄生滤波。',
 calc:(b,r,t)=>{let n=Math.sqrt(4*1.380649e-23*(273.15+t)*r);return [['噪声有效值',n*Math.sqrt(b*1e3)*1e6,'μV'],['电压噪声密度',n*1e9,'nV/√Hz']]}},
 ind:{label:'寄生电感',fields:[['频率','kHz',100,0,1e6],['直流阻值','Ω',1,1e-7,1e8],['寄生电感','nH',100,0,1e7]],
 formula:'XL = 2πfL，|Z| = √(R² + XL²)',note:'串联 RL 近似，只适用于分布电容和交流电阻变化可忽略的频段。接近自谐振时需用实测阻抗。',
 calc:(f,r,l)=>{let z=2*Math.PI*f*l*1e-6;return [['阻抗幅值',Math.hypot(r,z),'Ω'],['感抗',z,'Ω'],['相位',Math.atan2(z,r)*180/Math.PI,'°']]}},
 sense:{label:'四端取样',fields:[['直流电流','A',10,0,1e5],['分流阻值','mΩ',1,1e-4,1e4],['额外共用铜阻','μΩ',50,0,1e6],['回路寄生电感','nH',1,0,1e5],['边沿斜率','A/μs',10,-1e6,1e6]],
 formula:'V四线 = IR，V两线 = I(R + R铜)，P = I²R，V瞬态 = L·di/dt',
 note:'四端理想取样。瞬态项是独立的边沿估算，符号随斜率变化。功耗按直流，交流时另用全周期有效值。',
 calc:(i,r,c,l,k)=>[['四线读数',i*r,'mV'],['两线读数',i*(r+c/1000),'mV'],['阻体耗散',i*i*r/1000,'W'],['边沿附加电压',l*k,'mV']]},
 ratio:{label:'比值跟踪',fields:[temp,['上臂','kΩ',10,.001,1e6],['下臂','kΩ',10,.001,1e6],['比值温漂','ppm/K',5,-1000,1000],['输入','V',5,0,1e5]],range:()=>[-55,155],
 formula:'k = (R上/R下)₂₅ · [1 + α比·(T−25)·10⁻⁶]，Vout = Vin/(1+k)',
 note:'选两个单元外接成空载分压，假定两者同温。跟踪温漂描述比值变化，初始配对误差与温度梯度另计。',
 calc:(t,a,b,k,v)=>{let x=a/b*(1+k*(t-25)*1e-6),y=v/(1+x);return [['输出电压',y,'V'],['偏移量',(y-v/(1+a/b))*1e6,'μV'],['上 / 下臂',x,'倍']]}},
 pot:pot(false),trim:pot(true),
 ptc:{label:'转变区',fields:[['芯体温度','°C',80,20,140],['转变起点','°C',80,40,120],['低阻平台','Ω',10,.01,1e5],['每十倍温差','K',12,6,60]],range:()=>[20,140],
 formula:'教学函数 R = R低·10^clamp[(T−T起)/ΔT, 0, 3]',
 note:'仅演示阻值在转变区快速上升。倍率上限人为设为 10³，不对应具体材料曲线，不预测动作时间或保持电流。',
 calc:(t,k,r,b)=>{let q=Math.min(3,Math.max(0,(t-k)/b));return [['相对低阻 · log₁₀',q,'dec'],['示意阻值',r*10**q,'Ω'],['阻值倍率',10**q,'倍']]}},
 ntc:{label:'启动瞬间',fields:[['初始芯温','°C',25,-20,120],['R25','Ω',5,.01,1e4],['假定 B 值','K',3200,100,8000],['初始压差','V',12,0,1e5],['其他串阻','Ω',1,0,1e5]],range:()=>[-20,120],
 formula:'R(T) ≈ R25·exp[B(1/T−1/298.15)]，I₀ ≈ ΔU/(R(T)+Rs)',
 note:'温度换算为 K。只估计起始电流，B 值为假设。实际限流 NTC 应查原厂阻温及冷却数据，不能据此判断允许能量和稳态电流。',
 calc:(t,r,b,v,s)=>{let y=r*Math.exp(b*(1/(t+273.15)-1/298.15));return [['起始电流',v/(y+s),'A'],['初始阻值',y,'Ω'],['相对冷阻',y/r,'倍']]}}
}
export function solve(m,x,domain){
 if(x.length!==m.fields.length||x.some((v,i)=>!Number.isFinite(v)||v<m.fields[i][3]||v>m.fields[i][4]))return {error:'请按各输入框的取值范围填写数字。'}
 const error=m.error?.(x)
 if(error)return {error}
 const out=m.calc(...x)
 const [lo,hi]=domain??(m.range?m.range(x):[m.fields[0][3],Math.min(m.fields[0][4],Math.max(x[0]*2,1))])
 const xs=[...new Set(Array.from({length:81},(_,i)=>lo+(hi-lo)*i/80).concat(x[0],m.knots||[]))].sort((a,b)=>a-b)
 return {out,lo,hi,points:xs.map(v=>[v,m.calc(v,...x.slice(1))[0][1]]),warning:m.warn?.(out)}
}
