// Source-checked MOSFET definitions and model evidence. Values are not inferred from family names.
// Facts transcribed from linked published manufacturer PDFs; no embedded third-party artwork.
const refs={
 physics:'https://www.infineon.com/technology/mosfets',
 loss:'https://www.infineon.com/assets/row/public/documents/24/42/infineon-mosfet-optimos-device-selection-for-synchronous-rectification-applicationnotes-en.pdf',
 driver:'https://www.ti.com/lit/eb/slyy169/slyy169.pdf',
 voltage:'https://www.infineon.com/product-information/mosfet-voltage-ratings-how-to-read-and-apply-breakdown-voltage-specs',
 shield:'https://www.onsemi.com/download/application-notes/pdf/an-4158.pdf',
 sj:'https://www.infineon.com/assets/row/public/documents/24/42/infineon-application-note-600v-coolmos-c7-applicationnotes-en.pdf'
};
export const engineeringReferences=refs;
const def=(symbol,label,english,unit,meaning,test,method,temperature,bias,design,pitfalls,sourceURL=refs.physics)=>({symbol,label,english,unit,meaning,test,method,temperature,bias,design,pitfalls,sourceURL});
export const parameterDefinitions=[
 def('VDS','漏源耐压','Drain–source breakdown voltage','V','截止时 PN 结及漂移区承受反向电压的能力。','VGS=0、指定漏电流，须核对最低温。','读取 V(BR)DSS 最小保证值。Vpk=Vbus,max+过冲。','硅击穿电压通常随温度升高；最低温可能更低。','雪崩电压与电流、脉冲条件有关。','额定耐压需留寄生过冲、温度、浪涌裕量。','不能用热态更高的典型耐压代替额定耐压。',refs.voltage),
 def('ID','连续漏极电流','Continuous drain current','A','规定热边界下可连续通流的上限。','指定 Tc 或 Ta、VGS，区分芯片和封装限制。','读取额定条件；用热模型、封装限流与 SOA 复核。','高温允许电流通常下降。','器件结温、导通电阻、封装端子共同限制。','根据实际 RMS、电流峰值、连接方式筛选。','数据手册 Tc=25°C 电流不是常温板可直接使用的电流。'),
 def('IDM','脉冲漏极电流','Pulsed drain current','A','给定脉宽及热约束下的脉冲上限。','指定壳温；核查 SOA 和脉宽、重复占空比。','结合脉冲能量、SOA 与 ZθJC。','初始结温升高压缩裕量。','受电压、脉宽、重复频率限制。','短时过流、浪涌及短路核对。','不可将 IDM 作为连续或单独短路耐受值。'),
 def('VGS','栅源绝对电压','Gate–source voltage rating','V','栅氧允许的电压范围。','静态及瞬态分别核对，正负极性由型号定义。','比较驱动峰值与两端限值。','温度和老化影响栅氧可靠性。','寄生 L·di/dt、米勒耦合会抬升/拉低实际 VGS。','驱动幅值和钳位设计。','绝对最大值不是推荐驱动值。'),
 def('VGS(th)','栅源阈值电压','Gate threshold voltage','V','沟道在指定微小电流下开始出现，不代表充分导通。','VDS=VGS、指定微小 ID。','读 min/typ/max，按测试条件比较。','硅增强型典型阈值随温度升高降低。','阈值测量电流、体偏置和工艺有影响。','误导通、驱动幅值及过零分析。','不能以阈值作为低 RDS(on) 的驱动电压。',refs.voltage),
 def('RDS(on)','漏源导通电阻','Drain–source on-state resistance','mΩ','充分导通的沟道、漂移区、接触/封装等综合阻抗。','指定 VGS、ID、Tj，常用低占空比脉冲。','R=VDS/ID；P=Irms²·R(T,VGS)。','充分增强时通常正温度系数，低过驱条件需单独核对。','VGS 低、接触电阻、较大电流时会变化。','导通损耗、并联和热迭代。','最大值只适用于原测试条件；全周期 RMS 不再乘占空比。',refs.loss),
 def('gfs','正向跨导','Forward transconductance','S','固定 VDS 对 VGS 的小信号漏电流变化率。','指定 ID、VDS、Tj。','gfs=∂ID/∂VGS，读取线性化工作点。','迁移率及阈值随温度变化。','电流和栅压改变局部斜率。','米勒平台估计、线性模式和动态均流。','不应将单一 gfs 外推至整个工作区。'),
 def('IGSS','栅极漏电流','Gate–source leakage current','nA','栅氧/界面等产生的直流漏电。','规定 VGS 正负值和 VDS，指定结温。','读绝对最大漏电；驱动输出不能用其替代 Qg。','漏电及栅氧缺陷敏感于温度和老化。','随栅偏置、异常尖峰、损伤而变。','关断保持、栅氧失效和静态驱动电流。','IGSS 很小不意味着开关驱动电流小。'),
 def('IDSS','零栅压漏电流','Zero-gate drain leakage','µA','增强型截止时漏源残余电流。','VGS=0，规定 VDS 和温度；耗尽型不能套用。','读最大漏电，P≈VDS·IDSS。','高温漏电通常增长明显。','强电场及缺陷影响漏电。','高温待机与漏电筛选。','耗尽型 IDSS 常指 VGS=0 的饱和通道电流，不等同漏电。'),
 def('Ciss','输入电容','Input capacitance','pF','小信号 Cgs+Cgd，影响栅压变化。','VGS=0、指定 VDS/频率；读曲线。','交流小信号测量，不能当固定电容替代 Qg。','受温度、偏置影响。','Cgd 的电压依赖使输入电容变化。','驱动与高频寄生分析。','不能按 Ciss×VGS 代替全栅电荷。',refs.driver),
 def('Coss','输出电容','Output capacitance','pF','小信号 Cds+Cgd，随阻断电压显著变化。','零栅压、指定漏源电压和交流频率。','Coss=dQoss/dVDS；能量为 ∫V·C(V)dV。','温度影响器件内部结及动态损耗。','低 VDS 时尤其非线性；超结会急变。','谐振、换流、ZVS 及硬开通。','不能以单点 Coss×V 代 Qoss 或 ½CossV² 代 Eoss。',refs.loss),
 def('Crss','反向传输电容','Reverse transfer capacitance','pF','漏栅耦合 Cgd。','规定 VDS、VGS=0、测试频率。','小信号电容曲线；大信号由 Qgd 表征。','工艺、温度共同影响。','VDS 越低往往越大；屏蔽栅可削弱。','Miller 耦合、dv/dt 误导通。','Crss 并不直接等于某个完整开关循环的电荷。',refs.driver),
 def('Co(er)','能量等效输出电容','Energy-related effective output capacitance','pF','在明确电压区间内产生等效储能的常数电容。','指定从 0 V 到 V 的区间。','Co(er)=2Eoss(V)/V²。','温度影响输出电容，必须注明工况。','与电压区间相关。','硬开通储能估算。','不能直接用于充放电时间。',refs.loss),
 def('Co(tr)','时间等效输出电容','Time-related effective output capacitance','pF','恒流下产生同等电压变化时间的等效电容。','指定起止 VDS 和恒流条件。','Co(tr)=Qoss(V)/V；Δt=Q/I。','需核对温度和动态恢复。','随目标电压区间而改变。','ZVS 时间和电荷预算。','与能量等效电容通常不相等。',refs.loss),
 def('Qg','总栅电荷','Total gate charge','nC','从规定关断栅压升到指定导通栅压所需的电荷。','规定 VDD、ID、VGS 终点。','Qg=∫Igdt；0V驱动 P≈Qg·Vdrive·fs。','温度通过跨导、平台和寄生影响。','负载、漏压、驱动幅值改变电荷。','驱动电源功耗预算。','同次开、关循环不能把 Qg 乘 2；负压驱动需完整跨幅 Qg。',refs.driver),
 def('Qgs','栅源电荷','Gate–source charge','nC','建立沟道、到达米勒阶段相关的电荷。','指定 ID 和 VDD，定义见各厂栅电荷图。','读图/表，不同厂定义须核对。','阈值与载流子迁移率变化。','平台之前的电荷随电流变化。','开通延迟和电流上升估算。','Qgs 不是固定 Cgs×VGS 的普适值。',refs.driver),
 def('Qgd','栅漏米勒电荷','Gate–drain charge','nC','漏源电压转换阶段相关栅电荷。','规定漏压、漏电流、栅驱动终点。','tMiller≈Qgd/Ig(plateau)。','平台及器件电容随温度变化。','换流电压区间影响 Qgd。','驱动电阻、开关电压变化率。','平台电荷不等于总 Qg。',refs.driver),
 def('Qoss','输出电荷','Output charge','nC','从规定初始电压充到指定电压的漏源电荷。','VGS=0，明确 VDS 起止。','Qoss=∫Coss(V)dV。','温差及历史效应需校核。','随 VDS 非线性变化。','半桥 ZVS 需要同时换流上下管电荷。','不能用 Coss 单点乘 V；电荷条件不同不能直接比较。',refs.loss),
 def('Eoss','输出电容储能','Output capacitance stored energy','µJ','电容充到指定漏压时储存的静电能量。','零栅压，规定漏压起止。','Eoss=∫ V Coss(V)dV。','耗散成分随器件和温度变化。','与电压区间强相关。','硬开通损耗预算；软开关时能量去向依拓扑。','储能不等于每次必然耗散；Eon已含时勿追加。',refs.loss),
 def('VSD','体二极管正向压降','Source–drain diode forward voltage','V','反向电流经寄生 PN 结时的压降。','VGS=0，规定 IF、Tj；反向沟道另算。','P≈VSD·|I|·t·fs；由 I-V 图获取。','低电流下通常负温度系数，高电流串联电阻可改变趋势。','电流越大正向压降不一定线性。','死区体二极管损耗。','有栅驱动反向导通时可能由沟道分流。',refs.loss),
 def('Qrr','反向恢复电荷','Reverse recovery charge','nC','已正向导通的 PN 结被反偏时抽取的电荷。','规定 IF、VR、di/dt、Tj、测量窗口。','Qrr=∫|Ireverse|dt（定义按原厂）。','高温往往储存电荷增多，具体结构另核。','正向电流、换向速度和电压变化显著。','开通额外电流、损耗、EMI。','不能在已含恢复的 Eon 上重复叠加；V×Qrr 仅估算能量预算。',refs.loss),
 def('trr','反向恢复时间','Reverse recovery time','ns','反向恢复事件的约定持续时间。','规定 VR、IF、di/dt 及恢复终点判据。','从恢复电流曲线读取。','温度和注入载流子影响。','随 di/dt、回路条件变化。','换流时序及器件互选。','trr 相同也可能有不同 Qrr 和软硬恢复。'),
 def('Irrm','反向恢复峰值电流','Peak reverse recovery current','A','恢复过程中反向电流的峰值。','指定 IF、VR、温度、di/dt。','读取恢复电流波形峰值；不默认三角形。','温度影响存储电荷。','di/dt 与回路寄生改变峰值。','开关峰值应力及 EMI。','不可由 trr 单独推算 Irrm。'),
 def('td(on)','开通延迟','Turn-on delay time','ns','驱动变化到规定开通过渡点的时差。','指定驱动幅值、Rg、负载及百分比判据。','从测试 VGS/VDS/ID 波形读取，厂商定义可不同。','阈值、跨导随温度影响。','不同 Rg、驱动阻抗及负载改变。','时序和死区。','不把整个延迟当作 VI 重叠时间。',refs.driver),
 def('tr','上升时间','Rise time','ns','规定电流上升或电压下降区间的持续时间。','看测试电路与 10%–90% 等判据。','用实际 VDS/ID 波形；分段估算重叠能量。','温度改变栅平台、跨导及损耗。','驱动、负载和寄生共同影响。','开通损耗、EMI 和驱动。','名称不能说明测试的是电压还是电流。',refs.driver),
 def('td(off)','关断延迟','Turn-off delay time','ns','关断驱动指令至指定切换点的时差。','规定驱动、Rg、负载和波形阈值。','由原厂指定百分比点计算。','栅阈、迁移率和驱动变化。','外部电阻和漏电压改变。','同步互锁与死区。','不能将延迟时间全部当作损耗时间。',refs.driver),
 def('tf','下降时间','Fall time','ns','指定电流下降或电压上升的过渡区间。','核实波形定义及测试回路。','从过渡波形读取，结合另一变量积分。','受阈值和迁移率变化影响。','受 Rg、负载和 L·di/dt 影响。','关断损耗及过冲。','tf 不能代替实际半桥双脉冲波形。',refs.driver),
 def('Eon','开通能量','Turn-on switching energy','µJ','指定测试回路中开通事件的瞬时功率积分。','规定母线、电流、温度、Rg、对管及积分窗。','Eon=∫event VDS·ID dt。','通常受恢复电荷与 RDS(on) 温漂影响。','电压、电流和驱动条件显著影响。','开通损耗 P=Eon×事件数每秒。','避免与 Eoss、Qrr 已计损重复相加。',refs.loss),
 def('Eoff','关断能量','Turn-off switching energy','µJ','规定关断事件功率积分。','注明电压、电流、温度、Rg、积分界限。','Eoff=∫event VDS·ID dt。','跨导、栅平台温度相关。','寄生电感及 dv/dt 改变损耗。','关断热预算。','需判断电容储能是损耗还是转移能量。',refs.loss),
 def('SOA','安全工作区','Safe operating area','V / A','在给定热边界及脉宽下的电压电流联合限制，可能有热失稳。','指定 Tc、脉宽、单脉冲/重复、VGS。','沿原厂 SOA 曲线核对，不以额定 V×I 相乘代替。','高结温裕度减小。','RDS、芯片局部温升、最大电流、击穿分别约束。','线性模式、启动、浪涌及脉冲。','不允许用教学 SOA 曲线作器件选型。',refs.voltage),
 def('EAS','单脉冲雪崩能量','Single-pulse avalanche energy','mJ','特定无钳位感性开关条件允许的单次雪崩能量。','初始 Tj、L、IAS、VDD、Rg 等。','储能 L·I²/2；雪崩端口积分也含电源持续供能。','高初温允许量下降。','电流、过程及能量分布影响。','异常尖峰及保护验证。','单脉冲指标不能作为周期雪崩额定。',refs.voltage),
 def('RθJC','结到壳热阻','Junction-to-case thermal resistance','K/W','稳态结温到指定壳温参考点的热阻。','指定壳参考点、均匀发热等测试条件。','ΔT=Pchip·RθJC。','材料热导率可变化。','边界散热、热源位置和多芯片影响。','从测量壳温估算结温。','不把结壳热阻与结环境热阻串联。'),
 def('RθJA','结到环境热阻','Junction-to-ambient thermal resistance','K/W','规定自然/强制散热及 PCB 条件下完整热路径。','必须复核板面积、铜层、风速、姿态。','Tj=Ta+Pchip·RθJA。','温差与对流环境影响。','不同 PCB/散热器不通用。','整板热估算。','RθJA 不等于器件封装固有值。'),
 def('ZθJC','瞬态结壳热阻抗','Transient thermal impedance','K/W','脉冲时长/占空比相关的温升与功耗比。','指定 Tc、单次/重复脉冲、占空比。','读 Zθ(t,D)；矩形功率 P·Zθ，任意波形需卷积。','温度影响热参数。','重复周期、脉宽、热耦合改变。','脉冲过载、启动、热循环。','禁止用单脉冲曲线代替重复或假定已达稳态。'),
 def('Tj','结温范围','Junction temperature range','°C','芯片结温的工作范围和上限，区别储存温度。','根据原厂最大功耗和适用温度条件读取。','稳态 T=参考温度+Pchip·热阻；瞬态按 Zθ。','影响几乎所有电气与热参数。','由实际损耗、散热及环境决定。','三温与热降额。','绝对最大结温不能当作寿命目标。'),
 def('Rg','内部栅电阻','Internal gate resistance','Ω','片上分布式栅电阻，属于驱动串联阻抗的一部分。','规定交流频率及测试端状态。','Rtotal=Rdriver+Rg,ext+Rg,int。','金属/多晶硅电阻有温漂。','频率、多个并联芯片影响。','米勒栅阻估算和振铃。','不是原厂测试使用的外部 Rg。',refs.driver),
 def('Vplateau','米勒平台电压','Gate plateau voltage','V','特定换流条件下漏压变化时的栅压近似。','指定 VDD、ID 及栅电荷条件。','读原厂曲线或记录；用 Vth+I/gfs 只做局部估算。','Vth 与 gfs 共同影响。','电流、VDS 与驱动寄生改变平台。','栅阻及驱动裕量。','不是 VGS(th)，不可按固定常用值代替。',refs.driver)
];
const definitions = Object.fromEntries(parameterDefinitions.map(d=>[d.symbol,d]));
const doc=(sourceURL,revision)=>({sourceURL,revision});
const ir=doc('https://www.vishay.com/docs/91021/irf540.pdf','S21-0819 Rev.C · 2021-08-02');
const ipt=doc('https://www.infineon.com/assets/row/public/documents/24/49/infineon-ipt015n10n5-datasheet-en.pdf','Rev.2.4 · 2023-05-04');
const fdp=doc('https://www.onsemi.com/download/data-sheet/pdf/fdp2d3n10c-d.pdf','Rev.4 · 2025-03');
const sj=doc('https://www.infineon.com/assets/row/public/documents/24/49/infineon-ipw65r041cfd7-datasheet-en.pdf','Rev.2.1 · 2020-08-12');
const irn=doc('https://www.infineon.com/assets/row/public/documents/24/49/infineon-irf540n-datasheet-en.pdf','Rev.2.1 · 2026-07-24');
const R=(symbol,page,min,typ,max,testConditions,temperature='Tj=25°C',note='')=>({symbol,page,min,typ,max,unit:definitions[symbol].unit,temperature,testConditions,note});
const rr=(s,p,t,max)=>R(s,p,null,null,max,t);
const typ=(s,p,t,v)=>R(s,p,null,v,null,t);
const mi=(s,p,t,v)=>R(s,p,v,null,null,t);
const cond=(s,p,I,vg,a,b)=>R(s,p,null,a,b,'VGS='+vg+' V，ID='+I+' A');
const q=(s,p,test,a,b)=>R(s,p,null,a,b,test);
const ratings=(p,vmin,vmax,im,tm,imax=null,gateSpecified=true)=>[
 R('VGS',p,-20,null,20,'绝对极限；静态','未单列结温'),
 R('ID',p,null,null,vmax,(gateSpecified?'VGS=10 V，':'此行未单列VGS，')+'Tc=25°C','Tc=25°C',imax?'仅计算芯片热上限；封装电流上限 '+imax+' A，实际还受应用板和散热限制':''),
 R('ID',p,null,null,vmin,(gateSpecified?'VGS=10 V，':'此行未单列VGS，')+'Tc=100°C','Tc=100°C',imax?'仅计算芯片热上限；封装电流上限 '+imax+' A，实际还受应用板和散热限制':''),
 R('IDM',p,null,null,im,'受脉宽、SOA和最高结温约束','Tc=25°C'),
 R('Tj',p,-55,null,tm,'工作结温范围','额定范围')
];
const cap=(p,v,f,Ci,Co,Cr,Mi=null,Mo=null,Mr=null)=>{
 const t='VGS=0 V，VDS='+v+' V，f='+f;
 return [q('Ciss',p,t,Ci,Mi),q('Coss',p,t,Co,Mo),...(Cr===null?[]:[q('Crss',p,t,Cr,Mr)])];
};
const times=(p,t,a,b,c,d,ma=null,mb=null,mc=null,md=null)=>[['td(on)',a,ma],['tr',b,mb],['td(off)',c,mc],['tf',d,md]].map(([s,x,m])=>q(s,p,t,x,m));
const charges=(p,t,g,gs,gd,mg=null,mgs=null,mgd=null)=>[q('Qg',p,t,g,mg),q('Qgs',p,t,gs,mgs),q('Qgd',p,t,gd,mgd)];
const records=(d,rows)=>{
 const map={};for(const r of rows){ const {symbol,...fields}=r;
  if(d===ipt&&['Rg','Ciss','Coss','Crss','Qg','Qgd','Qoss','trr','Qrr'].includes(symbol)){
   fields.note=[fields.note,'原厂表下注1：设计定义，非逐颗生产测试'].filter(Boolean).join('；');
  }
  if(['RθJC','RθJA'].includes(symbol))fields.temperature='热阻特性表；未单列结温';
  (map[symbol]??=[]).push({...fields,...d,value:r.typ??r.max??r.min,dataType:'A',verificationStatus:'已核对原厂表格'}); }return map;
};
const model=(id,pageId,manufacturer,pack,ds,structureEvidence,rows,curveRefs,additional=[])=>({id,label:id+' · '+manufacturer,manufacturer,package:pack,pageId,structureEvidence,parameters:records(ds,rows),sourceURL:ds.sourceURL,revision:ds.revision,curveRefs,sources:[{title:id+' 原厂规格书',url:ds.sourceURL,revision:ds.revision},...additional]});
export const deviceModels={
 IRF540:model('IRF540','M01','Vishay Siliconix','TO-220AB',ir,'规格书已核对型号参数；该版本未披露元胞剖面，不以系列名称证明平面栅结构。作为本页传统 Si MOSFET 数值例子，与结构教学图不绑定。',[
 ...ratings(1,20,28,110,175),mi('VDS',2,'VGS=0 V，ID=250 µA',100),R('VGS(th)',2,2,null,4,'VDS=VGS，ID=250 µA'),
 rr('IGSS',2,'VGS=±20 V，绝对泄漏',100),rr('IDSS',2,'VDS=100 V，VGS=0 V',25),R('IDSS',2,null,null,250,'VDS=80 V，VGS=0 V','Tj=150°C'),
 cond('RDS(on)',2,17,10,null,77),mi('gfs',2,'VDS=50 V，ID=17 A',8.7),...cap(2,25,'1 MHz',1700,560,120),
 ...charges(2,'VGS 0→10 V，ID=17 A，VDS=80 V',null,null,null,72,11,32),
 ...times(2,'VDD=50 V，ID=17 A，外部 Rg=9.1 Ω，RD=2.9 Ω',11,44,53,43),R('Rg',2,.5,null,3.6,'f=1 MHz，漏极开路'),
 rr('VSD',2,'IS=28 A，VGS=0 V',2.5),q('trr',2,'IF=17 A，di/dt=100 A/µs，VGS=0',180,360),q('Qrr',2,'IF=17 A，di/dt=100 A/µs',1300,2800),
 R('EAS',1,null,null,230,'VDD=25 V，L=440 µH，外部 Rg=25 Ω，IAS=28 A','初始 Tj=25°C'),rr('RθJC',2,'结到漏极壳体',1),rr('RθJA',2,'规格书自由环境条件，板/散热边界另核',62)
 ],{output:[3,'图1/2'],transfer:[3,'图3'],rTemp:[3,'图4'],cap:[3,'图5'],gateQ:[3,'图6'],third:[4,'图7'],soa:[4,'图8'],thermal:[5,'图11']}),
 IRF540N:model('IRF540N','M01','Infineon','TO-220',irn,'原厂对应型号页面明确说明平面元胞；此为 IRF540NPbF，不与 Vishay IRF540 混用。',[
 ...ratings(1,23,33,110,175),mi('VDS',2,'VGS=0 V，ID=250 µA',100),R('VGS(th)',2,2,null,4,'VDS=VGS，ID=250 µA'),cond('RDS(on)',2,16,10,null,44),
 mi('gfs',2,'VDS=50 V，ID=16 A',21),rr('IDSS',2,'VDS=100 V，VGS=0 V',25),R('IDSS',2,null,null,250,'VDS=80 V，VGS=0 V','Tj=150°C'),rr('IGSS',2,'VGS=±20 V，绝对泄漏',100),
 ...charges(2,'VGS 0→10 V，VDS=80 V，ID=16 A',null,null,null,71,14,21),...cap(2,25,'1 MHz',1960,250,40),
 ...times(2,'VDD=50 V，VGS=10 V，ID=16 A，Rg=5.1 Ω',11,35,39,35),rr('VSD',2,'VGS=0 V，IS=16 A',1.2),
 q('trr',2,'IF=16 A，di/dt=100 A/µs',115,170),q('Qrr',2,'IF=16 A，di/dt=100 A/µs',505,760),
 R('EAS',2,null,null,185,'IAS=16 A，L=1.5 mH，VGS=10 V，Rg=25 Ω；仅使用限制在 Tj≤175°C 的值，不采用典型破坏能量','初始 Tj=25°C'),
 rr('RθJC',1,'结到壳体',1.15),rr('RθJA',1,'原厂环境热边界另核',62)
 ],{output:[3,'图1/2'],transfer:[3,'图3'],rTemp:[3,'图4'],cap:[4,'图5'],gateQ:[4,'图6'],third:[4,'图7'],soa:[4,'图8'],thermal:[5,'图11']},[{title:'对应型号原厂平面元胞说明',url:'https://www.infineon.com/part/IRF540N'}]),
 IPT015N10N5:model('IPT015N10N5','M02','Infineon','PG-HSOF-8 (TOLL)',ipt,'原厂 OptiMOS 技术文档说明为沟槽技术；具体单颗元胞屏蔽结构未在此份规格书披露，不据系列商标作屏蔽栅认定。',[
 ...ratings(3,250,353,1412,175),R('ID',3,null,null,35,'VGS=10 V，RθJA=40 K/W，40×40×1.5 mm FR4，6 cm² 铜层','Ta=25°C'),
 mi('VDS',4,'VGS=0 V，ID=1 mA',100),R('VGS(th)',4,2.2,3,3.8,'VDS=VGS，ID=280 µA'),
 q('IDSS',4,'VDS=100 V，VGS=0 V',.1,5),R('IDSS',4,null,10,100,'VDS=100 V，VGS=0 V','Tj=125°C'),
 q('IGSS',4,'VGS=20 V，VDS=0 V',10,100),cond('RDS(on)',4,150,10,1.3,1.5),cond('RDS(on)',4,75,6,1.6,2),
 R('gfs',4,140,280,null,'ID=100 A，|VDS|>2|ID|RDS(on),max'),q('Rg',4,'原厂静态参数表，设计定义',1.4,2.1),
 ...cap(4,50,'1 MHz',12000,1800,80,16000,2300,140),
 ...times(4,'VDD=50 V，VGS=10 V，ID=100 A，Rg,ext=1.8 Ω',36,30,85,30),
 ...charges(4,'VDD=50 V，ID=100 A，VGS 0→10 V',169,53,34,211,null,51),typ('Vplateau',4,'VDD=50 V，ID=100 A，VGS 0→10 V',4.4),
 q('Qoss',4,'VDD=50 V，VGS=0 V；设计定义，非逐颗生产测试',213,284),
 q('VSD',5,'VGS=0 V，IF=100 A',.85,1.2),q('trr',5,'VR=50 V，IF=100 A，di/dt=100 A/µs；设计定义',103,206),q('Qrr',5,'VR=50 V，IF=100 A，di/dt=100 A/µs；设计定义',316,632),
 R('EAS',3,null,null,775,'ID=150 A，RGS=25 Ω；见图13','Ta=25°C'),
 q('RθJC',3,'结到壳',.2,.4),rr('RθJA',3,'最小PCB焊盘',62),rr('RθJA',3,'40×40×1.5 mm FR4，6 cm²散热铜皮、竖直静止空气',40)
 ],{output:[7,'图5'],transfer:[7,'图7'],rTemp:[8,'图9'],thTemp:[8,'图10'],cap:[8,'图11'],third:[8,'图12'],gateQ:[9,'图14'],soa:[6,'图3'],thermal:[6,'图4']},[{title:'OptiMOS 原厂沟槽技术架构',url:'https://www.infineon.com/product-information/optimos-infineons-power-mosfet-family-architecture-explained'}]),
 FDP2D3N10C:model('FDP2D3N10C','M03','onsemi','TO-220 (非 Fullpack)',fdp,'对应 datasheet 第1页明确标注屏蔽栅；原厂 AN-4158 PDF第6页图9示意源极相连的屏蔽电极位于栅电极之下，减弱漏栅耦合。示意不是此型号实物剖面图。',[
 ...ratings(2,157,222,888,175,120,false),mi('VDS',3,'ID=250 µA，VGS=0 V',100),R('VGS(th)',3,2,3,4,'VDS=VGS，ID=700 µA'),
 rr('IDSS',3,'VDS=80 V，VGS=0 V',1),R('IDSS',3,null,null,500,'VDS=80 V，VGS=0 V','Tj=150°C'),rr('IGSS',3,'VGS=±20 V，VDS=0 V，绝对泄漏',100),
 cond('RDS(on)',3,100,10,2.1,2.3),typ('gfs',3,'VDS=5 V，ID=100 A',222),
 ...cap(3,50,'1 MHz',7980,4490,40,11180,6290,75),R('Rg',3,.1,.8,1.8,'内栅电阻，动态特性表'),
 ...times(3,'VDD=50 V，ID=100 A，VGS=10 V，RGEN=6 Ω',42,35,74,32,67,56,118,57),
 ...charges(3,'VDD=50 V，ID=100 A，VGS 0→10 V',108,36,22,152),typ('Qoss',3,'VDD=50 V，VGS=0 V',297),
 q('VSD',3,'VGS=0 V，ISD=100 A',.9,1.3),q('trr',3,'VR=50 V，IF=100 A，VGS=0 V，di/dt=100 A/µs',107,172),q('Qrr',3,'VR=50 V，IF=100 A，VGS=0 V，di/dt=100 A/µs',191,306),
 q('trr',3,'VR=50 V，IF=100 A，VGS=0 V，di/dt=300 A/µs',97,155),q('Qrr',3,'VR=50 V，IF=100 A，VGS=0 V，di/dt=300 A/µs',492,788),
 R('EAS',2,null,null,1176,'L=3 mH，IAS=28 A，VDD=90 V，VGS=10 V；不是全数验收同工况','初始 Tj=25°C'),
 rr('RθJC',2,'对应 TO-220 FDP（勿采用 FDPF 全包壳值）',.7),rr('RθJA',2,'对应 TO-220 额定条件',62.5)
 ],{output:[4,'图1'],rTemp:[4,'图3'],rGate:[4,'图4'],transfer:[4,'图5'],third:[4,'图6'],gateQ:[5,'图7'],cap:[5,'图8'],soa:[5,'图11'],thermal:[6,'图15']},[{title:'AN-4158 屏蔽栅实际技术资料（PDF第6页图9）',url:refs.shield,revision:'Rev.1.0.0 · 2013-05-14'}]),
 IPW65R041CFD7:model('IPW65R041CFD7','M04','Infineon','PG-TO247-3',sj,'此型号规格书明确为650V 超结(SJ)。原厂 CoolMOS C7 技术资料对比平面与超结 P/N 柱结构，非此型号剖片。',[
 ...ratings(3,32,50,211,150,null,false),mi('VDS',5,'VGS=0 V，ID=1 mA，25°C耐压；不用最高温的700 V代替',650),
 R('VGS(th)',5,3.5,4,4.5,'VDS=VGS，ID=1.24 mA'),
 rr('IDSS',5,'VDS=650 V，VGS=0 V；最大值由统计上界定义',1),R('IDSS',5,null,19,38,'VDS=650 V，VGS=0 V；最大值由统计上界定义','Tj=125°C'),
 rr('IGSS',5,'VGS=20 V，VDS=0 V',100),cond('RDS(on)',5,24.8,10,34,41),R('RDS(on)',5,null,76,null,'VGS=10 V，ID=24.8 A','Tj=150°C'),
 typ('Rg',5,'f=1 MHz，漏极开路',3.8),...cap(5,400,'250 kHz',4975,75,null),
 typ('Co(er)',5,'VGS=0 V，VDS区间0→400 V',175),typ('Co(tr)',5,'恒电流，VGS=0 V，VDS区间0→400 V',1825),
 ...times(5,'VDD=400 V，ID=24.8 A，VGS=13 V，Rg=3.3 Ω',34,12,115,3),
 ...charges(5,'VDD=400 V，ID=24.8 A，VGS 0→10 V',102,28,31),typ('Vplateau',5,'VDD=400 V，ID=24.8 A，VGS 0→10 V',5.7),typ('Eoss',1,'VDS=400 V，首页性能参数',14),
 typ('VSD',6,'VGS=0 V，IF=24.8 A',1),q('trr',6,'VR=400 V，IF=24.8 A，di/dt=100 A/µs',177,265.5),q('Qrr',6,'VR=400 V，IF=24.8 A，di/dt=100 A/µs',1200,2400),typ('Irrm',6,'VR=400 V，IF=24.8 A，di/dt=100 A/µs',11.8),
 R('EAS',3,null,null,248,'ID=6.4 A，VDD=50 V；见表10','Tj=25°C'),rr('RθJC',4,'结到壳',.55),rr('RθJA',4,'有引脚封装、原厂参考条件',62)
 ],{output:[8,'图5/6'],rTemp:[8,'图8'],transfer:[9,'图9'],cap:[10,'图14'],third:[9,'图11'],gateQ:[9,'图10'],soa:[7,'SOA'],thermal:[7,'图4'],eoss:[10,'图15']},[{title:'原厂 CoolMOS 平面/SJ结构原理资料',url:refs.sj}])
};
export const modelOptions=id=>Object.values(deviceModels).filter(m=>m.pageId===id).map(m=>({id:m.id,label:m.label}));
export const getModel=id=>Object.hasOwn(deviceModels,id)?deviceModels[id]:null;
export const getParameter=(id,symbol)=>getModel(id)?.parameters[symbol]??[];
export const modelNames=Object.values(deviceModels).map(m=>({id:m.pageId,model:m.id,manufacturer:m.manufacturer,package:m.package,voltage:getParameter(m.id,'VDS')[0]?.value??null}));
export const sourceCoverage=Object.fromEntries(['M01','M02','M03','M04','M05','M06','M07'].map(id=>[id,{verifiedModels:modelOptions(id).map(m=>m.id),digitized:['M01','M02','M03','M04'].includes(id),teachingModes:12}]));
export const comparePresets=[
 {name:'平面栅 vs 沟槽栅',a:'平面栅',b:'沟槽栅',items:['横向表面沟道，再入纵向漂移区；JFET颈区','垂直沟道沿 trench 侧壁；元胞密度提高','同耐压、同芯片面积下沟槽可减小沟道/颈区阻抗；寄生电容及 SOA 不可只靠结构判优']},
 {name:'沟槽栅 vs 屏蔽栅',a:'普通沟槽栅',b:'屏蔽栅 SGT',items:['栅电极面对部分漂移区；漏栅耦合参与开关','源极屏蔽电极分担漂移区电场，降低漏栅耦合','屏蔽栅通常降低 Qgd/Crss 的结构路径；Qoss、Qrr 和动态 SOA 仍依具体工艺核对']},
 {name:'普通高压 vs 超结',a:'普通高压漂移区',b:'超结 MOSFET',items:['高压靠低掺杂厚漂移区，R漂移增加','P/N 电荷补偿柱允许更高 N 柱掺杂','SJ 往往减小 RDS(on)；Coss 急变、体二极管恢复和并联/线性模式需复核']},
 {name:'N 沟道 vs P 沟道',a:'N 沟道',b:'P 沟道',items:['电子沟道，增强型需要正 VGS','空穴沟道，增强型需要负 VGS；常用于高边','同电压/面积下电子迁移率通常更占优；端口极性及体二极管方向相反']},
 {name:'增强型 vs 耗尽型',a:'增强型',b:'耗尽型',items:['N 沟道 VGS=0 通常截止','已有导电沟道，N 沟道通常用负 VGS 夹断','不能以增强型失电关断策略替代耗尽型；启动、栅电源失效安全另核']}
];
const dimensions=['内部结构','导电机理','适用电压','导通电阻','栅极总电荷','米勒电荷','输出电荷','反向恢复','SOA','开关速度','驱动难度','散热','适用场景','可靠性风险'];
const pairs=[
 [
 ['表面横向栅，纵向漂移区，存在 JFET 颈缩','沟道沿沟槽侧壁，更高元胞密度'],
 ['电子经表面沟道及漂移区','电子沿侧壁沟道下行'],
 ['低压至高压均有产品；高压漂移区占比大','常见于低中压，也有特殊高压结构，非固定耐压边界'],
 ['同芯片面积、低耐压时颈区和沟道可能占较多','侧壁通道密度高，低压同面积可下降；同VGS,T核验'],
 ['由面积、栅氧和电场决定','有效栅面积改变；总Qg不必然降低'],
 ['漏栅耦合由栅与漂移区域几何决定','普通沟槽底部可使 Cgd 增大，实际看 Qgd'],
 ['耗尽结贡献，依面积及VDS','沟槽电场及结结构改变，仍须积分 Qoss'],
 ['PN体二极管，恢复与面积/寿命有关','同为 PN 体二极管，工艺可改变储存电荷'],
 ['某些产品为线性 SOA 优化，不能一概而论','高密度沟槽线性热点需看SOA/热边界'],
 ['驱动与封装决定实际转换','Qgd/Coss和寄生等决定，非结构单独决定'],
 ['充分增强驱动，关注米勒耦合','低阻芯片可能因高峰流需更强驱动和开关布局'],
 ['芯片面积、封装、焊盘共同决定','功率密度增加时局部温升仍重要'],
 ['线性/开关、传统通用功率控制','同步整流、低压大电流桥臂'],
 ['雪崩、栅氧、局部过热','过冲、栅氧/沟槽拐角场应力、局部热点']
 ],[
 ['单沟槽栅面向部分漂移区','栅下方或周围设独立绝缘屏蔽电极，常接源'],
 ['侧壁沟道导通、漂移区导电','源极屏蔽场板可缓解漂移区电场分布'],
 ['中低压典型，依漂移区设计','中低压典型，可优化漂移区掺杂；不是唯一限定'],
 ['普通沟槽 R漂移 在高耐压占比上升','屏蔽场板可提高漂移区掺杂，降低 R漂移'],
 ['栅与源漏几何共同决定','Cgd 可转为源栅耦合，总Qg仍要核验'],
 ['漏栅直耦相对明显','屏蔽通常降低 Crss 和 Qgd；条件一致再比较'],
 ['输出结及漏栅电容共同作用','屏蔽–漏极电容仍属输出电荷，不能假定更低'],
 ['PN二极管恢复','工艺可优化软恢复，未必每一颗都低Qrr'],
 ['针对此型号额定曲线','场板不证明线性 SOA 或高温动态可靠性'],
 ['米勒段可能较长','低Qgd通常缩短米勒段，低寄生需配合'],
 ['核对驱动阻抗与米勒误导通','更快边沿可能要求独立Rg和共源电感管理'],
 ['由芯片损耗与热阻决定','低导通/开关损耗潜力，高功率密度仍需散热'],
 ['通用低压同步整流','逆变器电池侧、低压大电流 DC/DC'],
 ['沟槽氧化层、雪崩、温升','场板氧化层、电容快变、EMI及恢复尖峰']
 ],[
 ['厚、低掺杂连续 N 漂移区','交替纵向 P/N 电荷补偿柱'],
 ['通道至低掺杂漂移区，电压靠耗尽层','截止时柱间侧向耗尽；导通 N 柱承载电流'],
 ['高压连续漂移区可到数百伏','常见 500–950V 超结系列；具体依型号耐压'],
 ['耐压提高使漂移区阻抗急增','同目标耐压可提高N柱掺杂，降低漂移区电阻'],
 ['Qg受栅面积与VDS影响','同规格对比须看实际Qg与驱动条件'],
 ['与漏偏压及平面/沟槽栅有关','柱耗尽改变电容，米勒平台和Qgd须查图'],
 ['Coss随电压变化','耗尽区突变常导致低压 Coss 大并急降，Qoss非单点C'],
 ['传统体二极管恢复特性各异','高压 SJ 的恢复与工艺关系显著；谐振专用快二极管另辨'],
 ['线性高功耗受局部热约束','超结线性工作可能受热失稳限制，查具体SOA'],
 ['受电容与驱动条件限制','高效率潜力，但硬换流行为依体二极管及回路'],
 ['典型高压驱动供电与栅阻','高dv/dt、Coss非线性以及恢复尖峰需关注'],
 ['高漂移区发热可较多','RDS改善并不免散热，开关损耗和热阻一起算'],
 ['传统开关、特定线性功率器件','PV升压、PFC、LLC/PSFB等，软硬换流需选对系列'],
 ['雪崩及温升、栅氧失效','柱电荷平衡、恢复尖峰、线性热点、低温耐压']
 ],[
 ['N沟道源区N+、P体区','P沟道源区P+、N体区'],
 ['电子载流子，传统电流方向与电子相反','空穴载流子，传统电流随空穴'],
 ['高低压均有 N 型功率器件','P 型常见低中压；不能假设型号的耐压相同'],
 ['电子迁移率一般较高，同耐压面积可降阻','空穴迁移率较低，同面积低阻难度可能较高'],
 ['具体几何/驱动范围决定','同样按完整负驱动幅值读Qg，不直接排名'],
 ['漏栅耦合需按正驱动与漏压测量','漏栅耦合极性相反，负驱动条件具体查表'],
 ['阻断电压幅值下 Qoss 积分','按反极性电压幅值积分，体区布局不同'],
 ['N型体二极管常由源向漏','P型体二极管常由漏向源；Qrr查各型号'],
 ['多类器件可作开关/线性','按负电流、负电压象限及热边界查SOA'],
 ['受负载和门极路径限制','同工艺比较需确认驱动架构和实际电容'],
 ['高边管须提供高于源极的正驱动','高边 P 管可相对源极拉低栅压，仍须限制 |VGS|'],
 ['反映实际损耗及热阻、封装','同热阻下高阻可能更多损耗，具体核查'],
 ['高电流低侧与桥臂、同步整流','简单高边电源开关、反接保护等'],
 ['米勒误导通、短路、雪崩、过压','负栅压超限、驱动基准错接、体二极管反向风险']
 ],[
 ['无预先形成的连续反型通道；N型阈值通常为正','有预置导电沟道，N型阈值通常为负'],
 ['VGS高于阈值才增强沟道','VGS=0可通流；负VGS耗尽通道并夹断（N型）'],
 ['电压等级依器件结构','有低功率和高压耗尽型产品，遵照各产品定义'],
 ['指定充分增强栅压下 RDS','零栅压通道的导通电阻与增强状态可能不同'],
 ['0→正向栅压为典型N增强型测试','关断到开通跨幅可从负电压开始，Qg不能套0→10V'],
 ['受漏压切换区间影响','负栅压与已有沟道改变平台；Qgd须对应实际测试'],
 ['结/电容充放电与高压区间有关','Qoss须按器件实际截止偏置，不能默认VGS=0'],
 ['增强型体二极管恢复依据VGS=0测试','耗尽型 VGS=0 可能沟道导通，二极管测量需真实夹断'],
 ['按器件导通/关断条件核验','失去负偏仍导通，SOA必须考虑默认通流'],
 ['栅极变化超过阈值才开通','夹断与恢复导通均受偏置、负载和器件结构影响'],
 ['失去驱动通常趋于截止（非故障保证）','需要可靠负偏关断；上电掉电和失效安全更复杂'],
 ['实际损耗与热路径','零栅压通流带来默认耗散风险，失效工况单独热审'],
 ['常规高频电力电子开关','启动限流、恒流或专用高压供电场景'],
 ['栅氧、雪崩、热过应力','掉电偏置失效、默认导通导致过流/发热']
 ]
];

