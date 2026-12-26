// Original, qualitative structure schematics. Not die photographs, TCAD, or dimensional drawings.
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const regions={
 source:['源极 Source','金属接触与重掺杂源区、体区接触','提供载流子，并联体区以抑制寄生双极管','RDS(on) / Ls','源极互连和接触电阻产生 I²R 与公共源反馈','RDS(on)'],
 drain:['漏极 Drain','背面金属/重掺杂衬底；LDMOS 则是顶部漏极','收集载流子或阻断端电势','VDS / RDS(on)','电极、金属互连和终端处的电场与热集中','VDS'],
 gate:['控制栅 Gate','导电多晶硅或金属栅，氧化层隔离','电压产生垂直或侧向电场，调节沟道','VGS / Qg / Qgd / Crss','栅电荷、驱动损耗与开关速度；限制栅氧电场','Qg'],
 oxide:['Gate Oxide / 栅氧化层','SiO₂ 等绝缘介质，极薄且需可靠性控制','阻绝栅直流，形成 MOS 电场耦合','IGSS / VGS / Ciss','过压与电场集中可能引起击穿、陷阱和阈值漂移','VGS'],
 body:['P-body / 体区','P 型体区（PMOS 示例改为 N 型）','决定反型条件并与漂移区形成体二极管；与源极连接','VGS(th) / Qrr / VSD','体区掺杂、结面积和寿命影响反恢复与寄生双极管启动','VGS(th)'],
 bodycontact:['体区欧姆接触','重掺杂 P+ 体接触；P 沟道例为 N+','将体区可靠接到源金属，不是反型沟道；体二极管续流经该路径','VSD / Qrr / 寄生 BJT','体接触电阻及载流子注入会影响寄生双极管及反向恢复','Qrr'],
 implant:['重掺杂源区','N+ 源区（PMOS 示例改为 P+）','向沟道注入多数载流子，减小接触电阻','ID / RDS(on)','接触质量、电流密度和局部温升影响可靠性','RDS(on)'],
 drift:['漂移区 Drift Region','N− 漂移区（PMOS 反向掺杂）；SJ 为柱状电荷补偿','关断承担电场与耐压，导通贡献电阻','VDS / RDS(on) / Coss / Qoss','高场导致击穿风险；导通电阻与输出电容决定损耗','Coss'],
 channel:['Channel / 沟道','增强型由反型形成；耗尽型预制导电沟道','控制载流子从源区进入漂移区','VGS(th) / gfs / RDS(on)','沟道电阻、过驱影响导通损耗；温升改变迁移率','VGS(th)'],
 diode:['Body Diode / 体二极管','相邻体区/漂移区 PN 结，源体短接','关断时允许反向续流；与沟道同步导通应区别','VSD / Qrr / trr','反向恢复、换流振铃与死区损耗；不等于零损耗','Qrr'],
 shield:['Shield Gate / 屏蔽电极','深沟槽内源极连接屏蔽导电电极，厚介质隔离','重塑沟槽底部电场与栅漏耦合，非外部控制栅','Crss / Qgd / Qoss','可能减小米勒电荷，Coss 和 Eoss 仍需实测','Qgd'],
 pillars:['Super Junction P/N Pillars','交替的 P 型电荷补偿柱与 N 型导电柱','关断横向耗尽，导通主要经 N 柱；电荷补偿与几何需配合','VDS / Qoss / Eoss / RDS(on)','柱电荷失配影响击穿；容值随电压非线性','Qoss'],
 jfet:['JFET 区 / 元胞间夹颈','相邻体区之间的 N 型（PMOS 为 P 型）窄区','平面栅元胞电流收缩形成额外导通通道','RDS(on)','夹颈电阻及局部电流密度影响导通和温升','RDS(on)'],
 field:['Field Plate / 场板','绝缘介质上延伸的电极（位置/连接依工艺）','缓解横向漂移区表面电场集中','VDS / Cgd / Crss','场板有耐压与寄生耦合取舍，不能等效简单理想栅','Crss'],
 substrate:['衬底 / Substrate','以 P 型 LDMOS 衬底为例，源极/衬底连接依实现','提供隔离与热扩散路径，非背面漏极','RθJC / 寄生耦合','衬底耦合、隔离与结温取决于工艺和装配','RθJC']
};
const colors={metal:'#a9b7c9',source:'#d1dae7',drain:'#b0bdcb',gate:'#dec18e',oxide:'#fff4b9',body:'#f1adb6',bodycontact:'#e17e96',implant:'#72c6ee',drift:'#c7e7ef',channel:'#087e7b',diode:'#e67e59',shield:'#b3a4e0',pillars:'#eaa2aa',jfet:'#abd8e8',field:'#a6a6d4',substrate:'#e9b6c1'};
const states={
 cutoff:['截止','N 增强型 VGS 低于阈值（通常 0V），沟道未建立；正 VDS 下体二极管反偏。'],
 turnon:['开通过程','VGS 上升跨阈值，沟道逐渐建立。这里只展示趋势，不用几何长度表示真实电荷/时间。'],
 on:['导通','VGS 足够，电子经反型沟道进入漂移区；常规电流 D→S。'],
 turnoff:['关断过程','VGS 下降，沟道消失，电压与电流过渡取决于外部换流；非定量波形。'],
 reverse:['反向续流（栅关断）','D 电位低于 S，体二极管正向。若栅开启可有第三象限沟道电流，此处专示栅关断二极管路径。']
};
const item=(key,shape,label='')=>'<g data-region="'+key+'" tabindex="0" role="button" aria-label="'+esc(regions[key][0])+'"><title>'+esc(regions[key][0])+'</title>'+shape+label+'</g>';
const rect=(x,y,w,h,color)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" fill="'+colors[color]+'"/>';
const poly=(points,color)=>'<polygon points="'+points+'" fill="'+colors[color]+'"/>';
const pth=(d,stroke='#485b6e',w=2)=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const lab=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+esc(t)+'</text>';
const box=(k,x,y,w,h,label='')=>item(k,rect(x,y,w,h,k),label?lab(x+w/2,y+h/2+4,label):'');
const ltext=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="start">'+esc(t)+'</text>';
function baseVertical(sj=false,p=false){
 if(p)return item('drift','<rect x="38" y="94" width="324" height="148" fill="#f9d9df"/>',lab(205,172,'P− 漂移区'))+item('drain','<rect x="38" y="242" width="324" height="22" fill="#ed9aa8"/>'+rect(38,264,324,17,'metal'),lab(200,257,'P+ 漏极衬底')+lab(200,276,'D 金属'));
 return box('drift',38,94,324,148,sj?'': 'N− 漂移区')+item('drain',rect(38,242,324,22,'implant')+rect(38,264,324,17,'metal'),lab(200,257,'N+ 漏极衬底')+lab(200,276,'D 金属'));
}
function planar(kind){
 const sj=kind==='M04',depl=kind==='M06';let s=baseVertical(sj);
 // Two complete source/body-contact regions. The two P columns meet their own P-body;
 // the centre N column is the illustrative current path, not a quantitative cell pitch.
 if(sj)s+=item('pillars',rect(78,124,40,114,'pillars')+rect(284,124,40,114,'pillars')+lab(98,200,'P 柱')+lab(200,196,'N 柱')+lab(304,200,'P 柱'));
 s+=item('body',poly('38,95 144,95 144,119 120,140 38,140','body')+poly('256,95 362,95 362,140 280,140 256,119','body'),lab(84,132,'P-body')+lab(318,132,'P-body'));
 s+=item('implant',rect(91,95,32,22,'implant')+rect(277,95,32,22,'implant'),lab(107,109,'N+')+lab(294,109,'N+'))+item('bodycontact',rect(55,95,27,21,'bodycontact')+rect(322,95,27,21,'bodycontact'),lab(68,109,'P+')+lab(335,109,'P+'))+item('source',rect(38,74,85,21,'source')+rect(277,74,85,21,'source'),lab(77,88,'S')+lab(323,88,'S'));
 s+=box('oxide',121,87,158,8)+box('gate',124,54,152,33,'G · Gate');
 s+=item('diode',pth('M38 140H120L144 119 M362 140H280L256 119','#9c6371',1.1));
 if(!sj)s+=item('jfet',rect(164,104,72,46,'jfet'),lab(200,133,'JFET 区'));
 if(depl)s+=item('channel','<path d="M123 98 H162 M238 98 H277" stroke="#4fa7c3" stroke-width="8" stroke-dasharray="2 1"/>',lab(200,113,'预掺杂 N 沟道'));
 return {s,channel:'M123 98H160 M240 98H277',electron:'M106 83V105L123 98H158L200 168V273',reverse:sj?'M341 273V188L323 177V141L335 110V84':'M315 273V170L335 140V109V84',depletion:sj?'M78 143V232 M118 143V232 M284 143V232 M324 143V232':depl?'M123 100H160 M240 100H277 M124 140Q154 168 194 168T276 140':'M124 140Q154 168 194 168T276 140',notes:sj?'示例为平面栅 + 与各自 P-body 相接的补偿 P 柱 + 中间 N 导电柱；P/N 柱宽、浓度和耗尽扩展并非按比例绘制，也不据此判断电荷匹配。':depl?'预掺杂 N 型沟道在零栅压已有导电路径；施加足够负栅压会耗尽移动电子，掺杂区域本身仍存在。':'表面反型沟道 + 垂直漂移层；相邻体区间夹颈具有 JFET 电阻。源极金属同时接 N+ 源区与 P+ 体接触。'};
}
function trench(shield){
 let s=baseVertical();
 s+=item('body',rect(38,95,132,47,'body')+rect(230,95,132,47,'body'),lab(100,133,'P-body')+lab(301,133,'P-body'))+item('implant',rect(128,95,42,21,'implant')+rect(230,95,42,21,'implant'),lab(149,108,'N+')+lab(251,108,'N+'));
 s+=item('bodycontact',rect(82,95,24,20,'bodycontact')+rect(294,95,24,20,'bodycontact'),lab(94,108,'P+')+lab(306,108,'P+'))+item('source',rect(38,72,132,23,'source')+rect(230,72,132,23,'source'),lab(91,87,'S')+lab(309,87,'S'));
 s+=box('oxide',170,56,60,shield?162:126);
 if(shield)s+=box('gate',179,59,42,76,'G')+box('shield',183,143,34,66,'屏蔽')+lab(200,229,'接 S（剖面外互连）');
 else s+=box('gate',179,59,42,113,'G');
 s+=item('diode',pth('M39 142H169 M231 142H361','#9c6371',1));
 return {s,channel:'M166 114V145 M234 114V145',electron:'M149 82V105H166V146L146 202V273',reverse:'M120 273V169L94 141V109V84',depletion:'M104 146Q160 172 180 198 M220 198Q252 172 296 146',notes:shield?'图示源连接的独立深沟槽屏蔽极，位于控制栅下方并隔着绝缘介质；源极互连在剖面之外，不把穿过硅的虚构金属线当作真实工艺。':'侧壁反型通道；栅延伸到漂移区域，沟槽底部场强需优化。P+ 体区接触与 N+ 源区由源金属短接。'};
}
function pmos(){
 let s=baseVertical(false,true);
 s+=item('body','<polygon points="40,96 203,96 203,120 180,156 40,156" fill="#82c8ed"/>',lab(88,146,'N-body'));
 s+=item('implant','<rect x="143" y="96" width="38" height="24" fill="#ef9aaf"/>',lab(161,110,'P+'));
 s+=item('bodycontact','<rect x="66" y="96" width="28" height="23" fill="#47acd8"/>',lab(80,110,'N+'));
 s+=item('source',rect(40,73,140,23,'source'),lab(100,87,'S · 高边'));
 s+=box('oxide',180,88,96,8)+box('gate',184,56,88,32,'G')+item('diode',pth('M40 156H180L203 120','#557f99',1.1));
 return {s,channel:'M181 98H225',electron:'M161 83V106L181 98H224L265 185V273',reverse:'M102 273V180L80 153V110V84',depletion:'M181 154Q230 186 285 171',notes:'P 沟道纵向反型半元胞示意：P− 漂移层、N 体区、P+ 源区、N+ 体接触；空穴为沟道多数载流子，传统电流与空穴方向相同。'};
}
function lateral(){
 let s=item('substrate',rect(30,84,340,179,'substrate'),lab(200,230,'P 型衬底（非背面漏极）'));
 s+=item('body',poly('30,84 160,84 160,120 132,158 30,158','body'),lab(71,143,'P-body'))+item('drift',poly('160,84 370,84 370,180 105,180 132,158 160,120','drift'),lab(255,157,'横向 N 型漂移区'));
 s+=item('implant',rect(99,84,33,23,'implant'),lab(115,98,'N+'))+item('bodycontact',rect(53,84,27,23,'bodycontact'),lab(66,98,'P+'))+item('source',rect(30,62,102,22,'source'),lab(78,77,'S'));
 s+=item('drain',rect(332,84,38,26,'implant')+rect(328,62,42,22,'metal'),lab(350,76,'D')+lab(350,99,'N+'));
 s+=box('oxide',130,78,100,6)+box('gate',136,46,88,32,'G · Gate')+box('oxide',225,73,92,11)+box('field',225,55,87,18,'G 场板')+pth('M224 64H225','#485b6e',2);
 s+=item('diode',pth('M160 120L132 158L105 180','#9c6371',1.1));
 return {s,channel:'M132 86H168',electron:'M112 72V96L132 86H174L194 121H325L350 98V73',reverse:'M350 73V111L290 154H166L128 144L64 116V72',depletion:'M145 134Q208 178 322 139',notes:'表层横向通路，两端位于同侧；本例源体短接、场板接栅，衬底为 P 型。实际 RF/集成 LDMOS 的衬底接触、场板、隔离及反向 PN 路径因型号而异，不可直接套用垂直功率管的续流规格。'};
}
export function structureMarkup(id){
 if(id==='M02')return trench(false);if(id==='M03')return trench(true);if(id==='M05')return pmos();if(id==='M07')return lateral();return planar(id);
}
const refs='原创定性教学剖面，非厂商切片、非真实尺寸或 TCAD。电场/耗尽区域及流线仅为作用机理示意。';
const refsByType={M01:['Toshiba · 平面与沟槽结构','https://toshiba.semicon-storage.com/tw/semiconductor/knowledge/faq/mosfet/what-types-of-structures-are-there-in-mosfets.html'],M02:['onsemi AN-4158 · Fig.9','https://www.onsemi.com/download/application-notes/pdf/an-4158.pdf'],M03:['Infineon · Split Gate Trench','https://www.infineon.com/technology/split-gate-trench-technology'],M04:['Infineon · CoolMOS CP Fig.1','https://www.infineon.com/assets/row/public/documents/24/42/infineon-applicationnote-mosfet-coolmos-cp-applicationnotes-en.pdf'],M05:['Toshiba · MOSFET 类型与体端','https://toshiba.semicon-storage.com/tw/semiconductor/knowledge/faq/mosfet_common/what-is-a-mosfet.html'],M06:['Microchip DN2540 · 耗尽型纵向 DMOS','https://www.microchip.com/content/dam/mchp/documents/APID/ProductDocuments/DataSheets/DN2540-Vertical-DMOS-FET-Data-Sheet-DS20006717.pdf'],M07:['NXP · RF LDMOS 剖面（不同工艺实例）','https://www.nxp.com/docs/en/white-paper/50VRFLDMOSWP.pdf']};
function regionData(id,k){let r=[...regions[k]];if(id==='M05'){if(k==='body')r=[...r.slice(0,0),'N-body / N 型体区','N 型体区，与 P− 漂移区形成 PN 结','负 VGS 使表层形成 P 型沟道；N+ 体接触与源金属短接',...r.slice(3)];if(k==='implant')r[1]='P+ 源区；提供空穴';if(k==='drift')r[1]='P− 漂移区，P+ 漏极衬底；空穴主导导通';if(k==='bodycontact')r[1]='N+ 重掺杂体接触，连接 N-body 与源金属';if(k==='channel')r[1]='负 VGS 建立 P 型反型沟道，空穴从 S 到 D';if(k==='diode')r[2]='阳极 D、阴极 S；栅关断时 D 高于 S 正向续流。';}else if(k==='diode')r[2]='阳极 S、阴极 D；栅关断时 S 高于 D 正向续流。'+(id==='M07'?' 本例源体短接，其他横向工艺请查实际反向路径。':'');if(id==='M06'&&k==='channel')r[1]='零栅压存在预掺杂 N 通道；施加足够负 VGS 耗尽电子。';if(id==='M04'&&k==='pillars')r[2]='图示 P 补偿柱与体区相接；关断 P/N 柱相向耗尽，导通主要经 N 柱。';return r;}
export function mountStructure(host,{id='M01'}={}){
 const {s,channel,electron,reverse,depletion,notes}=structureMarkup(id),isP=id==='M05';let current=id==='M06'?'on':'cutoff',focus='gate',motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 host.innerHTML='<div class="mos-structure"><div class="row" data-states>'+Object.entries(states).map(([k,[a]])=>'<button data-state="'+k+'">'+a+'</button>').join('')+'<button data-toggle-motion>暂停动画</button></div><p class="caption">'+refs+' <a href="'+esc((refsByType[id]||refsByType.M01)[1])+'" target="_blank" rel="noopener">结构原理来源：'+esc((refsByType[id]||refsByType.M01)[0])+'</a></p><svg viewBox="0 0 400 305" class="mos-cross" role="group" aria-label="MOSFET 可点选剖面"><defs><pattern id="mos-depl-'+id+'" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#766ac2" opacity=".7"/></pattern><marker id="mos-curr-'+id+'" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#cc5a18"/></marker><marker id="mos-elec-'+id+'" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="'+(isP?'#7545ad':'#007fa5')+'"/></marker></defs>'+s+'<g data-region="channel" role="button" tabindex="0" aria-label="沟道"><path data-channel d="'+channel+'" stroke="#087e7b" stroke-width="12" fill="none" stroke-linecap="round"/><path data-region-outline d="'+channel+'" stroke="transparent" stroke-width="20" fill="none"/></g><g data-region="diode" role="button" tabindex="0" aria-label="体二极管"><path data-region-outline d="'+reverse+'" stroke="transparent" stroke-width="18" fill="none"/></g><g pointer-events="none"><path data-depletion d="'+depletion+'" stroke="url(#mos-depl-'+id+')" stroke-width="30" fill="none" opacity=".8"/><path data-carrier fill="none" stroke="#007fa5" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 7"/><path data-current fill="none" stroke="#cc5a18" stroke-width="3" stroke-linecap="round" stroke-dasharray="12 7"/></g></svg><p data-state-note class="callout"></p><p class="caption">'+esc(notes)+' <span data-leg></span> <span data-carrier-legend></span> 橙色表示传统电流方向；网纹带表示耗尽扩展趋势。</p><div class="row mos-region-buttons"></div><div data-region-info class="callout" aria-live="polite"></div></div>';
 const svg=host.querySelector('svg'),$=s=>host.querySelector(s),p=id==='M05',dep=id==='M06';
 const available=[...new Set(Array.from(svg.querySelectorAll('[data-region]'),x=>x.dataset.region))];
 $('.mos-region-buttons').innerHTML=available.map(k=>'<button type="button" data-region-button="'+k+'">'+esc(regionData(id,k)[0])+'</button>').join('');svg.querySelectorAll('[data-region]').forEach(el=>{const r=regionData(id,el.dataset.region);el.setAttribute('aria-label',r[0]);const title=el.querySelector('title');if(title)title.textContent=r[0]});
 const info=(region,broadcast=true)=>{if(!available.includes(region))return;focus=region;host.querySelectorAll('[data-region],[data-region-button]').forEach(x=>x.classList.toggle('mos-region-selected',(x.dataset.region||x.dataset.regionButton)===region));const v=regionData(id,region);$('[data-region-info]').innerHTML='<strong>'+esc(v[0])+'</strong><dl><dt>材料或掺杂</dt><dd>'+esc(v[1])+'</dd><dt>物理作用</dt><dd>'+esc(v[2])+'</dd><dt>关键电气参数</dt><dd>'+esc(v[3])+'</dd><dt>损耗/可靠性</dt><dd>'+esc(v[4])+'</dd></dl>';if(broadcast)document.dispatchEvent(new CustomEvent('mosfet-highlight',{bubbles:true,detail:{symbol:v[5],region,source:'structure'}}))};
 // reverse simple absolute M/H/V/L SVG path. Retains endpoints and all corners.
 function backwards(path){const instructions=path.match(/[MHVL][^MHVL]+/g)||[];let x=0,y=0;const ps=[];for(const line of instructions){const a=line.slice(1).trim().split(/[, ]+/).map(Number);if(line[0]==='M'||line[0]==='L'){x=a[0];y=a[1]}if(line[0]==='H')x=a[0];if(line[0]==='V')y=a[0];ps.push([x,y])}return ps.reverse().map((v,i)=>(i?'L':'M')+v.join(',')).join('')}
 function update(next){
  current=next;const rev=next==='reverse',off=next==='cutoff',phase=next==='turnon'||next==='turnoff';const on=next==='on'||phase;
  host.querySelectorAll('[data-state]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.state===next)));
  $('[data-channel]').setAttribute('opacity',rev||off?'0.09':phase?'0.65':'1');$('[data-channel]').classList.toggle('mos-pulsing-channel',phase&&motion);
  $('[data-depletion]').setAttribute('opacity',off?'.9':phase?'.45':'.10');$('[data-depletion]').classList.toggle('mos-pulsing-channel',phase&&motion);
  const normal=electron,carrier=rev?'':normal,conventional=rev?(p?reverse:backwards(reverse)):p?normal:backwards(normal);
  for(const [sel,path,marker] of [['[data-carrier]',carrier,'elec'],['[data-current]',conventional,'curr']]){const elem=$(sel);elem.setAttribute('d',off?'':path);elem.style.opacity=phase?'.62':'1';elem.setAttribute('marker-end','url(#mos-'+marker+'-'+id+')');elem.classList.toggle('mos-flow',motion&&!off);if(p&&sel==='[data-carrier]'){elem.setAttribute('stroke','#7545ad');elem.style.transform='translateX(4px)'}if(!p&&sel==='[data-carrier]')elem.style.transform='translateX(-3px)'}
  let note=states[next][1];if(p)note={cutoff:'VGS 约 0V，增强型 P 沟道没有建立；VDS 通常为负，体二极管反偏。',turnon:'VGS 变负且越过负阈值，N 型体区表面形成 P 型反型沟道。',on:'负 VGS 足够，空穴及传统电流沿 S→D。电子与传统电流方向相反，但空穴是多数载流子。',turnoff:'VGS 从负值回到 0V，反型沟道消失。',reverse:'D 高于 S 时，体二极管正向（D→S）；这里以 VGS=0 的关断续流为例。'}[next];
  if(dep)note={cutoff:'需施加足够负 VGS 耗尽预制 N 通道，才可以截止，不是 VGS=0 关断。',turnon:'VGS 从关断负值上升，预掺杂 N 沟道逐渐恢复。',on:'VGS=0 时已有 N 型沟道，器件默认导通；电子 S→D，电流 D→S。',turnoff:'栅极从 0V 拉负，沟道逐渐耗尽。',reverse:'栅极需足够负使预制通道截止，反向续流经体二极管。'}[next];
  if(id==='M07'&&rev)note+=' 仅源体短接的此教学结构，RF/集成器件应查原厂。';$('[data-state-note]').textContent=note;$('[data-leg]').textContent=rev?'反向时橙色显示体二极管净电流，实际 PN 结有电子和空穴注入，故不画单一载流子路径。':'';$('[data-carrier-legend]').textContent=p?'紫色为空穴运动，与橙色方向一致。':'蓝色为电子运动，与橙色方向相反。';
 }
 const click=e=>{const a=e.target.closest('[data-state],[data-toggle-motion],[data-region],[data-region-button]');if(!a||!host.contains(a))return;if(a.hasAttribute('data-toggle-motion')){motion=!motion;a.textContent=motion?'暂停动画':'播放动画';update(current)}else if(a.dataset.state)update(a.dataset.state);else info(a.dataset.region||a.dataset.regionButton)};
 const keys=e=>{if(e.target.matches('[data-region]')&&['Enter',' '].includes(e.key)){e.preventDefault();info(e.target.dataset.region)}};
 const hover=e=>{const a=e.target.closest('g[data-region]');if(a&&svg.contains(a)&&a.dataset.region!==focus)info(a.dataset.region,false)};
 const link=e=>{const {region,source,symbol}=e.detail||{};if(source==='structure')return;const found=available.includes(region)?region:available.find(k=>regions[k][5]===symbol);if(found)info(found,false)};
 host.addEventListener('click',click);host.addEventListener('keydown',keys);svg.addEventListener('pointerover',hover);document.addEventListener('mosfet-highlight',link);
 $('[data-toggle-motion]').textContent=motion?'暂停动画':'播放动画';update(current);info('gate',false);
 return()=>{host.removeEventListener('click',click);host.removeEventListener('keydown',keys);svg.removeEventListener('pointerover',hover);document.removeEventListener('mosfet-highlight',link)}
}
