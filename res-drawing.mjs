// Cross-sections, top views and cutaways. All dimensions are illustrative.
export function drawing(id,part,selected,open,ratio=.5) {
 const e=open?1:0
 const box=(x,y,w,h,c,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const line=(d,c,w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
 const txt=(x,y,v)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+v+'</text>'
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const metal='url(#rst)',core='url(#rct)',copper='url(#rcu)',ink='#203e56',gold='#c57135',sea='#168480',base='#a3b8c9'
 let art='',nodes,route='',legend='电流路径',view='局部剖视'
 const lead=line('M24 114H336',base,7)+line('M24 112H336','#eff6fa',2)
 const winding=(x,y,n,step,h)=>repeat(n,i=>line('M'+(x+i*step)+' '+(y+h)+'l6 '+(-h),gold,5)+line('M'+(x+i*step)+' '+(y+h-2)+'l6 '+(4-h),'#ffcf94',1.4))
 if(['RE01','RE02','RE03','RE07','RE10','RE11'].includes(id)){
  const wire=['RE07','RE11'].includes(id), hv=id==='RE10'
  const fill={RE01:'#53515a',RE02:'#4987b3',RE03:'#886960',RE10:'#2e9a95'}[id]||'#adb7c0'
  const x=hv?54:76,w=360-2*x,y=85-15*e,n=hv?20:wire?14:9
  art=lead+box(x,85,w,58,core,14)+box(x,106,w,32,core)+box(x+14,y,w-28,32,wire?core:fill,5)
  art+=wire?winding(x+19,y-1,n,(w-44)/n,34):repeat(n,i=>line('M'+(x+20+i*(w-42)/n)+' '+(y+31)+'l7 -30','#d4e6e9',2.7))
  art+=box(x,122+e*20,w,24,'#567e91',8)+box(x-4-10*e,80,24,69,metal,7)+box(x+w-20+10*e,80,24,69,metal,7)
  nodes=[[148,y+5],[222,['RE11','RE03','RE10'].includes(id)?134+e*20:119],[x+w-8+e*10,103]]
  route='M24 114H'+x+'L'+(x+21)+' '+(y+15)+'H'+(337-x)+'L'+(360-x)+' 114H336'
  legend='轴向电流投影'
 } else if(['RE04','RE05','RE06'].includes(id)){
  view='顶面开窗';const y=81-e*15
  art=box(59,76+e*13,242,91,base,8)+box(59,71+e*13,242,87,core,7)
  if(id==='RE04'){
   art+=box(80,y,200,60,'#39596b')+line('M171 '+(y+61)+'v-34h21','#e4eef4',7)
   route='M40 111H110Q141 111 157 '+(y+15)+'H199Q224 '+(y+15)+' 244 111H319'
  }else{
   const k=id==='RE05'?4:7,dx=145/k
   route='M44 111H89V'+(y+9)+'H104'+repeat(k,()=> 'v43h'+dx/2+'v-43h'+dx/2)+'H270V111H316'
   art+=line(route,id==='RE06'?gold:'#347e90',id==='RE05'?9:6)
  }
  art+=box(39-e*9,71,44,95,metal,6)+box(277+e*9,71,44,95,metal,6)
  nodes=[[171,id==='RE04'?y+27:y+9],[226,151+e*11],[298+e*9,95]]
 }else if(id==='RE08'||id==='RE09'){
  const al=id==='RE09',y=100-27*e
  art=lead+box(61,75,238,86,al?copper:core,5)+box(76,86,208,60,al?'#ae642e':'#b8ac97')
  if(al)art+=box(38,153+e*11,284,13,metal)+repeat(2,i=>dot(49+262*i,159+e*11,4,ink))+repeat(12,i=>box(68+i*19,129,13,22,copper,1))
  art+=box(85,y-3,190,39,core,9)+winding(96,y,15,11,33)
  nodes=[[122,y],[206,al?142:143],[al?295:290,al?159+e*11:92]]
  route='M24 114H60L86 '+(y+16)+'H274L300 114H336'
  legend='芯体电流投影'
 }else if(id==='RE13'){
  view='独立型 · 顶视'
  art=box(58,70,244,96,core)+repeat(4,i=>{let x=75+i*57;return box(x,69-12*e,38,100,ink)+box(x-2,59-e*9,42,27,metal)+box(x-2,147+e*9,42,27,metal)})
  route='M94 62V170';nodes=[[94,100],[180,127],[265,73]];legend='单元 1 通路'
 }else if(id==='H01'){
  view='四端取样 · 顶视'
  art=box(36,83,288,59,copper)+box(114,83-12*e,132,59,'#4d6379')
  for(let x of [105,255])art+=line('M'+x+' 122V170',gold,10)+dot(x,170,8,metal)
  art+=txt(45,72,'I+')+txt(315,72,'I−')+txt(81,175,'V+')+txt(279,175,'V−')
  nodes=[[155,93-12*e],[255,164],[305,116]];route='M28 111H332'
 }else if(id==='EX01'){
  view='线性轨道 · 俯视';legend='A → B 空载方向'
  const a=(135+ratio*270)*Math.PI/180,px=180+61*Math.cos(a),py=112+61*Math.sin(a)
  route='M223 155A61 61 0 1 0 137 155'
  art=dot(180,112,78,core)+line(route,ink,20)+line('M137 155L108 180M223 155L252 180M180 112V180',gold,6)
  art+=line('M180 112L'+px+' '+py,gold,9)+dot(180,112,12,metal)+dot(px,py,7,copper)+txt(90,183,'B')+txt(268,183,'A')+txt(198,184,'W')
  nodes=[[124,90],[px,py],[247,176]]
 }else if(id==='EX02'){
  view='直线等效行程';let x=75+210*ratio
  art=box(48,64,264,108,core,7)+box(56,128,248,21,ink)+box(31,77-12*e,299,15,metal)
  art+=repeat(24,i=>line('M'+(62+i*10)+' '+(77-12*e)+'l5 15','#72899a',1.8))
  art+=box(x-14,73,28,36,copper)+line('M'+x+' 105V137',gold,6)+dot(x,136,6,copper)+txt(41,142,'B')+txt(319,142,'A')+txt(x,120,'W')
  nodes=[[85,137],[x,100],[282,82-12*e]];route='M301 138H58';legend='A → B 空载方向'
 }else{
  view='圆片侧剖';const ntc=id==='EX37'
  art=box(92,58,176,116,ntc?'#476c75':'#5499af',32)+box(142,60,76,107,ntc?'#825638':'#b46a35',7)
  art+=repeat(6,i=>repeat(4,j=>dot(153+j*18+(i%2)*3,71+i*17,6.9,ntc?'#d3986f':'#f1b375')))
  for(const s of [-1,1]){let x=180+s*(42+e*17);art+=box(x-6,66,12,93,metal)+line('M'+x+' 104v57l'+s*16+' 14v11',base,6)}
  route='M122 184V175L138 160V106H222V160L238 175V184';nodes=[[170,103],[222+17*e,143],[255,84]]
 }
 const marks=nodes.map(([x,y],i)=>{
  const u=[69,180,291][i],v=i===1?207:22,active=i===selected,c=active?'#08766d':'#536f84'
  return '<g data-mark="'+i+'">'+line('M'+x+' '+y+'L'+u+' '+(v+(i===1?-17:17)),c,1.5)+dot(x,y,5,'white')+dot(x,y,3.4,c)+box(u-54,v-16,108,32,active?c:'#fff',7)+'<text text-anchor="middle" x="'+u+'" y="'+(v+5)+'" style="fill:'+(active?'white':ink)+'">'+part.names[i]+'</text></g>'
 }).join('')
 const grad=(key,a,b,c)=>'<linearGradient id="'+key+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".4" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>'
 return '<svg viewBox="0 0 360 231" role="img" aria-label="'+part.names.join('、')+'"><defs>'+grad('rst','#a1b8c8','#f5fbff','#8099b2')+grad('rct','#b5cad6','#f2f6f8','#bdcfd9')+grad('rcu','#c4793e','#ffcf88','#ab5323')+'</defs>'+art+(open&&id!=='EX01'?'':'<path class="rsCurrent" d="'+route+'"/>')+marks+'</svg><div class="rsCaption">'+view+' · 教学示意，未按比例'+(open&&id!=='EX01'?' · 分解视图':'<span>╌ '+legend+'</span>')+'</div>'
}
