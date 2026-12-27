// Field-stop IGBT teaching schematics — independent, qualitative, original vector drawings.
// No manufacturer die geometry, numerical device model, TCAD or switching simulation.
// mountIGBTVisual(host,{section:'structure'|'equivalent'|'characteristics'|'all'}) => cleanup
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const sources={
  fs:['eupec / Infineon AN2003-03，第 1 页图 1.1','https://www.infineon.com/assets/row/public/documents/24/42/infineon---an2003-03---switching-behaviour-and-optimal-driving-of-igbt3-modules.pdf#page=1'],
  nfs:['onsemi AN-4155，第 1 页图 1；第 2 页普通 FS 与 SA 区别','https://www.onsemi.com/download/application-notes/pdf/an-4155.pdf#page=3'],
  carrier:['Toshiba IGBT 原理，图 3–5 与尾流章节','https://toshiba.semicon-storage.com/eu/semiconductor/knowledge/faq/mosfet_common/what-is-an-igbt.html'],
  tail:['Toshiba IGBT 尾流说明','https://toshiba.semicon-storage.com/eu/semiconductor/knowledge/faq/mosfet_igbt/igbt-010.html'],
  term:['onsemi HBD871 IGBT Basics，图 1 后终端说明','https://www.onsemi.com/pub/Collateral/HBD871-D.PDF#page=8'],
  model:['ST DS9298 Rev.6，第 1 页符号 / 第 5 页图 3、4','https://www.st.com/resource/en/datasheet/stgw40h120df2.pdf']
};
const cite=(...keys)=>'<p class="igvt-source">原理参考：'+keys.map(k=>'<a href="'+esc(sources[k][1])+'" target="_blank" rel="noopener noreferrer">'+esc(sources[k][0])+'</a>').join(' · ')+'</p>';
const regionInfo={
  emitter:{n:'E · 发射极金属',mat:'上表面导电互连',role:'将 n⁺ 发射区与 p⁺ 体接触短接，向反型沟道提供电子，并收集由内部 PNP 传来的空穴电流。',spec:'Iᴄ、VCE(sat)、发射极互连电阻；辅助 E（若有）用于独立驱动参考。'},
  gate:{n:'G · 沟槽栅电极',mat:'绝缘介质围住的导电栅',role:'施加正 VGE，使相邻 p 基区侧壁出现 n 型反型层。本图选择沟槽栅，场截止 FS 本身并不限定栅几何。',spec:'VGE(th)、Qg、Qgc、Cres；阈值不等于推荐驱动电压。'},
  oxide:{n:'栅氧化层',mat:'绝缘介质（典型 SiO₂），图中加粗',role:'将 G 与硅以及 E 隔离，调节表面电荷；载流子沿硅侧沟道行进，不穿过栅氧。',spec:'VGES、IGES、栅电荷；电场集中及过压影响栅氧可靠性。'},
  implant:{n:'n⁺ 发射区',mat:'高浓度 n 型区',role:'与 E 欧姆接触；开通时提供形成导电通路所需的电子，构成寄生 NPN 的发射区。',spec:'IC、VCE(sat)；接触/电流密度影响局部温升。'},
  contact:{n:'p⁺ 体接触区',mat:'高浓度 p 型欧姆接触',role:'以 E 固定 p 基区电势、收集空穴，降低基区横向压降，抑制寄生 NPN 及 PNPN 闩锁。',spec:'闩锁、SOA 与局部电流密度；不能理解成 MOSFET 的对外续流二极管。'},
  body:{n:'p 基区（p-body）',mat:'p 型基区',role:'与 n⁻ 漂移区形成正向阻断所需反偏结；栅侧表面受电场反型；同时对应内部 PNP 的集电区。',spec:'VGE(th)、gfs、漏电与击穿；掺杂/尺寸不由型号耐压直接推定。'},
  channel:{n:'反型沟道',mat:'p 基区硅侧壁中的 n 型反型层',role:'在足够正 VGE 下，把 n⁺ 发射区接到 n⁻ 漂移区，供给电子；关断时沟道消失，但漂移区残余载流子仍存在。',spec:'VGE(th)、Qg、VCE(sat)、开关过渡；图中绿色线不代表沟道宽度。'},
  drift:{n:'n⁻ 漂移区',mat:'低掺杂 n 型硅',role:'关断时承担主要正向阻断电压；导通时由发射极电子与集电极空穴提高载流子浓度，产生电导调制。',spec:'VCES、VCE(sat)、Eoff、漏电；必须综合漂移层厚度、寿命与注入效率。'},
  fieldstop:{n:'n 型场截止层（FS）',mat:'靠近背面、掺杂相对更高的 n 区',role:'使正向阻断电场在后侧较快衰减并终止，允许较薄的漂移结构。与空穴注入及寿命设计共同影响压降/拖尾。',spec:'VCES、VCE(sat)、Eoff；层厚和掺杂分布未由所引型号手册披露。'},
  collectorP:{n:'p⁺ 集电极注入区',mat:'背面 p 型注入区；注入效率可优化',role:'对应内部 PNP 的发射区，导通时向 n⁻ 漂移区注入空穴；既降低漂移区电阻，也引入少子存储。',spec:'VCE(sat)、关断尾流、Eoff；不能与 MOSFET 的 n⁺ 漏极混淆。'},
  collector:{n:'C · 集电极金属',mat:'背面金属电极',role:'连接背侧注入区和外部 C。正向导通时传统电流由 C 向 E；封装散热面电位请查具体型号。',spec:'VCE、IC、RθJC；热路和焊接材料依封装结构。'},
  termination:{n:'边缘终端',mat:'示例：多个 p 型护环及表面钝化',role:'缓和芯片边缘电场集中和表面应力；真实设计可能采用不同护环、场板或结终端延伸。本图不表示具体环数或互连。',spec:'VCES、漏电、边缘电场与湿热可靠性；不同于背面 n 型 FS 层。'}
};
const steps={
  block:{n:'关断阻断',gate:'VGE 在关断偏置',current:'正向 VCE 阻断',channel:'无反型沟道',summary:'C 高于 E，p 基区 / n⁻ 漂移区结反偏，耗尽区伸向漂移区后侧。场截止层使纵向电场较快衰减至零；此处忽略漏电。',details:'不画电子、空穴通路，表示理想阻断。边缘终端与背面 FS 分担不同的电场管理任务。'},
  rise:{n:'开通注入',gate:'VGE 上升并越过阈值',current:'IC 开始建立',channel:'n 型反型层建立',summary:'沟槽两侧硅形成反型沟道，电子从 E 注入漂移区；随后背面 p 型集电极向漂移区注入空穴。反向耗尽区随 VCE 下降而回缩。',details:'以正向开通的演变为例；实际桥臂还受负载、栅电荷、米勒效应和续流二极管换流影响。'},
  on:{n:'导通电导调制',gate:'VGE 充分正向驱动',current:'传统电流 C → E',channel:'沟道持续开放',summary:'电子沿 E → 漂移区，空穴由背侧 C → 漂移区及 E。双极载流子浓度上升，降低 n⁻ 漂移层电阻，使大电流下通态压降减小。',details:'VCE(sat) 不是 RDS(on)，需在指定 IC、VGE、Tj 下阅读；电导调制同时积累少子。'},
  fall:{n:'关断拖尾',gate:'驱动关断，沟道消失',current:'IC 尾流逐渐衰减',channel:'新电子沟道注入停止',summary:'MOS 沟道已关闭，漂移区的剩余电子与空穴尚未完全消失。VCE 恢复时耗尽区重建，部分载流子被电场扫出，部分复合，导致高 VCE 下仍有尾流。',details:'场截止与薄片、集电极注入/寿命联合优化可缩短存储电荷衰减；但实际 Eoff 和尾流长短必须查规定测试工况。'}
};
let inst=0;
const title=(key)=>'<title>'+esc(regionInfo[key].n)+'</title>';
const rg=(k,s)=>'<g class="igvt-part" data-igvt-region="'+k+'" role="button" tabindex="0" aria-label="'+esc(regionInfo[k].n)+'" aria-pressed="false">'+title(k)+s+'</g>';
const rect=(x,y,w,h,cls,rx=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" class="'+cls+'"/>';
const path=(d,cl)=>'<path d="'+d+'" class="'+cl+'"/>';
const txt=(x,y,s,cl='',anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="'+cl+'">'+esc(s)+'</text>';
function mark(id,k,d,cls){return '<path d="'+d+'" class="igvt-flow '+cls+'" marker-end="url(#'+id+'-'+k+')"/>'}
function carriers(coords,holes){return coords.map(([x,y])=>'<g class="igvt-carrier '+(holes?'hole':'electron')+'"><circle cx="'+x+'" cy="'+y+'" r="6"/><path d="M'+(x-3)+' '+y+'h6'+(holes?' M'+x+' '+(y-3)+'v6':'')+'"/></g>').join('')}
function defs(id){return '<defs><pattern id="'+id+'-dep" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2 2L2-2M0 8L8 0M6 10L10 6" stroke="#7066ab" stroke-width="1.1" opacity=".52"/></pattern>'+
  ['electron','hole','current','field'].map((k,i)=>'<marker id="'+id+'-'+k+'" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0L9 5L0 10Z" fill="'+['#006aab','#b52360','#bd5813','#6e56a1'][i]+'"/></marker>').join('')+'</defs>'}
function chip(id){
  // Activity geometry: two complete emitter/body sections sharing a representative gate trench.
  // The right edge is a separately identified generic termination portion, not counted as an active cell.
  let s=defs(id);
  s+=rg('drift',rect(43,93,383,207,'igvt-si-drift')+rect(43,93,383,207,'igvt-part-outline'));
  s+=rg('fieldstop',rect(43,300,383,20,'igvt-si-fs'));
  s+=rg('collectorP',rect(43,320,383,24,'igvt-si-pplus'));
  s+=rg('collector',rect(43,344,383,28,'igvt-metal'));
  s+=rg('body',rect(43,93,125,58,'igvt-si-body')+rect(226,93,112,58,'igvt-si-body'));
  s+=rg('implant',rect(126,93,42,23,'igvt-si-nplus')+rect(226,93,42,23,'igvt-si-nplus'));
  s+=rg('contact',rect(66,93,28,23,'igvt-si-pcontact')+rect(303,93,24,23,'igvt-si-pcontact'));
  s+=rg('emitter',rect(43,73,125,20,'igvt-metal')+rect(226,73,112,20,'igvt-metal')+
    path('M104 73V52H148 M280 73V52H246','igvt-terminal-wire'));
  s+=rg('oxide',rect(168,51,58,144,'igvt-oxide',5));
  s+=rg('gate',rect(177,54,40,132,'igvt-gate',4)+path('M197 54V30','igvt-terminal-wire'));
  // Gate oxide is visible and clickable around its perimeter.
  s+=rg('termination',rect(338,79,88,14,'igvt-passivation')+
    '<path d="M348 93v13q0 12 13 12t13-12V93M383 93v9q0 10 9 10t9-10v-9M410 93v6q0 8 6 8t6-8v-6" class="igvt-si-body"/>'+
    '<path d="M340 77H368M379 77H398M408 77H424" class="igvt-fieldplates"/>'+
    path('M338 64V165','igvt-term-divider'));
  s+=rg('channel','<path data-igvt-channel d="M164 116V164 M230 116V164" class="igvt-channel"/><path d="M164 116V164 M230 116V164" class="igvt-channel-hit"/>');
  s+='<g data-igvt-overlay pointer-events="none"></g>';
  s+='<g class="igvt-labels" pointer-events="none">'+
    txt(197,20,'G · 栅极','major')+txt(106,46,'E · 发射极','major')+txt(285,46,'E','major')+
    txt(104,87,'E 金属','small')+txt(284,87,'E 金属','small')+
    txt(81,108,'p⁺','doping')+txt(147,108,'n⁺','doping')+txt(247,108,'n⁺','doping')+txt(315,108,'p⁺','doping')+
    txt(95,140,'p 基区','doping')+txt(282,140,'p 基区','doping')+txt(197,109,'G','major')+
    txt(197,123,'绝缘栅','small')+txt(382,65,'边缘终端','small')+
    txt(195,211,'n⁻ 漂移区','layer')+txt(194,313,'n 场截止层','layer')+
    txt(195,336,'p⁺ 注入区','layer')+txt(197,363,'C · 集电极金属','major')+
    '</g>';
  s+='<g class="igvt-labels igvt-oxide-label" pointer-events="none">'+path('M226 58H234','igvt-leader')+txt(237,62,'栅氧','small','start')+'</g>';
  return '<svg class="igvt-chip" viewBox="24 0 418 385" role="group" aria-label="典型纵向沟槽栅场截止 IGBT 可选择剖面">'+s+'</svg>'
}
function overlays(id,state){
 const dep=(d)=>'<path d="'+d+'" fill="url(#'+id+'-dep)" stroke="#7b63a8" stroke-width="1.2" stroke-dasharray="5 4" opacity=".85"/>';
 if(state==='block')return dep('M43 151H158Q168 151 168 175V195H226V175Q226 151 236 151H338Q364 151 426 128V302L420 309H43Z')+
   mark(id,'field','M111 278V184','igvt-field')+mark(id,'field','M297 278V184','igvt-field')+
   txt(331,283,'电场↑','igvt-overlay-label')+txt(195,264,'耗尽区','igvt-overlay-label');
 if(state==='rise')return dep('M43 151H145Q152 176 168 179H226Q244 177 250 151H338L426 128V169Q398 159 338 182L269 194H120L43 177Z')+
   mark(id,'electron','M157 83V104H161V159Q159 177 127 199V278','igvt-electron')+
   mark(id,'hole','M257 330V248Q257 220 318 187V151L326 116V84','igvt-hole')+
   mark(id,'current','M30 350V92','igvt-current')+
   carriers([[127,220],[145,245],[111,265]],false)+carriers([[257,275],[277,242],[235,289]],true);
 if(state==='on')return mark(id,'electron','M157 81V104H161V156Q159 177 127 194V286','igvt-electron')+
   mark(id,'hole','M258 331V248Q258 218 318 187V151L326 116V81','igvt-hole')+
   mark(id,'current','M30 350V92','igvt-current')+
   carriers([[118,211],[142,227],[101,249],[145,257],[118,282],[160,282],[185,238],[214,277]],false)+
   carriers([[258,265],[271,231],[293,217],[237,240],[303,251],[285,279],[241,283],[191,272]],true);
 // MOS channel is physically gone; do not depict an E-to-drift injection arrow in turn-off.
 return dep('M43 151H161L168 195H226L233 151H338L426 127V216Q367 234 306 218T195 223T86 230L43 219Z')+
   mark(id,'electron','M128 239V287L154 328','igvt-electron igvt-residual')+
   mark(id,'hole','M258 289V245Q258 214 318 183V151L326 116V83','igvt-hole igvt-residual')+
   mark(id,'current','M30 350V92','igvt-current igvt-residual')+
   carriers([[100,245],[149,271],[190,249]],false)+carriers([[212,257],[253,280],[290,244]],true)+
   '<g class="igvt-recombine"><circle cx="195" cy="275" r="12" stroke-dasharray="3 2" fill="none"/><path d="M190 270l10 10m0-10l-10 10"/></g>'+txt(195,295,'复合','igvt-overlay-label');
}
const legend='<div class="igvt-legend"><span><i class="igvt-dot electron">−</i>电子及运动方向</span><span><i class="igvt-dot hole">+</i>空穴及运动方向</span><span><i class="igvt-dash"></i>传统端子电流方向</span><span><i class="igvt-hatch"></i>定性耗尽扩展</span><span><i class="igvt-greens"></i>反型沟道</span></div>';
function structure(id){
 return '<div class="igvt-module igvt-structure" data-igvt-structure><div class="igvt-intro"><strong>纵向场截止 FS + 沟槽栅（选择的一种元胞）</strong><span class="igvt-tag">定性结构图</span><p>FS 指背面电场设计；沟槽栅指前表面栅结构。两者是不同维度，可组合，但不可由 FS 推断所有型号的栅几何。</p></div>'+
 '<div class="igvt-stepbar" role="group" aria-label="IGBT 工作阶段">'+Object.entries(steps).map(([k,v],i)=>'<button type="button" class="igvt-step" aria-pressed="false" data-igvt-step="'+k+'"><b>0'+(i+1)+'</b><span>'+esc(v.n)+'</span></button>').join('')+'</div>'+
 '<div class="igvt-main">'+
 '<div class="igvt-board">'+chip(id)+legend+'<p class="igvt-caption">图层、载流子及耗尽区域均未按实际尺寸、空间电荷浓度或电场计算绘制；颜色表示类别。点选任意区层或下方名称查看物理作用。</p></div>'+
 '<div class="igvt-readside"><div class="igvt-note igvt-stage" aria-live="polite" data-igvt-stage></div>'+
 '<div class="igvt-regions" role="group" aria-label="可点选剖面区层">'+Object.entries(regionInfo).map(([k,v])=>'<button type="button" class="igvt-region-button" data-igvt-pick="'+k+'" aria-pressed="false">'+esc(v.n)+'</button>').join('')+'</div>'+
 '<div class="igvt-note igvt-region-note" aria-live="polite" data-igvt-region-note></div></div></div>'+
 '<p class="igvt-notice"><strong>反向续流不在这张普通 FS 裸芯片上发生。</strong> 普通 IGBT 无 MOSFET 式可额定反向续流的体二极管。带反并二极管的产品/模块由外部或共封二极管 E → C 导通；RC-IGBT 才有经过专门设计的同片反向通路。</p>'+
 cite('fs','carrier','term','nfs')+'</div>';
}
function schematicFrame(id,titleText,inner,view='0 0 400 250'){
 return '<svg class="igvt-schematic" viewBox="'+view+'" role="img" aria-label="'+esc(titleText)+'"><defs><marker id="'+id+'-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L7 3.5L0 7Z" fill="currentColor"/></marker><marker id="'+id+'-flow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8Z" fill="#bd5813"/></marker></defs>'+inner+'</svg>';
}
const dot=(x,y)=>'<circle class="igvt-joint" cx="'+x+'" cy="'+y+'" r="3.3"/>';
const port=(x,y)=>'<circle class="igvt-port" cx="'+x+'" cy="'+y+'" r="4"/>';
function modelPNP(id){
 let a=path('M241 29V65L208 95M208 122L241 151V221','igvt-wire')+
  path('M208 80V138 M208 109H130V139','igvt-wire')+
  '<path d="M233 72L216 88" class="igvt-wire" marker-end="url(#'+id+'-arrow)"/>'+
  // Internal n-channel device: MOS drain connects to internal PNP base, MOS source to external E.
  path('M130 139V153H116 M116 194H130V221H241 M116 151V162 M116 172V180 M116 188V196 M104 150V197 M104 173H39','igvt-wire')+
  path('M241 221V238','igvt-wire')+dot(241,221)+dot(130,109)+port(241,29)+port(241,238)+port(39,173)+
  txt(255,19,'C · 集电极','igvt-circuit-label','start')+txt(252,245,'E · 发射极','igvt-circuit-label','start')+
  txt(32,157,'G','igvt-circuit-label')+txt(279,92,'PNP','igvt-circuit-label')+
  txt(86,218,'n-MOS','igvt-circuit-label')+txt(152,96,'B（内部漂移区）','igvt-circuit-small')+
  txt(263,66,'p⁺ 注入端','igvt-circuit-small','start')+txt(270,154,'p 基区端','igvt-circuit-small','start')+
  '<path d="M344 38V199" class="igvt-current-symbol" marker-end="url(#'+id+'-flow)"/>'+
  txt(355,124,'Iᴄ','igvt-current-text','start');
 return schematicFrame(id,'NMOS 控制内部 PNP 的简化等效电路，门极 G、集电极 C、发射极 E',a)
}
function reverseCircuit(id){
 let a=path('M187 25V61L161 88 M161 136L187 158V216 M161 82V97 M161 106V119 M161 128V142 M147 78V146 M147 112H67','igvt-wire')+
 '<path d="M183 66L166 84M165 139L183 155" class="igvt-wire" marker-end="url(#'+id+'-arrow)"/>'+
 path('M187 61H278V104 M278 142V158H187','igvt-wire')+
 '<polygon points="261,132 295,132 278,105" class="igvt-diode-symbol"/>'+path('M257 104H299 M278 132V142','igvt-wire')+
 dot(187,61)+dot(187,158)+port(187,25)+port(187,216)+port(67,112)+
 txt(187,14,'C','igvt-circuit-label')+txt(187,237,'E','igvt-circuit-label')+txt(50,116,'G','igvt-circuit-label')+
 txt(237,91,'IGBT','igvt-circuit-small')+txt(306,95,'K','igvt-circuit-small','start')+txt(306,148,'A','igvt-circuit-small','start')+
 '<path d="M337 170V50" class="igvt-current-symbol" marker-end="url(#'+id+'-flow)"/>'+
 txt(344,116,'Iᶠ','igvt-current-text','start')+txt(278,185,'FWD（另一路）','igvt-circuit-small');
 return schematicFrame(id,'普通 IGBT 加外置或共封反并二极管，二极管阳极 E 阴极 C，传统反向电流 E 到 C',a)
}
function equivalent(id){
 return '<div class="igvt-module igvt-equivalent"><div class="igvt-diagram-grid">'+
 '<figure class="igvt-figure"><h3>正向：MOS 栅控制 PNP</h3>'+modelPNP(id+'-pnp')+'<figcaption>简化物理等效。<b>C</b> 对应 PNP 发射极，<b>E</b> 同时连接 PNP 集电极与 NMOS 源极；内部 n 型漂移区节点同时为 PNP 基极与 NMOS 漏极。G 控制反型沟道；等效模型不代表实际元胞尺寸。</figcaption></figure>'+
 '<figure class="igvt-figure"><h3>反向：独立续流器件</h3>'+reverseCircuit(id+'-rev')+'<figcaption>图示外部或共封 FWD，阳极接 E、阴极接 C；E 电位高于 C 且满足正向导通时，续流走 FWD。普通 FS 器件不可假定自身有 MOSFET 式体二极管。STGW40H120DF2 的规格书符号明确带反并二极管。</figcaption></figure></div>'+
 '<div class="igvt-notice"><b>简化模型有哪些局限？</b> 漂移区载流子存储、CGE/CGC/CCE 的非线性、互连寄生、电场与热效应均未用常数模型假定。p⁺/n⁻/p/n⁺ 结构形成寄生 PNPN；E 与 p 基区低阻短接抑制寄生 NPN 触发，并非保证全工况不会闩锁。</div>'+
 cite('carrier','model','nfs')+'</div>';
}
function axes(id,xl,yl,inner){
 return '<svg class="igvt-chart" viewBox="0 0 325 218" role="img" aria-label="'+esc(id)+'">'+
 '<g class="igvt-axes"><path d="M40 25V178H305M36 37l4-12 4 12 M292 174l13 4-13 4"/></g>'+
 txt(15,25,yl,'igvt-axis-label','start')+txt(304,199,xl,'igvt-axis-label','end')+inner+
 '</svg>';
}
function characteristics(){
 // Three conceptual graph cards intentionally omit all scales and data points from real parts.
 const field=axes('阻断时电场随纵向深度变化的定性示意','深度 →','|E|',
  '<rect x="40" y="34" width="187" height="144" class="igvt-chart-drift"/><rect x="227" y="34" width="25" height="144" class="igvt-chart-fs"/><rect x="252" y="34" width="38" height="144" class="igvt-chart-p"/>'+
  path('M40 47L227 125L250 178H290','igvt-curve igvt-curve-field')+
  path('M227 34V178 M252 34V178','igvt-guide')+
  txt(120,48,'n⁻ 漂移层','igvt-chart-label')+txt(239,24,'FS','igvt-chart-label')+txt(272,48,'p⁺','igvt-chart-label')+
  txt(210,105,'缓慢下降','igvt-chart-label')+txt(232,151,'陡降','igvt-chart-label','end'));
 const output=axes('IGBT输出特性的定性示意，不对应实测数值','VCE →','IC',
  '<path d="M40 178H68C90 178 102 145 104 130C110 77 150 52 294 47" class="igvt-curve igvt-curve-field"/>'+
  '<path d="M40 178H73C95 178 110 147 117 136C132 108 176 93 294 90" class="igvt-curve igvt-curve-amber"/>'+
  '<path d="M40 178H79C103 178 118 166 128 154C149 134 200 127 294 125" class="igvt-curve igvt-curve-gray"/>'+
  path('M40 114H294 M109 114V178 M144 114V178','igvt-guide')+
  '<circle cx="109" cy="114" r="4" class="igvt-chart-dot"/><circle cx="144" cy="114" r="4" class="igvt-chart-dot"/>'+
  txt(44,107,'指定 IC','igvt-chart-label','start')+txt(295,39,'较高 VGE','igvt-chart-label','end')+
  txt(296,119,'较低 VGE','igvt-chart-label','end')+txt(126,190,'VCE(sat)','igvt-chart-label'));
 const tail=axes('IGBT关断时高VCE与残余IC尾流重叠的机理示意','时间 →','相对趋势',
  '<rect x="151" y="35" width="137" height="143" class="igvt-overlap"/>'+
  path('M40 69H104Q121 69 135 110L151 148Q193 164 235 173T290 178','igvt-curve igvt-curve-amber')+
  path('M40 161H99Q126 161 145 47H294','igvt-curve igvt-curve-field')+
  path('M151 35V178','igvt-guide')+
  txt(92,61,'IC','igvt-chart-label')+txt(282,42,'VCE','igvt-chart-label')+txt(222,123,'电流尾流','igvt-chart-label')+
  txt(224,95,'高压+余流','igvt-chart-label'));
 return '<div class="igvt-module"><p class="igvt-notice"><b>以下是只用于理解原理的定性图。</b> 没有真实刻度、没有输入或求解，也不是 ST 型号实测曲线。实际参数及其测试条件请在本页原厂特性资料读取。</p>'+
 '<div class="igvt-diagram-grid igvt-curve-grid"><figure class="igvt-figure"><h3>场截止的纵向电场</h3>'+field+'<figcaption>p 基区/n⁻ 结邻近区域场强较大；低掺杂漂移区内下降较慢，FS 较高掺杂区加快衰减，阻断电场可在背侧结束。不表示实际峰值、厚度或边缘分布。</figcaption></figure>'+
 '<figure class="igvt-figure"><h3>通态压降与栅压</h3>'+output+'<figcaption>在指定 IC、VGE、Tj 条件读 VCE(sat)。结注入与漂移区电导调制引起的通态特性不同于纯电阻，不能以一个恒定 RDS(on) 代替。</figcaption></figure>'+
 '<figure class="igvt-figure"><h3>少子存储与尾流</h3>'+tail+'<figcaption>关断后漂移区仍有余载流子，IC 下降较慢且 VCE 已恢复较高，形成一部分关断能量 Eoff。两个纵向量独立缩放，仅表示重叠关系，不表示时间或幅值大小。</figcaption></figure></div>'+
 cite('nfs','model','tail')+'</div>';
}
export function mountIGBTVisual(host,{section='all'}={}){
 if(!host||!['all','structure','equivalent','characteristics'].includes(section)) return ()=>{};
 const id='igvt-'+(++inst);
 const wrapper=document.createElement('div');wrapper.className='igvt-root';
 if(section==='all'||section==='structure')wrapper.insertAdjacentHTML('beforeend',structure(id));
 if(section==='all'||section==='equivalent')wrapper.insertAdjacentHTML('beforeend',equivalent(id));
 if(section==='all'||section==='characteristics')wrapper.insertAdjacentHTML('beforeend',characteristics());
 host.replaceChildren(wrapper);
 const root=wrapper.querySelector('[data-igvt-structure]');
 if(!root)return ()=>wrapper.remove();
 const choose=(key)=>{
  const v=regionInfo[key];if(!v)return;
  root.querySelectorAll('[data-igvt-region],[data-igvt-pick]').forEach(el=>{
   const selected=(el.dataset.igvtRegion||el.dataset.igvtPick)===key;
   el.setAttribute('aria-pressed',String(selected));el.classList.toggle('igvt-selected',selected);
  });
  root.querySelector('[data-igvt-region-note]').innerHTML='<strong>'+esc(v.n)+'</strong><dl><dt>结构</dt><dd>'+esc(v.mat)+'</dd><dt>物理作用</dt><dd>'+esc(v.role)+'</dd><dt>相关参数与可靠性</dt><dd>'+esc(v.spec)+'</dd></dl>';
 };
 const stage=(key)=>{
  const v=steps[key];if(!v)return;
  root.querySelectorAll('[data-igvt-step]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.igvtStep===key)));
  root.querySelector('[data-igvt-channel]').classList.toggle('igvt-channel-on',key==='rise'||key==='on');
  root.querySelector('[data-igvt-overlay]').innerHTML=overlays(id,key);
  root.querySelector('[data-igvt-stage]').innerHTML='<strong>'+esc(v.n)+'</strong><div class="igvt-stage-facts"><span>'+esc(v.gate)+'</span><span>'+esc(v.channel)+'</span><span>'+esc(v.current)+'</span></div><p>'+esc(v.summary)+'</p><p class="igvt-caption">'+esc(v.details)+'</p>';
 };
 const clicked=e=>{const x=e.target.closest('[data-igvt-step],[data-igvt-pick],[data-igvt-region]');if(!x||!root.contains(x))return;if(x.dataset.igvtStep)stage(x.dataset.igvtStep);else choose(x.dataset.igvtPick||x.dataset.igvtRegion)};
 const keydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg [data-igvt-region]')){e.preventDefault();choose(e.target.dataset.igvtRegion)}};
 root.addEventListener('click',clicked);root.addEventListener('keydown',keydown);
 stage('block');choose('fieldstop');
 return ()=>{root.removeEventListener('click',clicked);root.removeEventListener('keydown',keydown);wrapper.remove()};
}
