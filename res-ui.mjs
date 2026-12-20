import {parts} from './res-parts.mjs'
import {models as resistorModels,solve} from './res-math.mjs'
import {drawing as resistorDrawing} from './res-drawing.mjs'
import {caps,capNav} from './cap-parts.mjs'
import {capDrawing} from './cap-drawing.mjs'
import {capModels} from './cap-math.mjs'
export {parts}
const diagramData=d=>caps[d.id]||parts[d.id]

const fmt=x=>x===0?'0':Number(x.toPrecision(5)).toString().replace('e+','e')
const refsMore={
 RE04:['单次与重复脉冲的读取方法','https://www.vishay.com/docs/28810/pulseloadhandling.pdf','Vishay'],
 H01:['四端开尔文连接与焊盘误差','https://www.ti.com/lit/ab/sboa197/sboa197.pdf','TI'],
 EX37:['限流选型与冷却条件','https://www.tdk-electronics.tdk.com/download/531332/b1b77484fb39733c7d16858074bb9490/pdf-applicationnotes.pdf','TDK']
}
export function indexResistors(catalog,refs){
 for(const r of catalog.items){
  const a=parts[r.id];if(!a)continue
  r.terms.push(a.brand,a.keys,...a.names,...a.tools.map(k=>resistorModels[k].label))
  Object.assign(r.coverage,{section:true,lab:true,reference:true,calculator:true})
  if(r.id==='RE04')r.coverage.measuredCurve=true
  const items=[[a.brand,a.url,a.brand.split(' ')[0]]]
  if(refsMore[r.id])items.push(refsMore[r.id])
  items.forEach(([title,url,author],i)=>{
   const id='res'+r.id+i
   refs[id]={id,title,url,author,type:'技术资料',rights:i?'原厂应用资料 · 仅链接':a.read}
  })
 }
}
export function withPart(d){
 const a=parts[d.id];if(!a)return d
 const ids=(d.id==='RE02'?[]:['res'+d.id+'0']).concat(refsMore[d.id]?['res'+d.id+'1']:[])
 return {...d,principle:a.why,profile:{...d.profile,process:a.tips[0],check:a.check},references:[...ids,...d.references],resistorGuide:a}
}
export function componentPage(d,{intro,ps,models:external,anim,ap,selection,sources,related,hasApp,profile}){
 const models=caps[d.id]?capModels:resistorModels
 const a=diagramData(d),hasMedia=d.assets.package.length||d.assets.section?.length,hasAnim=d.labs.length||d.assets.animations.length
 const nav=[['intro','结构原理'],['rCalc','特性计算'],['parameters','关键参数'],['design','选型排查'],['rInfo','封装资料'],['references','来源']]
 const navTabs=caps[d.id]?capNav(d):''
 const header=intro.split('<div class="quick">')[0].replace('<p class="muted">',navTabs+'<p class="muted">')+'<div class="quick">' +nav.map(([k,v])=>'<button data-jump="'+k+'">'+v+'</button>').join('')+'</div>'
 const diagram='<div class="rsSplit"><div class="rsVisual"><div id="rsArt"></div><div class="rsToolbar"><button id="rsPlay" aria-pressed="false">▷ 演示电流</button>'+(['EX01','CF05','CF06'].includes(d.id)?'':'<button id="rsExplode" aria-pressed="false">拆分结构</button>')+'<button id="rsZoom">放大</button></div></div>'+
 '<div class="rsExplain"><b class="rsKicker">工作原理</b><p>'+a.why+'</p><div class="rsToolbar">'+a.names.map((n,i)=>'<button data-part="'+i+'">'+n+'</button>').join('')+'</div><p id="rsTip" aria-live="polite"></p><p class="rsEq"><b>等效模型</b>　'+d.equivalent+'</p></div></div></section>'
 const extra='<section class="panel" id="rInfo"><h2>封装与端口</h2>'+profile.replace('实物图待补。','外形与尺寸请查下方原厂资料。')+'</section>'
 const calc='<section class="panel" id="rCalc"><h2>特性计算</h2><div class="rsToolbar">'+a.tools.map(k=>'<button data-math="'+k+'">'+models[k].label+'</button>').join('')+'</div><div id="rsInputs"></div><div class="rsFoot"><a href="'+a.url+'" rel="noreferrer" target="_blank">'+a.brand+' ↗</a>　'+a.read+'</div></section>'
 const media=hasMedia?external.replace('3D 外观、内部结构与爆炸图','代表封装 · 3D 外观').replace(/<p[^>]*>内部 3D.*?<\/p>/,''):''
 const old=hasAnim?anim.replace('动态工作原理','补充实验与资料动画'):''
 return header+diagram+calc+ps+selection+extra+media+old+(hasApp?ap:'')+sources+related
}
function plot(m,s,x){
 const {points,lo,hi,out}=s
 const ys=points.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys)
 const ratio=(v,l,h)=>m.log?Math.log(v/l)/(Math.log(h/l)||1):(v-l)/(h-l||1)
 const X=v=>66+ratio(v,lo,hi)*270,Y=v=>137-ratio(v,y0,y1)*101
 const label=(x,y,txt,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+txt+'</text>'
 const coords=points.map(([u,v])=>X(u)+','+Y(v)).join(' ')
 const xp=X(x),yp=Y(out[0][1])
 let grid=''
 for(let j=0;j<3;j++){
  const v=m.log?y0*Math.pow(y1/y0,j/2):y0+(y1-y0)*j/2,y=Y(v)
  if(y0===y1&&j)continue
  grid+='<path d="M66 '+y+'H336" stroke="var(--line)"/>'+label(59,y+4,Number(v.toPrecision(3)),'end')
 }
 const tick=m.log?Math.sqrt(hi*lo):m.knots?.[0]??(hi+lo)/2
 return '<svg viewBox="0 0 354 184" role="img" aria-label="'+out[0][0]+'随'+m.fields[0][0]+'变化">'+label(12,17,out[0][0]+' / '+out[0][2],'start')+grid+
 '<polygon points="66,137 '+coords+' 336,137" fill="var(--teal)" opacity=".09"/><polyline points="'+coords+'" fill="none" stroke="var(--teal)" stroke-width="2.6"/>'+
 (m.log?'<path d="M'+X(out[1][1])+' 28V137" stroke="var(--blue)" stroke-dasharray="6 3 1 3"/>':'')+
 '<path d="M'+xp+' 28V137" stroke="var(--muted)" stroke-dasharray="3 4"/><circle cx="'+xp+'" cy="'+yp+'" r="5" stroke="var(--panel)" stroke-width="2" fill="#e07426"/>'+
 label(66,154,fmt(lo),'start')+label(X(tick),154,fmt(tick))+label(336,154,fmt(hi),'end')+label(201,177,m.fields[0][0]+' / '+m.fields[0][1])+'</svg>'
}
export function bindComponent(d){
 const models=caps[d.id]?capModels:resistorModels
 const drawing=caps[d.id]?capDrawing:resistorDrawing
 const el=id=>document.getElementById(id),a=diagramData(d),art=el('rsArt'),vis=art.parentNode
 let selected=0,open=false,ratio=.5,playing=false
 const refresh=()=>{
  art.innerHTML=drawing(d.id,a,selected,open,ratio)
  el('rsTip').textContent=a.tips[selected]
  document.querySelectorAll('[data-part]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected))
  vis.classList.toggle('rsPlaying',playing)
  el('rsPlay').textContent=(playing?'Ⅱ 暂停':'▷ 演示')+(caps[d.id]?'电荷':'电流')
  el('rsPlay').setAttribute('aria-pressed',playing)
  const ex=el('rsExplode')
  if(ex){ex.setAttribute('aria-pressed',open);ex.textContent=open?'合拢结构':'拆分结构'}
 }
 const choose=i=>{selected=i;refresh()}
 art.onclick=ev=>{const item=ev.target.closest('[data-mark]');if(item)choose(+item.dataset.mark)}
 document.querySelectorAll('[data-part]').forEach((b,i)=>b.onclick=()=>choose(i))
 if(el('rsExplode'))el('rsExplode').onclick=()=>{open=!open;playing=false;refresh()}
 el('rsPlay').onclick=()=>{playing=!playing;open=false;refresh()}
 const zoom=z=>{vis.classList.toggle('rsZoom',z);el('rsZoom').textContent=z?'退出放大':'放大';el('rsZoom').setAttribute('aria-pressed',z)}
 el('rsZoom').onclick=()=>zoom(!vis.classList.contains('rsZoom'))
 const esc=e=>{if(e.key==='Escape')zoom(false)}
 document.addEventListener('keydown',esc)
 refresh()
 const cache={}
 function load(key){
  const m=models[key],state=cache[key]??={v:m.fields.map(q=>q[2]),from:''}
  document.querySelectorAll('[data-math]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.math===key))
  const preset=key==='dc'&&d.id==='RE02'
  el('rsInputs').innerHTML='<div class="rsBench"><div><div class="rsHead"><span id="rsOrigin"></span><button id="rsReset">复位</button></div><div class="rsFields">'+m.fields.map(([n,u,v,min,max],i)=>'<label>'+n+' · '+u+'<input type="number" step="any" inputmode="decimal" min="'+min+'" max="'+max+'" value="'+(Number.isFinite(state.v[i])?state.v[i]:'')+'" title="'+min+' ~ '+max+' '+u+'"></label>').join('')+'</div>'+
  (preset?'<button id="rsPreset">代入 MRS25 · 1 kΩ / 70 °C</button>':'')+
  '<div id="rsAlert" role="status"></div></div><div id="rsChart"><div id="rsPlot"></div><input aria-label="调整'+m.fields[0][0]+'" type="range" id="rsSlider" step="any"></div></div><div id="rsValues"></div><div class="rsRule">'+m.formula+'</div><p class="caption muted">'+m.note+'</p>'
  const inputs=[...el('rsInputs').querySelectorAll('input[type=number]')],slider=el('rsSlider')
  let domain
  function update(lock=false){
   const x=state.v=inputs.map(f=>f.valueAsNumber),s=solve(m,x,lock?domain:null)
   el('rsOrigin').textContent=key==='derate'?'原厂降额线 · CRCW1206 e3':state.from||'教学参数 · 可调整'
   inputs.forEach(f=>f.setAttribute('aria-invalid',!f.validity.valid||!f.value))
   const bad=inputs.findIndex(f=>f.getAttribute('aria-invalid')==='true')
   el('rsAlert').textContent=bad>=0?m.fields[bad][0]+' 范围 '+inputs[bad].title:s.error||s.warning||''
   el('rsChart').hidden=!!s.error
   el('rsValues').innerHTML=''
   if(s.error)return
   if(key==='pot'||key==='trim'){ratio=x[0]/100;refresh()}
   el('rsValues').innerHTML=s.out.map(([k,v,u])=>'<div>'+k+'<strong>'+fmt(v)+' <small>'+u+'</small></strong></div>').join('')
   slider.setAttribute('aria-valuetext',fmt(x[0])+' '+m.fields[0][1])
   if(m.log){
    const f0=s.out[1][1]
    ;[s.lo,s.hi]=lock?domain:[Math.max(m.fields[0][3],Math.min(f0/20,x[0]/2)),Math.min(m.fields[0][4],Math.max(f0*20,x[0]*2))]
    const fs=Array.from({length:161},(_,i)=>s.lo*(s.hi/s.lo)**(i/160))
    s.points=fs.concat(f0,x[0]).sort((a,b)=>a-b).map(f=>[f,m.calc(f,...x.slice(1))[0][1]])
   }
   el('rsPlot').innerHTML=plot(m,s,x[0])
   if(!lock){domain=[s.lo,s.hi];slider.min=m.log?Math.log10(s.lo):Math.max(m.fields[0][3],s.lo);slider.max=m.log?Math.log10(s.hi):s.hi;slider.value=m.log?Math.log10(x[0]):x[0]}
  }
  const custom=(i,lock=false)=>{if(!preset||i!==1||!state.from.startsWith('MRS'))state.from='自定义参数';update(lock)}
  inputs.forEach((f,i)=>f.oninput=()=>custom(i))
  slider.oninput=()=>{
   const val=m.log?10**Number(slider.value):Number(slider.value)
   inputs[0].value=Math.max(domain[0],m.fields[0][3],Math.min(m.fields[0][4],domain[1],Number(val.toPrecision(6))))
   custom(0,true)
  }
  el('rsReset').onclick=()=>{delete cache[key];load(key)}
  if(preset)el('rsPreset').onclick=()=>{
   state.from='MRS25 · P70 / 标称值'
   inputs[0].value=1000;inputs[2].value=.6;inputs[3].value=350;update()
  }
  update()
 }
 document.querySelectorAll('[data-math]').forEach(b=>b.onclick=()=>load(b.dataset.math))
 load(a.tools[0])
 return ()=>document.removeEventListener('keydown',esc)
}
// Keep the v1.0.2 entry points available to previously cached app modules.
export {componentPage as resistorPage, bindComponent as bindResistor}
