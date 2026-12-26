import {defaults,specs,solveSwitching} from './switching-math.mjs';
import {getModel} from './data.mjs';
export {solveSwitching} from './switching-math.mjs';
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=x=>Number.isFinite(x)?Number(x.toPrecision(5)).toString():'—',ns=x=>fmt(x*1e9);
const row=(r,k,cond=()=>true)=>(r[k]??[]).find(cond),finite=(r,key)=>Number.isFinite(r?.[key]);
function source(r,k,mode){return k+(mode==='typ'?' 典型值':' 上限')+' · '+r.testConditions+' · '+r.temperature+' · p.'+r.page}
export function referenceInputs(model){
 const value={...defaults},basis={},r=model?.parameters??{},q=row(r,'Qg'),gd=row(r,'Qgd',x=>x.testConditions===q?.testConditions&&x.temperature===q?.temperature);
 const mode=finite(q,'typ')&&finite(gd,'typ')?'typ':finite(q,'max')&&finite(gd,'max')?'max':null;
 const s=q?.testConditions??'',bus=Number(s.match(/(?:VDS|VDD)=\s*([0-9.]+)\s*V/)?.[1]),load=Number(s.match(/ID=\s*([0-9.]+)\s*A/)?.[1]),vg=Number(s.match(/VGS\s*0\s*→\s*([0-9.]+)\s*V/)?.[1]);
 if(!(mode&&[bus,load,vg].every(Number.isFinite)&&q.temperature==='Tj=25°C'))return {value,basis,matched:false};
 function set(k,x,b){value[k]=x;basis[k]=b}
 set('qg',q[mode],source(q,'Qg',mode));set('qgd',gd[mode],source(gd,'Qgd',mode));
 for(const[k,x]of[['bus',bus],['load',load],['vgOn',vg],['qRefVds',bus],['qRefVgs',vg],['plateauRefI',load],['tj',25]])set(k,x,'栅电荷原厂参考条件：'+s+'；'+q.temperature);
 const vp=row(r,'Vplateau',x=>x.testConditions===s&&x.temperature===q.temperature&&finite(x,'typ'));if(vp)set('plateau',vp.typ,source(vp,'Vplateau','typ'));
 const vt=row(r,'VGS(th)',x=>x.temperature==='Tj=25°C'&&finite(x,'typ'));if(vt)set('vth25',vt.typ,source(vt,'VGS(th)','typ')+'；小电流阈值，仅用于等效门槛');
 const rd=row(r,'RDS(on)',x=>x.temperature==='Tj=25°C'&&Number(x.testConditions.match(/VGS=\s*([0-9.]+)\s*V/)?.[1])===vg&&Number(x.testConditions.match(/ID=\s*([0-9.]+)\s*A/)?.[1])===load);
 if(rd&&finite(rd,'typ'))set('rdson25',rd.typ,source(rd,'RDS(on)','typ'));else if(rd&&finite(rd,'max'))set('rdson25',rd.max,source(rd,'RDS(on)','max'));
 const rg=row(r,'Rg',x=>x.temperature==='Tj=25°C'&&finite(x,'typ'));if(rg)set('rInternal',rg.typ,source(rg,'Rg','typ'));
 return {value,basis,matched:true,mode};
}
const traces=[['vgs','VGS','V','#2989d9'],['ig','IG','A','#df9144'],['vds','VDS','V','#9769d1'],['id','ID','A','#0ca575'],['p','p端','W','#d45555']];
const circuit='<svg class="dpt-circuit" viewBox="0 0 480 240" role="img" aria-label="感性负载半桥双脉冲，负载电感跨接母线正和低侧DUT漏极开关点">'+
 '<g class="wire"><path d="M62 25H410M62 205H410M62 25V93M62 125V205M46 93H78M52 105H72M62 105V125 M166 25V49q-18 8 0 16q-18 8 0 16q-18 8 0 16q-18 8 0 16V127H300 M300 25V54M300 104V127M300 127V137M300 25H362V61M362 101V127H300 M300 54V66M300 92V104 M289 67L311 91M275 67H281V88 M300 137V149M300 175V187M289 150L311 174M275 152H281V173M300 187V205 M362 61V70M350 70H374M350 91L362 72L374 91ZM362 91V101 M300 127H362V143M362 183V205H300M362 143V152M350 152H374M350 173L362 154L374 173ZM362 173V183 M214 161H275M214 147V175M194 175H214M194 147H214M194 147V175"/><circle cx="166" cy="25" r="3.5" fill="currentColor"/><circle cx="300" cy="25" r="3.5" fill="currentColor"/><circle cx="300" cy="127" r="4" fill="currentColor"/></g>'+
 '<path data-route="on" class="route" d="M62 25H166V127H300V205H62"/><path data-route="free" class="route free" d="M166 25V127H362V25H166"/><g><text x="80" y="85">Vbus</text><text x="186" y="80">Lload</text><text x="250" y="119">SW</text><text x="379" y="83">D_H</text><text x="312" y="47">QH OFF</text><text x="311" y="147">DUT</text><text x="379" y="165">D_L</text><text x="178" y="139">驱动 G</text><text x="47" y="229">IL：母线正 → L → SW；低侧通道或上侧续流</text></g></svg>';
