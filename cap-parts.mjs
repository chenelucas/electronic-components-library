import {capModels} from './cap-math.mjs'
export const groups=[
 ['陶瓷电容',['CC02','CC03']],
 ['电解电容',['C02','CC04','CC05','CC06','CC07','CC08']],
 ['薄膜电容',['CF01','CF02','CF03','C01']],
 ['安规电容',['CF05','CF06']]
]
const sources={
 ceramic:['Murata · 陶瓷介质分类','https://www.murata.com/en-sg/support/faqs/capacitor/ceramiccapacitor/char/0017','对照温度补偿型与高介电常数型的电气特性。'],
 bias:['Murata · 直流偏压','https://www.murata.com/support/faqs/capacitor/ceramiccapacitor/char/0005','按具体尺寸、额定电压和料号读取偏压后的容量。'],
 z:['Murata · ESR 与 ESL','https://www.murata.com/en-global/support/faqs/capacitor/ceramiccapacitor/char/0016','查阅料号对应的频率特性。'],
 al:['Chemi-Con · 铝电解应用指南','https://www.chemi-con.co.jp/en/catalog/pdf/al-e/al-sepa-e/001-guide/al-precaution-e-2020.pdf','先确认允许纹波的基准频率，再使用该系列的修正系数。'],
 life:['Chemi-Con · 寿命估算','https://www.chemi-con.co.jp/en/faq/detail.php?id=alLifetime','对照热点、环境和负载条件，确认寿命公式的适用范围。'],
 poly:['Panasonic · 聚合物与混合电容','https://api.pim.na.industrial.panasonic.com/file_stream/main/fileversion/8635','比较电解质组成、阻抗、纹波与漏电。'],
 hybrid:['Panasonic · 混合铝电解','https://na.industrial.panasonic.com/products/capacitors/aluminum-electrolytic-capacitors/conductive-polymer-hybrid-aluminum-electrolytic','按系列核对高温耐久与额定纹波。'],
 bipolar:['Nichicon · 铝电解使用限制','https://www.nichicon.co.jp/english/products/pdf/e-al_gui.pdf','双极性可用于指定的极性反转条件。连续交流须有明确额定依据。'],
 ta:['KYOCERA AVX · 钽电容应用指南','https://www.kyocera-avx.com/docs/techinfo/Tantalum-NiobiumCapacitors/TechSumAppGuide.pdf','对照降额要求、源阻抗和浪涌测试条件。'],
 tap:['KYOCERA AVX · 聚合物钽应用指南','https://www.kyocera-avx.com/docs/techinfo/Tantalum-NiobiumCapacitors/PolymerGuidelines.pdf','查阅电压、温度、纹波及极性要求。'],
 edlc:['Eaton · 超级电容应用指南','https://www.eaton.com/us/en-us/products/electronic-components/topics/supercapacitor-applications-guide.html','核对恒流压降、串联均压和漏电差异。'],
 film:['TDK · 薄膜电容技术指南','https://www.tdk-electronics.tdk.com/download/530754/76160cdb800cf40be24ef767fe5082bb/pdf-generaltechnicalinformation.pdf','查阅介质差异、允许交流电压与脉冲斜率。'],
 pps:['Panasonic · ECHU(C) 叠层 PPS','https://industrial.panasonic.com/content/data/CP/PDF/Film/film_echuc_e.pdf','核对叠层结构和温度条件，量产前确认具体料号的供货及焊接要求。'],
 x:['TDK · 抑制干扰电容','https://www.tdk-electronics.tdk.com/en/3191400/products/product-catalog/film-capacitors/emi-suppression-capacitors','逐项核对认证子类、额定交流电压与湿热试验条件。'],
 y:['KEMET · CAS 安规陶瓷电容','https://content.kemet.com/datasheets/KEM_C1100_CAS_SMD.pdf','核对具体订货号的 X、Y 认证和各自的额定条件。'],
 iec:['IEC 60384-14 · 抑制电磁干扰用电容器','https://webstore.iec.ch/en/publication/64361','元件标准范围。整机应另查适用标准版本、绝缘要求及测试方法。']
}
// Short label, search terms, structure, explanatory callouts, checks, tools and primary sources.
const rows={
CC02:['Ⅰ 类 · C0G','NP0 NPO 温度补偿 MLCC',
 '低损耗陶瓷层夹在交错的内电极之间。相邻电极分别接向两端，多个小电容并联，在有限体积内提高容量。',
 '内电极|陶瓷层|端电极','两组内电极交替引至两端。有效重叠面积越大，容量越大。|Ⅰ 类以介电特性稳定见长。C0G 适合关注温漂和损耗的场合，仍要留出初始容差。|端头与焊点引入寄生电感。缩短回流路径有助于提高高频旁路效果。',
 '频点偏移时先分离初始容差与温漂，再核对焊盘寄生和夹具误差。','drift z loss','ceramic z'],
CC03:['Ⅱ 类 · X7R','MLCC 高介电常数 X5R X7R 偏压 降容',
 '铁电陶瓷提供较高介电常数。直流电场改变小信号极化响应，实际工作点的容量可能明显下降。',
 '内电极|铁电陶瓷|端电极','交叠电极增加等效面积。介质厚度和偏压共同决定层内电场。|X5R、X7R 标识温度特性，不能据此推出直流偏压保留率。|焊端附近易受板弯应力。检查分板、连接器和紧固点附近的机械载荷。',
 '先在实际直流偏置和交流幅值下复测容量，再核对距上次热处理的时间及弯板裂纹。','bias z transient','bias ceramic z'],
C02:['液态铝','湿式 电解液 纹波 ESR 寿命',
 '蚀刻铝箔扩大表面积，阳极氧化膜承受电场。电解液浸润微孔并与阴极箔连接，低温和干涸会增大损耗。',
 '阳极氧化膜|含液隔离纸|阴极箔','真正储能的介质是阳极表面很薄的氧化铝膜。|电解液提供离子导通路径。纸层保持箔间间距并储液。|阴极箔汇集电流，引出片、卷芯和套管共同影响温升。',
 '同频同温比较 ESR 与容量，记录每颗纹波和外壳测点。对照原厂热模型估计热点，检查封口及防爆阀。','ripple harmonics energy z','al life'],
CC04:['固态铝','导电聚合物 低阻抗 固体',
 '导电聚合物与氧化膜表面接触，形成低电阻阴极通路。电流突变时，串联电阻与回路电感仍会造成电压瞬变。',
 '阳极氧化膜|导电聚合物|集流箔','氧化铝绝缘层决定电场承受能力，器件有极性。|聚合物改善高频导电性。图为卷绕结构的局部展开。|集流箔、端子、焊盘与过孔共同形成串联阻抗。',
 '检查低 ESR 更换后的环路稳定性，分别测量电流边沿、输出台阶和稳态纹波。','transient ripple harmonics z','poly al'],
CC05:['混合铝','固液混合 液态 聚合物 Hybrid',
 '导电聚合物提供低阻通路，液态电解质改善微孔浸润并有助于氧化膜修复。两者共同影响漏电和耐久。',
 '氧化铝膜|混合电解质|阴极箔','阳极铝箔表面形成介质层。|局部放大区示意聚合物与电解液共存，比例随系列变化。|卷芯与引出片都可能发热，核对实际频率和散热条件。',
 '同尺寸、同端压下比较低温阻抗、高温漏电和允许纹波，分开核对纹波自热和环境加热。','ripple harmonics transient z','hybrid poly al'],
CC06:['双极铝','无极性 双极性 BP NP',
 '两侧都采用带氧化膜的箔，允许在原厂规定的范围内出现极性反转。双极性并不保证可以长期承受交流电压。',
 '成膜箔 A|含液隔离纸|成膜箔 B','A 箔有氧化膜，端口没有固定的正端。|电解质接触两层氧化膜，两侧界面共同影响容量与损耗。|B 箔也经成膜处理。必须确认反转幅值、时长和允许次数。',
 '记录正反两个方向的端压和持续时间。无明确交流额定时，不用作连续交流或谐振电容。','harmonics ripple z','bipolar al'],
CC07:['二氧化锰钽','MnO2 烧结钽 固态钽',
 '多孔烧结钽体表面形成五氧化二钽介质，二氧化锰覆盖介质并引至阴极。低阻电源上电时需特别核查冲击。',
 '多孔钽体|氧化钽膜|二氧化锰','钽丝连接烧结阳极。微孔提供很大的有效表面积。|介质贴合孔壁，图中用放大的包覆层表示。|MnO₂ 是固体阴极材料。外部集流层将电流引至负端。',
 '核对正极标记、热插拔峰值与源阻抗，按原厂温度和电压降额要求检查浪涌应力。','surge ripple z','ta'],
CC08:['聚合物钽','聚合物 固体钽 Ta',
 '阳极同为烧结钽，介质为五氧化二钽。阴极采用导电聚合物，串联损耗通常较低，仍有极性限制。',
 '多孔钽体|氧化钽膜|聚合物','多孔结构扩大储能面积，钽丝引出阳极。|氧化钽绝缘层承受电场，反压和瞬态过压都需要核查。|聚合物阴极提供导电网络，漏电与浪涌能力按具体系列确定。',
 '查回流和湿敏要求，比较焊前焊后漏电，再按上电波形检查过压与限流。','transient surge ripple z','tap ta'],
CC09:['超级电容','EDLC 超级电容 储能 电化学',
 '多孔电极与电解液界面形成双电层。离子在孔道内重新分布，短时压降与较慢的电荷释放发生在不同时间尺度。',
 '正极孔隙|隔膜|负极孔隙','正极表面吸引阴离子，孔隙提供较大的界面面积。|隔膜允许离子迁移，同时阻隔两电极的电子导通。|负极吸引阳离子。深孔内的离子迁移使有效容量随时间尺度改变。',
 '用恒流阶跃区分 ESR 压降与放电斜率，同时记录各节端压及静置后的漏电差异。','edlc','edlc'],
CF01:['聚酯 · PET','MKT 聚酯 涤纶',
 '聚酯膜隔开两层电极。卷绕结构利用较大的重叠面积获得容量，随频率升高需关注介质损耗和温升。',
 '金属镀层|聚酯介质|端面喷金','金属化结构通过很薄的沉积层形成电极。|PET 膜决定主要介质特性，交流损耗随频率与温度改变。|错边引出让两个端面分别连接一组电极，端面接触质量影响通流。',
 '检查高频容许电压与损耗因数的测试频率，区分端面接触发热和介质整体发热。','loss slope z','film'],
CF02:['聚丙烯 · PP','MKP 谐振 脉冲 CBB',
 '聚丙烯膜的介质损耗较低。金属化型与独立金属箔型有不同的电极厚度和脉冲通流能力。',
 '电极层|聚丙烯膜|端面喷金','图示金属化电极。局部击穿可能使周围镀层蒸散隔离缺陷，反复自愈会损失容量。|PP 膜隔开两组电极。高频下同时关注峰值电场和有效值发热。|端面喷金汇集脉冲电流，需核对允许斜率和端子温度。',
 '同时采集电容端电压和支路电流。对照峰值、有效值、斜率与重复率，再定位端部热点。','slope loss harmonics z','film'],
CF03:['聚苯硫醚 · PPS','叠层 PPS 贴片',
 '金属化聚苯硫醚膜交替叠放，形成紧凑的片式结构。温度稳定性、损耗与焊接耐热性需要分别核查。',
 '金属层|PPS 膜|贴片端头','相邻镀层引向不同端头，层间电容并联。|PPS 膜作为介质。容量温度曲线应按具体系列读取。|回流焊接过程的峰值温度、保持时间和次数都受限。',
 '在相同测量条件下比较回流前后的容量、损耗和绝缘电阻，并记录实际本体温度曲线。','loss drift z','pps film'],
C01:['直流母线','DC Link 直流支撑 母排',
 '金属化膜卷芯通过端面和低电感端子连接母排。容量承担能量缓冲，等效电感影响换流瞬间的端压。',
 '电极层|介质膜|汇流端面','多个卷芯可并联分流，几何布局影响各支路阻抗。|额定直流电压还需结合叠加纹波和实际热点核对。|端面和母排连接影响高频阻抗。电流分配需结合装机测量。',
 '分离低频功率脉动与开关纹波，核对端子电流、各卷芯热点和实测母线过冲。','energy harmonics ripple slope z','film'],
CF05:['X · 跨线','X1 X2 CX 差模 抗干扰 EMI',
 'X 电容通常跨接在两根供电线之间，为差模高频分量提供局部通路。X 是认证用途，不能只凭介质或外观认定。',
 '线路 L|跨线电容|线路 N','示意为单相接法，电容承受线间电压及规定的瞬态。|按整机条件核查 X 子类、额定交流电压和认证证书。常见结构包括金属化薄膜。|回路在两条供电线之间闭合。断电后应单独核对残压和放电通路。',
 '先核对有效认证与完整订货号，再检查湿热容量衰减、放电支路及断电残压。跨绝缘用途须具备对应的 Y 认证。','discharge line','x iec y'],
CF06:['Y · 对地','Y1 Y2 CY 共模 隔离 漏电流 EMI',
 'Y 电容用于规定的线对地或跨绝缘位置，为共模干扰提供高频回路。容量增加也会增大给定电压下的容性电流。',
 '线路 L|Y 电容|保护接地','示意为线对保护地的支路，跨隔离屏障时应按实际两端电压评估。|陶瓷和薄膜都可制成认证器件。按绝缘要求核对子类和证书，普通高耐压电容不能替代。|PE 表示保护接地。存在多条支路时需结合相位、寄生路径和接地状态评估。',
 '按整机绝缘结构和认证要求选型。核对正常及故障状态下的接触电流，按适用标准的测量网络验证。','line cm','y iec x']
}
export const caps=Object.fromEntries(Object.entries(rows).map(([id,[short,keys,why,names,tips,check,tools,docs]])=>{
 const [sub,peers]=groups.find(([,ids])=>ids.includes(id))||['双电层储能',[]]
 const refs=docs.split(' '),[brand,url,read]=sources[refs[0]]
 return [id,{short,sub,peers,keys,why,names:names.split('|'),tips:tips.split('|'),check,tools:tools.split(' '),refs,brand,url,read}]
}))
export function indexCaps(catalog,refs){
 for(const [k,[title,url,rights]] of Object.entries(sources))refs['capGuide_'+k]={id:'capGuide_'+k,title,url,author:title.split(' · ')[0],type:'技术资料',rights}
 for(const r of catalog.items){
  const a=caps[r.id]
  if(!a)continue
  r.sub=a.sub
  r.terms.push(a.keys,a.short,a.brand,...a.names,...a.tools.map(k=>capModels[k].label))
  Object.assign(r.coverage,{section:true,lab:true,calculator:true,reference:true})
 }
}
const profiles={
 CC04:['正负端按具体系列的极性标识接线。','卷绕罐式、叠层贴片','低阻抗输出滤波与负载瞬态缓冲'],
 CC05:['正负端按具体系列的极性标识接线。','贴片罐式、径向引线','宽温电源滤波和纹波旁路'],
 CC06:['两端无固定正负，极性反转的条件由系列规定。','径向引线、贴片罐式','允许电压反向的耦合与信号通路'],
 CF01:['两端无固定极性。','盒式、浸渍引线','信号耦合与一般滤波'],
 CF02:['两端无固定极性。','盒式、轴向或径向引线','谐振和脉冲吸收'],
 CF03:['两端无固定极性。','叠层贴片','精密滤波与时序网络'],
 CF05:['通常跨接两条供电线，无极性。','盒式薄膜、经认证的陶瓷封装','差模干扰抑制'],
 CF06:['对地或跨指定绝缘屏障，无极性。','圆片陶瓷、贴片陶瓷、盒式薄膜','共模干扰抑制']
}
export function withCap(d){
 const a=caps[d.id];if(!a)return d
 const profile={...d.profile,check:a.check,process:a.tips.join('')}
 if(profiles[d.id])[profile.pins,profile.packages,profile.applications]=profiles[d.id]
 const engineering=d.id==='CC06'?'先确认系列允许的极性反转条件及纹波额定，再检查发热和寿命。':d.engineering
 const related=[...new Set([...a.peers,...d.related])].filter(k=>k!==d.id)
 return {...d,sub:a.sub,profile,engineering,principle:a.why,capGuide:a,references:[...a.refs.map(k=>'capGuide_'+k),...d.references],related}
}
export function capNav(d){
 const a=caps[d.id]
 const tabs=groups.map(([sub,ids])=>'<button data-id="'+(sub===a.sub?d.id:ids[0])+'" aria-pressed="'+(sub===a.sub)+'">'+sub.slice(0,2)+'</button>').join('')
 const peers=a.peers.map(k=>'<button data-id="'+k+'" aria-pressed="'+(k===d.id)+'">'+caps[k].short+'</button>').join('')
 return '<nav class="capNav" aria-label="电容分类">'+tabs+'</nav>'+(peers?'<div class="capPeers">'+peers+'</div>':'')
}
const param=(unit,meaning,test,formula,impact)=>({unit,meaning,test,formula,impact})
export const capSpecs={
 '耐压':param('V','区分允许连续工作电压和短时介质耐压试验。','核对端子、温度、波形与持续时间。','检查直流叠加交流后的最高和最低端压。','试验电压不可当作连续额定值，有极性件还要检查反压。'),
 '脉冲':param('V','认证子类对应规定的冲击耐受试验。','核对适用版本、波形、发生器阻抗与次数。','按完整型号和证书逐项对照，不从额定交流电压换算。','还需核对整机浪涌、保护网络和绝缘配合。'),
 '触电电流':param('mA','规定测量网络和接触条件下评估的电流。','检查相线组合、接地状态、可触及部位和标准要求的故障工况。','2πfCU 只估算正弦支路电流。','需要按适用整机标准实测。'),
 'dv/dt':param('V/µs','端电压的瞬时变化率。','按规定重复率、温度及端压核查，使用足够带宽。','i = C·dU/dt，线性近似。','同时检查峰值电流、端面通流与热限制。'),
 '偏压后容量':param('µF','实际直流工作点附近的小信号电容量。','保持频率、交流激励、温度和老化时间一致。','k = C偏置/C零偏置。大幅摆动时应对 C(V) 积分求电荷变化。','用实际工作点数据核算纹波或保持能力。')
}
