import {labs} from './experiments.mjs'
const fmt=n=>Math.abs(n)<1e-10?'0':Number(n.toPrecision(4)).toString()
const p=(d,c='')=>'<path class="'+c+'" d="'+d+'"/>'
const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>'
const resistor=(x,y)=>p('M'+x+' '+(y-14)+'h10v28h-20v-28h10')
const coil='c0 -20 18 -20 18 0c0 -20 18 -20 18 0c0 -20 18 -20 18 0'
const source=p('M28 62v14m-7 -7h14m-14 17h14 M28 56a22 22 0 1 1-.1 0')+txt(59,115,'Vin')
const diode=p('M0 0v-12l23 12 -23 12v-12m23 -12v24','diode')
const di=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+diode+'</g>'
const hres=p('M100 24h38v20h-38z')+txt(119,17,'R')
function circuit(k){
 let d=source
 if(['rc','rl','gate'].includes(k)){
  d+=p('M28 56V34H100M138 34H277V69M277 87V130H28V100')+hres+txt(243,84,k==='rl'?'L':k==='rc'?'C':'Ceq')
  d+=k==='rl'?p('M277 69c15 0 15 9 0 9c15 0 15 9 0 9'):p('M256 69h42M256 87h42')
  d+=p('M166 34h47l-9 -6m9 6 -9 6','current')+txt(189,21,'i')
 }else if(k==='rect'){
  d=p('M28 56a22 22 0 1 1-.1 0M12 78q8 -20 16 0t16 0M28 56V34H125M148 34H279V64M279 92V130H28V100')+di(125,34,0)+resistor(279,78)+txt(136,15,'D')+txt(254,83,'R')+txt(57,114,'AC')
 }else if(k==='buck'||k==='boost'){
  const up=k==='boost'
  d+=p('M28 56V34H74M28 100V130H324V92M324 64V34H225M128 34H171V65M171 88V130M261 34V69M241 69H281M241 85H281M261 85V130')+resistor(324,78)+txt(304,83,'R')+txt(229,82,'C')
  d+=up?p('M74 34'+coil+'M171 34h31')+di(202,34,0)+p('M171 65l-13 22','switch')+txt(142,83,'Q')+txt(101,14,'L')+txt(213,15,'D'):p('M171 34'+coil)+p('M74 34l51 -13','switch')+di(171,88,-90)+txt(141,82,'D')+txt(199,14,'L')+txt(96,15,'Q')
 }else if(k==='dab'){
  d=p('M8 43h78v75H8z M270 43h78v75h-78z M86 102H270 M86 60H151'+coil+'H270')+txt(47,75,'H 桥 1')+txt(47,96,'±V₁')+txt(310,75,'H 桥 2')+txt(310,96,'±V₂′')+txt(178,32,'Lσ')+txt(178,130,'一次侧等效')+p('M106 60h27l-8 -6m8 6 -8 6','current')
 }else if(k==='ntc'){
  d+=p('M28 56V27H166V39M166 67V94M166 122V137H28V100M166 80H254M254 62h87v36h-87zM146 123h8l29 -31')+resistor(166,53)+resistor(166,108)+txt(130,59,'R')+txt(116,114,'NTC')+txt(298,85,'ADC')
 }else if(k==='amp'){
  d=p('M15 39H108M108 10v90l84 -45zM192 55H316M242 55v68H178M140 123H68V78H108M68 123H53M25 123H10V132M1 132H19M5 137H15M140 113h38v20h-38zM25 114h28v18h-28z')+txt(127,46,'+')+txt(127,83,'−')+txt(35,30,'Vin')+txt(300,44,'Vo')+txt(159,105,'Rf')+txt(39,105,'Rg')
 }else if(k==='llc'||k==='cllc'){
  d=p('M28 56a22 22 0 1 1-.1 0M12 78q8 -20 16 0t16 0M28 56V34H63'+coil+'H143M143 20V48M155 20V48M155 34H188V54c22 0 22 16 0 16c22 0 22 16 0 16c22 0 22 16 0 16V130M28 100V130H331V92')+resistor(331,78)+txt(89,15,'Lr')+txt(149,14,'Cr')+txt(165,85,'Lm')+txt(306,81,'R')
  d+=k==='llc'?p('M188 34H331V64'):p('M188 34H211'+coil+'H289M289 20V48M301 20V48M301 34H331V64')+txt(238,16,'L₂′')+txt(295,14,'C₂′')
 }else{
  d=p('M28 56a22 22 0 1 1-.1 0M12 78q8 -20 16 0t16 0M28 56V34H85'+coil+'H188M188 15V53M204 15V53M204 34H300V64M300 92V130H28V100')+resistor(300,78)+txt(110,15,'L')+txt(228,23,'C')+txt(273,83,'R')
 }
 return '<svg viewBox="0 0 356 148" class="schema" role="img" aria-label="'+labs[k].name+'电路示意">'+d+'</svg>'
}
function axis(m){
 if(m.axis)return [1,m.axis]
 return m.duration<1e-6?[1e9,'ns']:m.duration<.001?[1e6,'μs']:m.duration<1?[1e3,'ms']:[1,'s']
}
function waves(m){
 const [s,unit]=axis(m),last=m.duration,offset=m.offset||0
 const points=Array.from({length:241},(_,i)=>i/240).concat(m.edges.flatMap(v=>[v-1e-8,v+1e-8])).sort((a,b)=>a-b).map(x=>[x,...m.sample(x*last)])
 let html=''
 for(const j of [0,1]){
  const ys=points.map(q=>q[j+1]),low=Math.min(0,...ys),high=Math.max(0,...ys),span=high-low||1
  const base=24+j*102,y=v=>base+64*(high-v)/span
  html+=txt(185,base-7,m.names[j])+txt(25,base+6,fmt(high))+txt(25,base+64,fmt(low))
  html+=p('M54 '+base+'H342M54 '+(base+64)+'H342M54 '+y(0)+'H342','rule')
  html+=p(points.map((q,i)=>(i?'L':'M')+(54+q[0]*288).toFixed(2)+' '+y(q[j+1]).toFixed(2)).join(''),'trace'+j)
 }
 for(const n of m.edges)html+=p('M'+(54+n*288)+' 21V193','guide')
 return '<svg class="waves" viewBox="0 0 356 221" role="img" aria-label="'+m.names.join('，')+'"><g>'+html+txt(54,213,fmt(offset))+txt(196,213,m.axis?'扫描 / '+unit:'时间 / '+unit)+txt(321,213,fmt(last*s+offset))+'</g><path class="cursor" d="M0 20V193"/></svg>'
}
export function mountLab(host,keys){
 let k=keys[0],m,pos=.24,id=0,playing=false,now=0,observer
 const one=s=>host.querySelector(s),all=s=>[...host.querySelectorAll(s)]
 const stop=()=>{playing=false;cancelAnimationFrame(id);if(one('.play'))one('.play').textContent='播放'}
 function mark(){
  if(!m||m.error)return
  const [scale,unit]=axis(m),t=m.duration*pos,v=m.sample(t)
  one('.cursor').setAttribute('transform','translate('+(54+288*pos)+' 0)')
  one('.reading').textContent=fmt((t+(m.offset||0))*scale)+' '+unit+' · '+m.state(t)
  one('.values').textContent=m.names.map((n,j)=>n.split(' ')[0]+' '+fmt(v[j])+' '+n.split(' ').at(-1)).join('　')
  one('.scrub').value=pos*1000
  const sw=one('.switch')
  if(sw)sw.setAttribute('d',k==='buck'?(pos<m.edges[0]?'M74 34H128':'M74 34l51 -13'):(pos<m.edges[0]?'M171 65V88':'M171 65l-13 22'))
  one('.schema').classList.toggle('reverse',v[1]<0)
 }
 function tick(stamp){
  if(!playing)return
  pos=(pos+Math.min(stamp-now,100)*Number(one('select').value)/8000)%1
  now=stamp;mark();id=requestAnimationFrame(tick)
 }
 function render(){
  stop();const def=labs[k]
  host.innerHTML='<div class="labtabs">'+keys.map(key=>'<button aria-pressed="'+(key===k)+'" data-key="'+key+'">'+labs[key].name+'</button>').join('')+'</div><div class="bench"><div>'+circuit(k)+'<div class="sliders">'+def.fields.map(q=>'<label>'+q.title+' <output></output><input type="range" aria-label="'+q.title+'" min="'+q.min+'" max="'+q.max+'" step="'+q.step+'" value="'+q.value+'"></label>').join('')+'</div></div><div><div class="plot"></div><div class="transport"><b class="reading"></b><div class="values"></div><input type="range" class="scrub" min="0" max="1000" aria-label="位置"><div class="row"><button class="play">播放</button><button class="next">下一步</button><button class="reset">重置</button><select aria-label="播放速度"><option value="0.25">¼ 倍</option><option value=".5">½ 倍</option><option value="1" selected>1 倍</option><option value="2">2 倍</option></select></div></div></div></div><div class="metrics"></div><p class="equation">'+def.theory+'</p><p class="muted caption">工程假设 · '+def.caution+'</p><p><b>布局与调试　</b>'+def.layout+'</p>'
  function update(){
   const args={}
   all('.sliders input').forEach((b,j)=>{let f=def.fields[j];args[f.key]=Number(b.value);b.previousElementSibling.textContent=b.value+' '+f.unit})
   m=def.compute(args)
   if(m.error)stop()
   one('.plot').innerHTML=m.error?'<p class="warn">'+m.error+'</p>':waves(m)
   one('.transport').hidden=!!m.error
   one('.metrics').innerHTML=m.error?'':m.metrics.map(([label,val,u])=>'<div>'+label+'<strong>'+fmt(val)+' '+u+'</strong></div>').join('')
   mark()
  }
  all('.labtabs button').forEach(b=>b.onclick=()=>{k=b.dataset.key;pos=.24;render()})
  all('.sliders input').forEach(b=>b.oninput=update)
  one('.play').onclick=()=>{if(playing)return stop();playing=true;now=performance.now();one('.play').textContent='暂停';id=requestAnimationFrame(tick)}
  one('.scrub').oninput=e=>{stop();pos=Number(e.target.value)/1000;mark()}
  one('.next').onclick=()=>{stop();pos=[...new Set([0,.25,.5,.75,1,...m.edges])].sort((a,b)=>a-b).find(n=>n>pos+1e-6)??0;mark()}
  one('.reset').onclick=()=>{pos=0;render()}
  update()
 }
 render()
 observer=new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()});observer.observe(host)
 return ()=>{stop();observer.disconnect()}
}