function refTable(m){
 if(!m)return '';
 return '<details><summary>本型号原厂参考值、测试条件与页码</summary>'+['VDS','Qg','Qgd','Vplateau','VGS(th)','RDS(on)','Rg'].map(k=>{
  const rs=m.parameters?.[k]??[];
  return rs.length?rs.map(x=>'<div class="dpt-ref"><b>'+E(k)+' · '+[['min','最小'],['typ','典型'],['max','最大']].filter(([z])=>finite(x,z)).map(([z,l])=>E(l+' '+x[z])).join(' / ')+' '+E(x.unit)+'</b><small>'+E(x.testConditions+'；'+x.temperature)+'；<a target="_blank" rel="noopener noreferrer" href="'+E(x.sourceURL)+'">原厂 p.'+E(x.page)+'</a></small></div>').join(''):'<p class="dpt-ref">'+E(k)+'：缺失原厂已核对数据，保持未知。</p>';
 }).join('')+'</details>';
}
export function mountSwitching(host,{id='M01',model=null}={}){
 if(!host)return ()=>{};
 if(!document.querySelector('link[data-mos-dpt-css]')){const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./switching.css',import.meta.url).href;link.dataset.mosDptCss='true';document.head.append(link)}
 const unsupported=['M05','M06'].includes(id),part=unsupported?null:typeof model==='string'?getModel(model):model;
 let initial=referenceInputs(part),v={...initial.value},basis={...initial.basis},m=null,time=0,zoom='on',playing=false,speed=1,frame=0,last=0,disposed=false,chart=null,observer;
 const root=document.createElement('div');root.className='mos-dpt';
 root.innerHTML='<p class="dpt-note"><b>感性负载半桥双脉冲实验 · N 沟道增强型低侧 DUT</b><br>'+
 (unsupported?'当前条目为'+(id==='M05'?'P 沟道增强型，需要相反驱动极性及高侧拓扑':'N 沟道耗尽型（零栅压常开，负栅压关断）')+'；以下仅演示 N 沟道增强型对照，<strong>不代表本条器件的定量结果</strong>。':'第一脉冲为电感储能，随后高侧二极管续流；第二次开通/关断用于观察感性硬换流。')+'</p>'+
 (part?'<p class="dpt-note">当前型号：<b>'+E(part.id||part.label)+'</b>。'+(initial.matched?'已取同一原厂测试条件 Qg/Qgd '+(initial.mode==='typ'?'典型值':'各自上限（组合为工程假设，非同一实测曲线）')+'及可核对字段。':'缺少同条件电荷数据对。')+' 其余输入逐项标记为教学假设；不代表厂家保证或真实器件瞬态模型。</p>':'<p class="caption">全部缺省输入均为教学假设，不代表具体型号。</p>')+refTable(part)+
 '<div class="dpt-bar"><button data-wave-jump>跳到同步波形</button><button data-default>重置教学输入</button>'+(part&&initial.matched?'<button data-reference>恢复本型号参考条件</button>':'')+'</div>'+
 '<details open><summary>测试工况与电感负载</summary><div class="dpt-fields" data-fields="operating"></div></details><details open><summary>驱动、栅电荷及温度假设</summary><div class="dpt-fields" data-fields="drive"></div></details>'+
 '<p class="dpt-warn" data-error role="alert" hidden></p><div data-content>'+
 '<div class="dpt-grid"><div>'+circuit+'<p class="caption">绿=低侧沟道，橙=高侧续流；两路同亮表示电流分配。</p></div><div class="dpt-stageinfo"><b data-stage-title></b><p data-stage-detail></p><div class="dpt-cards" data-now></div></div></div>'+
 '<div class="dpt-bar"><button data-play>播放</button><button data-prev>← 上一步</button><button data-next>下一步 →</button><button data-reset>复位时间</button><label>播放速度 <select data-speed><option value=".25">0.25×</option><option value=".5">0.5×</option><option selected value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label></div>'+
 '<div class="dpt-bar" aria-label="波形时间视图"><button data-zoom="all">完整双脉冲</button><button data-zoom="on">第二次开通细节</button><button data-zoom="off">第二次关断细节</button></div>'+
 '<svg class="dpt-wave" data-waves role="img" aria-label="VGS、IG、VDS、ID、瞬时端口功率同步波形"></svg><input type="range" class="dpt-slider" data-scrub min="0" max="10000" value="0" aria-label="同步波形时间游标"><p class="caption">ID 图虚线为负载 IL；p端=VDS·ID，含寄生电感的一阶端口尖峰，不能直接作为器件热损耗。点击波形或拖动游标同步定位；纳秒阶段请切换开通或关断细节。</p>'+
 '<details><summary>阶段时间表（点击定位）</summary><div class="dpt-timeline" data-timeline></div></details><h3>第二脉冲计算摘要</h3><div class="dpt-cards" data-summary></div><div data-warnings></div>'+
 '<details><summary>计算公式、参考条件与限制</summary><p>Cg,eq=(Qg,ref−Qgd,ref)/VGS,ref；Cgd,eq=Qgd,ref/VDS,ref；Qgd,实际=Cgd,eq·ΔVDS。开/关总栅阻分别含驱动输出阻抗、外置栅阻与内栅阻。非米勒 VGS=Vdrv+(V初−Vdrv)e^(−t/RgCg)；IG=(Vdrv−VGS)/Rg。平台时长 ΔQg/|IG|，平台随 ID 与 Tj 的等效 gm/Vth 改变。RDS(on)、Vth、gm 使用假设温度系数，Qg 温漂未拟合。</p>'+
 '<p>第一脉冲完全导通段 L·dIL/dt=Vbus−IL·RDS(on)，脉冲间 −VF/L 续流。切换沿近似 IL 不变，未算反恢复和 Coss/Eoss；零电流首脉冲不代表零损耗。Eon/Eoff 仅积分第二次开关电流/电压交叠阶段的不含寄生电感尖峰模型；Psw=(Eon+Eoff)fs 是工作频率外推，fs 不改变相同偏置的单次切换。Pg≈充入栅电荷×驱动摆幅×fs。Lpar 尖峰只按 L·|dID/dt| 估算，无振铃、雪崩、共源电感反馈或闭环热模型；不得据此证明 SOA、过压、开关损耗或器件可靠性合格。</p></details></div>';
 host.append(root);
 const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 function form(){
  for(const x of $$('[data-fields]'))x.innerHTML='';
  specs.forEach(([k,l,u,min,max,step],i)=>{
   const x=document.createElement('label');x.className='dpt-field';x.innerHTML='<span>'+E(l)+'</span><span class="dpt-line"><input data-param="'+k+'" aria-label="'+E(l)+'" type="number" inputmode="decimal" value="'+v[k]+'" min="'+min+'" max="'+max+'" step="'+step+'"><span>'+E(u)+'</span></span><small data-origin="'+k+'">'+E(basis[k]??'教学假设（非原厂确认）')+'</small>';
   $('[data-fields="'+(i<7?'operating':'drive')+'"]').append(x);
  });
 }
 function cards(s,x){$(s).innerHTML=x.map(([k,n,u])=>'<div><span>'+E(k)+'</span><b>'+E(n)+' '+E(u)+'</b></div>').join('')}
 function play(b){playing=b;$('[data-play]').textContent=b?'暂停':'播放';if(b){last=0;frame=requestAnimationFrame(tick)}else{cancelAnimationFrame(frame);frame=0;last=0}}
 function range(){return m.ranges[zoom]}
 function paint(){
  if(!m)return;const svg=$('[data-waves]'),W=Math.max(275,Math.floor(svg.clientWidth||host.clientWidth||550)),H=516,L=W<420?64:83,R=11,width=W-L-R,[a,b]=range(),x=t=>L+(t-a)/(b-a)*width,pts=[],ys=[],markup=[];
  for(const s of m.stages){const l=Math.max(a,s.start),h=Math.min(b,s.end);if(h<=l)continue;const n=Math.max(4,Math.min(85,Math.ceil(250*(h-l)/(b-a))));for(let i=0;i<=n;i++)pts.push(s.sample(l-s.start+(h-l)*i/n))}
  traces.forEach(([k,label,u,color],i)=>{
   const vals=pts.map(p=>p[k]);if(k==='id')vals.push(...pts.map(p=>p.il));const low=Math.min(0,...vals),high0=Math.max(0,...vals),high=high0===low?low+1:high0,top=20+i*96,bottom=top+66,y=n=>top+66*(high-n)/(high-low);
   ys.push({k,y,color});markup.push('<path fill="none" stroke="var(--line)" d="M'+L+' '+top+'H'+(W-R)+' M'+L+' '+bottom+'H'+(W-R)+' M'+L+' '+y(0)+'H'+(W-R)+'"/><g fill="currentColor" font-size="11"><text x="4" y="'+(top-3)+'">'+label+' ('+u+')</text><text x="4" y="'+(top+11)+'">'+E(fmt(high))+'</text><text x="4" y="'+bottom+'">'+E(fmt(low))+'</text></g>');
   const path=(key,col,dash)=>'<path stroke="'+col+'" stroke-width="'+(dash?1.2:2)+'" fill="none" '+(dash?'stroke-dasharray="5 3"':'')+' d="'+pts.map((p,i)=>(i?'L':'M')+x(p.time).toFixed(2)+' '+y(p[key]).toFixed(2)).join('')+'"/>';
   if(k==='id')markup.push(path('il','#7396aa',true));markup.push(path(k,color,false));
  });
  for(const s of m.stages)if(s.start>a&&s.start<b)markup.push('<path d="M'+x(s.start)+' 12V470" stroke="var(--muted)" opacity=".3" stroke-dasharray="3 4"/>');
  for(let j=0;j<=4;j++){const t=a+(b-a)*j/4;markup.push('<text fill="currentColor" font-size="11" text-anchor="'+(j===0?'start':j===4?'end':'middle')+'" x="'+x(t)+'" y="495">'+E(fmt((t-a)*(zoom==='all'?1e6:1e9)))+'</text>')}
  markup.push('<text fill="currentColor" font-size="11" x="4" y="512">t ('+(zoom==='all'?'µs':'ns；相对本视图起点')+')</text><g data-cursor></g>');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.innerHTML=markup.join('');chart={W,L,width,x,ys};
 }
 function render(){
  if(!m)return;const [a,b]=range(),s=m.sample(time),stage=m.stages.find(z=>z.start<=time&&time<z.end)??m.stages.at(-1);
  $('[data-stage-title]').textContent='P'+s.pulse+' · '+s.stage+' · '+fmt(time*1e6)+' µs';$('[data-stage-detail]').textContent=stage.explain;
  cards('[data-now]',[['VGS',fmt(s.vgs),'V'],['IG',fmt(s.ig),'A'],['VDS 端',fmt(s.vds),'V'],['ID / IL',fmt(s.id)+' / '+fmt(s.il),'A'],['p 端',fmt(s.p),'W'],['净栅电荷',fmt(s.q*1e9),'nC']]);
  $('[data-route=on]').classList.toggle('active',s.id>1e-7);$('[data-route=free]').classList.toggle('active',s.diode>1e-7);
  $('[data-scrub]').value=String(Math.round((time-a)/(b-a)*10000));
  for(const x of $$('[data-stage]'))x.setAttribute('aria-pressed',String(m.stages[Number(x.dataset.stage)]===stage));
  if(chart&&$('[data-cursor]')){const x=chart.x(time).toFixed(2);$('[data-cursor]').innerHTML='<path d="M'+x+' 9V474" stroke="var(--ink)" stroke-dasharray="4 2"/>'+chart.ys.map(r=>'<circle cx="'+x+'" cy="'+r.y(s[r.k]).toFixed(2)+'" r="3" fill="'+r.color+'" stroke="var(--panel)" stroke-width="1"/>').join('')}
 }
 function focus(z,t){if(!m)return;play(false);zoom=z;const[a,b]=range();time=t===undefined?a:Math.min(b,Math.max(a,t));$$('[data-zoom]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.zoom===z)));paint();render()}
 function calc(){
  play(false);
  try{
   m=solveSwitching(v);$('[data-error]').hidden=true;$('[data-content]').hidden=false;root.dataset.state='ready';$('[data-wave-jump]').disabled=false;const {model:a,summary:s}=m,on=m.stages.find(x=>x.pulse===2&&x.phase==='onMiller'),off=m.stages.find(x=>x.pulse===2&&x.phase==='offMiller');
   cards('[data-summary]',[['首次储能完全导通',fmt(a.hold1*1e6),'µs'],['第二次开通 / 关断电流',fmt(v.load)+' / '+fmt(s.iEnd2),'A'],['栅总电阻 开 / 关',fmt(a.rOn)+' / '+fmt(a.rOff),'Ω'],['等效 Cg / Cgd',fmt(a.cg*1e9)+' / '+fmt(a.cgd*1e9),'nF'],['Vth / gm @Tj',fmt(a.th)+' / '+fmt(a.gm),'V / S'],['RDS(on) @Tj',fmt(a.rd*1e3),'mΩ'],['电流建立 / 下降',ns(s.tr)+' / '+ns(s.tf),'ns'],['米勒时长 开 / 关',ns(on.duration)+' / '+ns(off.duration),'ns'],['米勒 IG 开 / 关',fmt(on.sample(0).ig)+' / '+fmt(off.sample(0).ig),'A'],['Eon 重叠',fmt(s.eon*1e6),'µJ'],['Eoff 重叠',fmt(s.eoff*1e6),'µJ'],['开关损耗外推 @fs',fmt(s.pSwitch),'W'],['驱动损耗外推 @fs',fmt(s.gateLoss),'W'],['第二次开通充入 Qg*',fmt(s.gateCharge*1e9),'nC'],['一阶 VDS 峰值估算',fmt(s.peakV),'V']]);
   const warns=[...m.warning],rated=part?.parameters?.VDS?.find(r=>r.temperature==='Tj=25°C')?.min;
   if(Number.isFinite(rated)&&s.peakV>=rated)warns.unshift('一阶漏压峰值估算已达/超过该型号 25°C 最小击穿 '+rated+' V；不可作为安全工作结论。');
   $('[data-warnings]').innerHTML=warns.map(s=>'<p class="dpt-warn">'+E(s)+'</p>').join('');
   $('[data-timeline]').innerHTML=m.stages.map((s,i)=>'<button type="button" data-stage="'+i+'">P'+s.pulse+' '+E(s.name)+'<br><small>'+ns(s.duration)+' ns</small></button>').join('');focus(zoom);
  }catch(e){m=null;root.dataset.state='invalid';$('[data-wave-jump]').disabled=true;$('[data-content]').hidden=true;$('[data-error]').hidden=false;$('[data-error]').textContent='无法求解：'+e.message}
 }
 function tick(t){if(!playing||disposed||!m)return;const[a,b]=range();if(last)time+=Math.min(.1,(t-last)/1e3)*(b-a)*speed/5;last=t;if(time>=b){time=b;render();play(false);return}render();frame=requestAnimationFrame(tick)}
 function onInput(e){const x=e.target;if(x.matches('[data-param]')){const k=x.dataset.param;v[k]=x.value.trim()===''?NaN:Number(x.value);basis[k]='用户设定（非原厂确认）';$('[data-origin="'+k+'"]').textContent=basis[k];calc()}else if(x.matches('[data-scrub]')&&m){play(false);const[a,b]=range();time=a+(b-a)*Number(x.value)/10000;render()}}
 function toStage(s){if(!s)return;const z=s.pulse===2&&s.phase.startsWith('on')?'on':s.pulse===2&&s.phase.startsWith('off')?'off':'all';focus(z,s.start)}
 function onClick(e){const x=e.target.closest('button');if(!x||!root.contains(x))return;
  if(x.hasAttribute('data-default')){v={...defaults};basis={};form();calc();return}
  if(x.hasAttribute('data-reference')){v={...initial.value};basis={...initial.basis};form();calc();return}
  if(!m)return;if(x.hasAttribute('data-wave-jump')){$('[data-waves]').scrollIntoView({block:'center'});return}if(x.hasAttribute('data-play')){if(!playing&&time>=range()[1])time=range()[0];play(!playing)}
  else if(x.hasAttribute('data-reset'))focus(zoom)
  else if(x.hasAttribute('data-zoom'))focus(x.dataset.zoom)
  else if(x.hasAttribute('data-stage'))toStage(m.stages[Number(x.dataset.stage)])
  else if(x.hasAttribute('data-prev')||x.hasAttribute('data-next')){let i=m.stages.findIndex(s=>s.start<=time&&time<s.end);if(i<0)i=m.stages.length-1;toStage(m.stages[Math.min(m.stages.length-1,Math.max(0,i+(x.hasAttribute('data-next')?1:-1)))])}
 }
 function seek(e){if(!m||!chart)return;const r=$('[data-waves]').getBoundingClientRect(),p=Math.min(1,Math.max(0,((e.clientX-r.left)/r.width*chart.W-chart.L)/chart.width)),[a,b]=range();play(false);time=a+p*(b-a);render()}
 function highlight(e){if(!m)return;const s=String(e.detail?.symbol??e.detail?.region??'').toLowerCase(),p=/qgd|miller|米勒|cgd|plateau|栅漏|gate.?drain/.test(s)?'onMiller':/qg|vgs|cgs|gate|阈值|gate.?source/.test(s)?'onDelay':/vds|过冲|lpar|off|寄生电感/.test(s)?'offFall':/id|gfs|gm|跨导/.test(s)?'onRise':null;if(p)toStage(m.stages.find(s=>s.pulse===2&&s.phase===p))}
 form();calc();root.addEventListener('input',onInput);root.addEventListener('click',onClick);$('[data-speed]').addEventListener('change',e=>speed=Number(e.target.value));$('[data-waves]').addEventListener('pointerdown',seek);document.addEventListener('mosfet-highlight',highlight);
 if(typeof ResizeObserver==='function'){observer=new ResizeObserver(()=>{if(!disposed&&m&&root.isConnected&&Math.max(275,Math.floor($('[data-waves]').clientWidth||host.clientWidth||550))!==chart?.W){paint();render()}});observer.observe(root)}
 return ()=>{disposed=true;play(false);observer?.disconnect();document.removeEventListener('mosfet-highlight',highlight);root.removeEventListener('input',onInput);root.removeEventListener('click',onClick);root.remove()};
}
