// Circuit diagrams are topology-specific teaching models. No parameter values are implied.
const descriptions={
 sw:['门控理想触点','仅表示栅极控制沟道开闭；增强型零栅压开、耗尽型零栅压闭。理想开关模式才省略损耗和体二极管；其他模式按图保留独立支路。','VGS(th)','channel'],
 rds:['RDS(on) · 导通电阻','导通的沟道、漂移区、衬底及接触形成等效电阻。必须使用对应温度、栅压和电流条件。','RDS(on)','channel'],
 diode:['体二极管','PN 结反向续流通道；N 沟道阳极接 S、阴极接 D，P 沟道方向相反。可能与第三象限沟道同时导电。','Qrr','diode'],
 rg:['Rg · 内/外栅阻','栅回路阻抗决定栅电流、开关时间及振荡衰减。驱动输出阻抗与外栅电阻需分开。','Qg','gate'],
 cgs:['Cgs · 栅源电容','主要为栅极与源体/沟道的耦合；Ciss=Cgs+Cgd（相应测试条件）。','Ciss','oxide'],
 cgd:['Cgd · 栅漏电容','米勒耦合，Crss=Cgd。实际值随漏源电压强烈变化，不能把单点值当常数。','Crss','gate'],
 cds:['Cds · 漏源电容','主要来自反偏结及场结构；Coss=Cds+Cgd。换流电荷按曲线积分。','Coss','drift'],
 lg:['Lg · 栅极电感','栅引线和回路寄生；与栅电容形成振荡。','VGS','gate'],
 ld:['Ld · 漏极电感','漏极走线、键合与封装的等效串联电感。在关断 di/dt 时导致过冲。','VDS','drain'],
 ls:['Ls · 源极电感','源极封装及 PCB 回路等效电感，也是功率回路的一部分。','VDS','source'],
 cs:['公共源极电感 Lcs','功率回路与驱动回路共享的那一段源极电感，诱导压降改变实际 VGS，符号随电流参考方向；本图驱动回路将 Ls 等效为共享的一段 Lcs。Kelvin 源可减小该共享量。','VGS','source'],
 driver:['驱动器','等效推拉输出，拉电流与灌电流可不同。图示不含高边供电或隔离，不代表具体 IC。','Qg','gate'],
 rjc:['RθJC','稳态结到壳的热阻，需区分顶部和底部热路径/原厂测量条件。','RθJC','substrate'],
 rca:['RθCA','壳到环境的系统热阻：散热器、界面材料、板和气流共同决定。','RθJA','substrate'],
 cj:['Cθ · 热容','单时间常数 Foster 结壳等效，与 RθJC 并联；不是某个真实物理层的热容。热瞬态应按原厂 ZθJC，外部散热动态不可用此一阶图直接拟合。','ZθJC','substrate']
};
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wire=d=>'<path class="eq-wire" d="'+d+'"/>';
const text=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+E(s)+'</text>';
const dot=(x,y)=>'<circle class="eq-junction" cx="'+x+'" cy="'+y+'" r="3"/>';
const part=(id,path,lbl,x,y,anchor)=>'<g data-eq-part="'+id+'" role="button" tabindex="0" aria-label="'+E(descriptions[id][0])+'"><title>'+E(descriptions[id][0])+'</title><path class="eq-hit" d="'+path+'"/><path class="eq-component" d="'+path+'"/>'+text(x,y,lbl,anchor)+'</g>';
// Explicit lead endpoints: the SVG path must touch the wires on both sides.
// Teaching resistors and inductors preserve electrical nodes, not physical dimensions.
const resistorV=(x,y0,y1)=>{const dz=(y1-y0-12)/6;return 'M'+x+' '+y0+'v6l-6 '+dz+' 12 '+dz+' -12 '+dz+' 12 '+dz+' -12 '+dz+' 6 '+dz+'v6'};
const resistorH=(x0,x1,y)=>{const dx=(x1-x0-16)/6;return 'M'+x0+' '+y+'h8l'+dx+' -6 '+dx+' 12 '+dx+' -12 '+dx+' 12 '+dx+' -12 '+dx+' 6h8'};
const capV=(x,y)=>'M'+x+' '+(y-26)+'v20m-12 0h24m-24 12h24m-12 0v20';
const coilV=(x,y0,y1)=>{const h=(y1-y0-8)/3;return 'M'+x+' '+y0+'v4'+('q10 '+h/2+' 0 '+h).repeat(3)+'v4'};
const coilH=(x0,x1,y)=>{const w=(x1-x0-8)/3;return 'M'+x0+' '+y+'h4'+('q'+w/2+' -12 '+w+' 0').repeat(3)+'h4'};
function diode(x,ym,p){const normal='M'+x+' '+(ym-31)+'v21m-12 0h24M'+(x-11)+' '+(ym+10)+'l11 -20 11 20z M'+x+' '+(ym+10)+'v21';return p?'M'+x+' '+(ym-31)+'v21m-11 0l11 20 11 -20zM'+(x-12)+' '+(ym+10)+'h24M'+x+' '+(ym+10)+'v21':normal}
const modes=[['ideal','理想开关'],['static','静态导通模型'],['dynamic','动态电容模型'],['package','封装寄生模型'],['driver','驱动回路模型'],['thermal','热阻网络']];
function thermalDiagram(){
 return text(168,20,'功耗 Pchip 注入热节点')+wire('M168 24V54')+dot(168,43)+text(180,37,'Tj','start')+
 part('rjc',resistorV(168,54,114),'RθJC',184,88,'start')+wire('M168 114V133H256V117M256 65V43H168')+dot(168,133)+text(181,130,'Tc','start')+part('cj',capV(256,91),'Cθ 等效',276,97,'start')+
 part('rca',resistorV(168,144,204),'RθCA',184,178,'start')+wire('M168 133V144M168 204V220M151 220H185M158 225H178M165 230H171')+text(194,225,'Ta 环境','start')+text(168,254,'单阶 Foster 结壳等效 + 稳态外部热阻');
}
export function equivalentMarkup(id,mode,parasitic=true){
 if(mode==='thermal')return thermalDiagram();
 const p=id==='M05',dep=id==='M06',dyn=mode==='dynamic'||mode==='package'||mode==='driver',pkg=parasitic&&(mode==='package'||mode==='driver'),drive=mode==='driver';
 const C=282,U=414,X=222,YD=47,YS=216,G=132;
 let s=text(C,13,'D 外端')+text(C,271,'S 外端');
 if(pkg){s+=part('ld',coilV(C,18,YD),'Ld',310,30,'start')+part(drive?'cs':'ls',coilV(C,YS,259),drive?'Lcs（共源）':'Ls',310,242,'start');}
 else{s+=wire('M282 18V47M282 216V259')}
 if(mode==='ideal'){
  s+=wire('M282 47V102M282 162V216')+part('sw',dep?'M282 102V162':'M282 102L302 150M282 162V154','理想触点',309,133,'start');
 }else if(mode==='static'){
  s+=wire('M282 47V102M282 162V216')+part('rds',resistorV(C,102,162),'RDS(on)',298,136,'start');
 }else{
  // RDS(on) is meaningful only when the gate-controlled switch is closed.
  s+=wire('M282 47V74M282 112V120M282 181V216')+
  part('sw',dep?'M282 74V112':'M282 74L294 103M282 112V108','可控',302,87,'start')+
  part('rds',resistorV(C,120,181),'RDS(on)',298,150,'start');
 }
 if(mode!=='ideal'){
  s+=wire('M282 47H414V101M414 163V216H282')+part('diode',diode(U,G,p),'体二极管',440,96,'end')+dot(C,YD)+dot(C,YS);
 }
 // Capacitors join gate/drain/source internal nodes and remain present with the switch open.
 if(dyn&&parasitic){
  s+=wire('M222 47H282M222 47V66M222 118V132M222 132V144M222 196V216H282');
  s+=part('cgd',capV(X,92),'Cgd',205,95,'end')+part('cgs',capV(X,170),'Cgs',205,174,'end');
  s+=wire('M282 47H363V106M363 158V216H282')+part('cds',capV(363,G),'Cds',375,135,'start')+dot(363,YD)+dot(363,YS)+dot(X,G);
 }
 const dashed=mode==='static'?'<path d="M222 132H257" stroke="currentColor" opacity=".65" stroke-dasharray="5 5" fill="none"/><text x="243" y="121" text-anchor="middle">已导通</text>':mode==='ideal'?'<path d="M222 132H272" stroke="currentColor" opacity=".65" stroke-dasharray="5 5" fill="none"/><text x="248" y="121" text-anchor="middle">控制</text>':'<path d="M222 132H247V93H272" stroke="currentColor" opacity=".65" stroke-dasharray="4 4" fill="none"/><text x="251" y="84" text-anchor="middle">控制</text>';
 s+=dashed;
 if(drive){
  const neg=p||dep,sign=neg?'M39 126h10 M39 139h10 M44 134v10':'M39 126h10 M44 121v10 M39 139h10';
  s+=part('driver','M44 110V117 M44 147V158 M44 117 A15 15 0 1 1 43.9 117z '+sign,dep?'负压关断':p?'负压开通':'驱动等效',44,104);
  s+=wire(pkg?'M44 110H68V132H74':'M44 110H74V132H120')+wire('M44 158V259H282');
  if(pkg)s+=dot(C,259);
 }else{s+=text(19,136,'G','start')+wire(pkg?'M35 132H74':'M35 132H120');}
 if(mode==='ideal'){s+=wire('M120 132H222');}
 else if(pkg){s+=part('lg',coilH(74,130,G),'Lg',102,114)+wire('M130 132H138')+part('rg',resistorH(138,206,G),'Rg',172,114)+wire('M206 132H222');}
 else{s+=part('rg',resistorH(120,188,G),'Rg',154,114)+wire('M188 132H222');}
 if(mode==='static')s+=text(282,232,'沟道已导通');
 return s;
}
export function mountEquivalent(host,{id='M01'}={}){
 let mode='dynamic',parasitic=true,active='cgd';
 host.innerHTML='<div class="mos-equivalent"><div class="row eq-buttons">'+modes.map(([k,l])=>'<button data-eq-mode="'+k+'">'+l+'</button>').join('')+'<label><input type="checkbox" data-eq-parasitic checked>显示寄生参数</label></div><svg viewBox="0 0 460 275" class="eq-svg" role="group" aria-label="可点选 MOSFET 等效电路"></svg><div data-eq-info class="callout"></div><p class="caption" data-eq-note></p></div>';
 const $=s=>host.querySelector(s),svg=$('svg');
 const info=(k,fire=true)=>{if(!descriptions[k])return;active=k;const [name,meaning,symbol,region]=descriptions[k];$('[data-eq-info]').innerHTML='<strong>'+E(name)+'</strong><p>'+E(meaning)+'</p><p class="caption">关联参数：'+E(symbol)+'，点选联动剖面与曲线。</p>';host.querySelectorAll('[data-eq-part]').forEach(x=>x.classList.toggle('eq-selected',x.dataset.eqPart===k));if(fire)document.dispatchEvent(new CustomEvent('mosfet-highlight',{bubbles:true,detail:{symbol,region,source:'equivalent'}}));};
 const render=()=>{svg.innerHTML=equivalentMarkup(id,mode,parasitic);host.querySelectorAll('[data-eq-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.eqMode===mode)));$('[data-eq-parasitic]').disabled=mode==='thermal'||mode==='ideal'||mode==='static';const state=id==='M06'?'耗尽型 N 沟道 VGS=0 默认导通。':id==='M05'?'P 沟道高边应以 S 为驱动参考，负 VGS 导通；本通用驱动路径仅用于理解寄生，不给出驱动 IC 接法。':'增强型 N 沟道 VGS=0 默认截止。';$('[data-eq-note]').textContent=state+(mode==='ideal'?' 仅示零栅压默认触点，省略实际导通损耗、体二极管和寄生。':mode==='static'?' 静态模型假定沟道已经导通，不用于截止。':mode==='thermal'?' 单阶 Foster 结壳支路加稳态外部热阻，仅演示热阻节点关系；实际瞬态请用厂商 ZθJC/多阶模型。':mode==='driver'?' 驱动器以 S 外端为参考；有寄生时 Ls 全部作为共享 Lcs 的一种简化情形。触点表示零栅压默认状态，并不求解瞬态。':' 触点表示零栅压默认状态，控制沟道支路；体二极管及开启的寄生电容为独立支路。')+(id==='M07'?' 横向器件体区、衬底及反向路径依具体结构；本例源体短接，不代表所有 RF LDMOS。':'')+' 教学电路不是原厂 SPICE。 ';const ref=document.createElement('a');ref.href=mode==='thermal'?'https://www.infineon.com/assets/row/public/documents/60/42/infineon-thermal-equivalent-circuit-models-applicationnotes-en.pdf':'https://www.ti.com/lit/an/slvae38a/slvae38a.pdf';ref.target='_blank';ref.rel='noopener';ref.textContent=mode==='thermal'?'Infineon · 热等效网络':'TI · MOSFET 驱动回路与寄生模型';$('[data-eq-note]').append(ref);const existing=svg.querySelector('[data-eq-part="'+active+'"]');active=existing?active:svg.querySelector('[data-eq-part]')?.dataset.eqPart;info(active,false)};
 const click=e=>{const b=e.target.closest('[data-eq-mode],[data-eq-part]');if(!b||!host.contains(b))return;if(b.dataset.eqMode){mode=b.dataset.eqMode;render()}else info(b.dataset.eqPart);};const change=e=>{if(e.target.matches('[data-eq-parasitic]')){parasitic=e.target.checked;render()}};
 const keys=e=>{if(e.target.matches('[data-eq-part]')&&['Enter',' '].includes(e.key)){e.preventDefault();info(e.target.dataset.eqPart)}};
 const link=e=>{const {source,symbol,region}=e.detail||{};if(source==='equivalent')return;const visible=Object.entries(descriptions).filter(([k])=>svg.querySelector('[data-eq-part="'+k+'"]'));const match=visible.find(([,d])=>d[2]===symbol)||visible.find(([,d])=>d[3]===region);if(match)info(match[0],false)};
 host.addEventListener('click',click);host.addEventListener('change',change);host.addEventListener('keydown',keys);document.addEventListener('mosfet-highlight',link);render();
 return()=>{host.removeEventListener('click',click);host.removeEventListener('change',change);host.removeEventListener('keydown',keys);document.removeEventListener('mosfet-highlight',link)};
}
