// Educational projections. Charges move in intensity at facing electrodes only.
export function capDrawing(id,a,selected,open){
 const x=id==='CF05',safety=x||id==='CF06',e=+open
 const box=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
 const line=(path,c,w=2)=>'<path d="'+path+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const label=(x,y,t,c='var(--ink)',sz=14)=>'<text text-anchor="middle" style="fill:'+c+';font-size:'+sz+'px" x="'+x+'" y="'+y+'">'+t+'</text>'
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const pos='#ad4d20',neg='#09648b',steel='#7a93aa',ice='#c5e7ed',gold='#f0b858',blue='#3676a2',metal='url(#capMetal)'
 const charge=(x,y,p)=>'<g class="capCharge">'+dot(x,y,7,p?pos:neg)+label(x,y+4,p?'+':'−','#fff',13)+'</g>'
 const pairs=(l,r,y,n=3)=>repeat(n,i=>charge(l,y+i*23,true)+charge(r,y+i*23,false))
 const layers=(y1,y2)=>repeat(5,i=>charge(110+i*35,y1,true)+charge(110+i*35,y2,false))
 let art='',points,view=''
 if(safety){
  view=x?'线间差模支路':'线对保护地支路'
  art=line('M51 62H310',pos,4)+line('M51 165H310',neg,4)+label(32,67,'L')+label(32,170,x?'N':'PE')
  art+=line('M180 62V99M136 99H224',pos,5)+line('M180 165V129M136 129H224',neg,5)+dot(180,62,5,pos)+dot(180,165,5,neg)
  art+=label(256,119,x?'Cₓ':'Cᵧ')+label(83,118,x?'L ↔ N':'L ↔ PE','var(--muted)',13)
  if(!x)art+=line('M277 165V177M264 177H290M269 182H285M274 187H280',neg)
  const half=p=>repeat(3,i=>charge(157+i*23,88,p)+charge(157+i*23,140,!p))
  art+='<g class="capAC">'+half(true)+'</g><g class="capReverse">'+half(false)+'</g>'
  points=[[88,62],[208,129],[300,165]]
 }else if(['CC02','CC03','CF03','CF01','CF02','C01'].includes(id)){
  const ceramic=id.startsWith('CC'),film=!ceramic&&id!=='CF03',pitch=17+6*e,y=71-e*15
  view=ceramic?'多层陶瓷剖面':film?'卷芯局部展开':'叠层剖面'
  const dielectric={CC02:'#f6dfb1',CC03:'#eac293',CF01:'#d5d7f7',CF02:'#bce5dd',C01:'#c1ddd9',CF03:'#e9caa3'}[id]
  art=box(65,y-7,230,5*pitch+14,dielectric,5)
  for(let j=0;j<6;j++){
   const h=y+j*pitch
   art+=box(j%2?84:62,h,214,5,j%2?neg:pos,1)
   if(j<5)art+=box(86,h+6,188,pitch-7,dielectric,0)
  }
  for(const n of [-1,1]){
   let t=180+n*(130+e*14)
   art+=box(t-15,y-8,30,5*pitch+18,metal,4)
   if(film)art+=repeat(7,i=>box(t-10+i*3,y-5,1,5*pitch+11,steel,0))
   if(id==='C01')art+=box(n<0?10:300,104,50,20,'#cc8c48',2)+dot(n<0?22:338,114,5,'var(--panel)')
  }
  art+=layers(y+2,y+pitch+2)
  points=[[99,y+2],[188,y+4.5*pitch+2],[310+14*e,y+15]]
 }else if(id==='CC07'||id==='CC08'){
  view='烧结阳极 · 局部放大'
  const cathode=id==='CC07'?'#475570':'#138779',p=e*14
  art=box(27,61,306,107,'#a3b2bf',12)+box(30,65,300,99,'#e4edf3',10)+box(57,71,244,86,cathode,9)
  art+=box(51-p,79,212,70,gold,15)+box(51-p,86,204,56,steel,11)
  art+=repeat(4,j=>repeat(10,i=>dot(76+i*17-p,95+j*13,4.8,(i+j)%2?'#bcd2de':'#638099')))
  art+=box(15,110,60,9,pos)+box(294+p,109,51-p,10,neg)+label(17,100,'+',pos)+label(343,101,'−',neg)
  art+=pairs(243-p,278+p,91)
  points=[[91-p,102],[210-p,146],[287,81]]
 }else if(id==='CC09'){
  view='双电层界面'
  art=box(55,57,250,119,ice,8)+box(171,54,18,125,'#fafdfd')
  for(const s of [-1,1]){
   const t=180+s*(86+14*e)
   art+=box(t-35,62,70,109,'#365266',6)
   art+=repeat(6,j=>repeat(4,i=>dot(t-25+i*16,73+j*17,6.4,'#658096')))
   art+=box(t+35*s-6,58,12,116,metal)
   for(let j=0;j<4;j++)art+=charge(t-s*26,81+j*23,s<0)+charge(t-s*46,81+j*23,s>0)
  }
  points=[[88-e*14,86],[180,138],[268+e*14,86]]
 }else{
  const bipolar=id==='CC06',poly=id==='CC04',mixed=id==='CC05',p=16*e
  view='卷绕层局部展开'
  art=box(49-p,62,67,105,metal,4)+box(116-p,62,13,105,gold,2)+box(129,62,102,105,poly?'#4faaa0':ice,1)
  art+=repeat(6,j=>repeat(5,i=>dot(139+i*20+(j%2)*3,71+j*17,4,(poly||mixed&&(i+j)%2)?'#10766a':'#7db8d6')))
  art+=box(231+p,62,80,105,metal,4)
  if(bipolar)art+=box(231+p,62,13,105,gold,2)
  art+=box(64-p,48,13,17,steel)+box(282+p,48,13,17,steel)+label(34-p,119,bipolar?'A':'+',pos)+label(326+p,119,bipolar?'B':'−',neg)
  art+=pairs(106-p,141,80,4)
  if(bipolar)art+=pairs(220,253+p,80,4)
  points=[[122-p,73],[180,145],[281+p,76]]
 }
 const tags=points.map(([x,y],i)=>{
  const X=[67,180,293][i],Y=i===1?207:22,c=selected===i?'#08766d':'#4e6a83'
  return '<g data-mark="'+i+'">'+line('M'+X+' '+(i===1?191:38)+'L'+x+' '+y,c,1.6)+dot(x,y,5,'white')+dot(x,y,3,c)+box(X-58,Y-16,116,32,selected===i?c:'#fff',7)+label(X,Y+5,a.names[i],selected===i?'white':'#153654')+'</g>'
 }).join('')
 return '<svg viewBox="0 0 360 231" role="img" aria-label="'+view+'，'+a.names.join('、')+'"><defs><linearGradient id="capMetal"><stop stop-color="#869eb5"/><stop offset=".5" stop-color="#f1f7fb"/><stop offset="1" stop-color="#9db2c6"/></linearGradient></defs>'+art+tags+'</svg><div class="rsCaption">'+view+' · 教学示意<span>'+(open?'分解视图':safety?'交流极性变化':'局部电荷分布')+'</span></div>'
}