const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e};
const fmt=x=>x===null||x===undefined?'—':String(Number(x.toPrecision(6)));
const appendLink=(node,title,url)=>{const a=el('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';node.append(a);return a};
const table=(cols)=>{const wrap=el('div',undefined,'mos-eng-table'),t=el('table'),head=el('thead'),tr=el('tr');for(const c of cols)tr.append(el('th',c));head.append(tr);const body=el('tbody');t.append(head,body);wrap.append(t);return {wrap,body}};
const cells=(t,vals)=>{const tr=el('tr');for(const v of vals)tr.append(el('td',String(v??'—')));t.append(tr);return tr};
export function mountData(host,{id,model:mid}={}){
 const actual=getModel(mid);host.replaceChildren();const base=el('div',undefined,'mos-eng');
 if(actual){
  base.append(el('p',actual.label+' · '+actual.package+' · '+actual.revision,'mos-eng-note'),el('p',actual.structureEvidence));
  const all=el('details');all.open=true;all.append(el('summary','已核验原厂数据（缺项保持待补）'),el('p','Typ 典型值不是保证设计值；Min/Max 仅限所列条件；绝对额定值不代表推荐的连续工作工况。','mos-eng-note'));
  const {wrap,body}=table(['参数','Min','Typ','Max','单位','温度 / 测试条件','来源 / 核验']);
  for(const d of parameterDefinitions){const rows=getParameter(mid,d.symbol);if(!rows.length){const tr=cells(body,[d.symbol,'—','—','—',d.unit,'未核验对应工况','待补']);tr.dataset.symbol=d.symbol;continue;}
   for(const r of rows){const tr=cells(body,[d.symbol,fmt(r.min),fmt(r.typ),fmt(r.max),d.unit,r.temperature+'；'+r.testConditions+(r.note?'；'+r.note:''),'']);tr.dataset.symbol=d.symbol;
   const td=tr.lastElementChild;appendLink(td,'A · 第'+r.page+'页',r.sourceURL+'#page='+r.page);td.append(el('small',r.verificationStatus));}
  }all.append(wrap);base.append(all);const source=el('div',undefined,'mos-eng-sources');for(const s of actual.sources){appendLink(source,s.title,s.url);source.append(el('br'));}base.append(source);
 }else base.append(el('p','教学参数模式：没有选定经过核验的具体器件；所有教学曲线和计算初值均不可作为量产额定参数。','mos-eng-note'));
 const list=el('div',undefined,'mos-eng-defs');for(const d of parameterDefinitions){

  const b=el('details');b.dataset.symbol=d.symbol;
  if(id==='M06'&&d.symbol==='IDSS'){b.append(el('summary','IDSS · 耗尽型零栅压导通电流（A）'),el('p','N沟道耗尽型VGS=0已有沟道，IDSS可定义为指定VDS下的饱和电流，并非增强型截止漏电。测试温度、VDS、栅压与夹断电压由对应原厂决定；不得以微安级漏电模型替代。'));list.append(b);continue;}
  b.append(el('summary',d.symbol+' · '+d.label+'（'+d.unit+'）'));
  const dl=el('dl');for(const [k,v] of [['英文',d.english],['物理含义',d.meaning],['测试条件',d.test],['计算/读取方法',d.method],['温度影响',d.temperature],['电压/电流影响',d.bias],['工程用途',d.design],['常见误区',d.pitfalls]])dl.append(el('dt',k),el('dd',v));b.append(dl);appendLink(b,'参考原厂资料',d.sourceURL);list.append(b);
 }
 if(id==='M05')base.append(el('p','P沟道器件须按 VGS、VDS、ID 的负极性及原厂标注读取，计算阻断和额定应力时使用实际极性对应的幅值。'));
 if(id==='M06')base.append(el('p','耗尽型 SOA、Qg、VGS(th) 的条件应按真实型号定义；其 IDSS（VGS=0 的导通电流）与增强型截止漏电参数不同。'));
 base.append(list);host.append(base);const highlight=ev=>{const symbol=ev.detail?.symbol;for(const e of base.querySelectorAll('[data-symbol]')){e.classList.toggle('mos-eng-hit',e.dataset.symbol===symbol);if(e.dataset.symbol===symbol&&e.tagName==='DETAILS')e.open=true;}};window.addEventListener('mosfet-highlight',highlight);return ()=>window.removeEventListener('mosfet-highlight',highlight);
}
const cmpSymbols=['VDS','ID','RDS(on)','Qg','Qgd','Qoss','Qrr','SOA','RθJC','RθJA','VGS(th)','VSD','trr','Eoss','td(on)','tr','td(off)','tf','EAS','IDM','Tj'];
export function mountCompare(host,{model:mid}={}){
 host.replaceChildren();const base=el('div',undefined,'mos-eng'),s=el('select');s.setAttribute('aria-label','请选择结构对比预设');comparePresets.forEach((p,i)=>{const o=el('option',p.name);o.value=String(i);s.append(o)});const disp=el('div');base.append(s,disp);
 const draw=()=>{disp.replaceChildren();const p=comparePresets[+s.value];disp.append(el('p',p.items[2],'mos-eng-note'));const t=table(['比较维度',p.a,p.b]);dimensions.forEach((key,i)=>cells(t.body,[key,...pairs[+s.value][i]]));disp.append(t.wrap,el('p','通用结构比较不用于不同测试条件的具体型号定量排名。'))};s.addEventListener('change',draw);draw();
 const selectors=el('div',undefined,'mos-eng-two'),a=el('select'),b=el('select');a.setAttribute('aria-label','待对比型号 A');b.setAttribute('aria-label','待对比型号 B');for(const m of Object.values(deviceModels)){for(const sel of [a,b]){const o=el('option',m.label);o.value=m.id;sel.append(o);}}a.value=getModel(mid)?.id??'IRF540N';b.value=a.value==='IPT015N10N5'?'FDP2D3N10C':'IPT015N10N5';selectors.append(a,b);base.append(el('h3','具体型号对比（不同工况不排名）'),selectors);const results=el('div');base.append(results);
 const show=()=>{results.replaceChildren();const t=table(['参数','型号 A · '+a.value,'型号 B · '+b.value]);for(const sym of cmpSymbols){const tr=cells(t.body,[sym,'','']);for(const [index,sel] of [a,b].entries()){const target=tr.cells[index+1];const r=getParameter(sel.value,sym);
 if(!r.length){target.textContent='待补（无可核实表格值）';continue;}
 for(const x of r){target.append(el('div','min '+fmt(x.min)+' / typ '+fmt(x.typ)+' / max '+fmt(x.max)+' '+x.unit),el('small',x.temperature+'；'+x.testConditions));appendLink(target,'原厂第'+x.page+'页',x.sourceURL+'#page='+x.page);}}}results.append(t.wrap)};a.addEventListener('change',show);b.addEventListener('change',show);show();host.append(base);return ()=>{};
}
